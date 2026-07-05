package com.inventory.service;

import com.inventory.dto.ItemDto;
import com.inventory.dto.StockHistoryDto;
import com.inventory.entity.Item;
import com.inventory.entity.StockHistory;
import com.inventory.exception.DuplicateSkuException;
import com.inventory.exception.ResourceNotFoundException;
import com.inventory.repository.ItemRepository;
import com.inventory.repository.StockHistoryRepository;
import com.inventory.specification.ItemSpecification;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ItemService {

    private static final int LOW_STOCK_THRESHOLD = 10;

    private final ItemRepository itemRepository;
    private final StockHistoryRepository stockHistoryRepository;

    @Transactional(readOnly = true)
    public List<ItemDto> getAllItems() {
        return itemRepository.findAll().stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public Page<ItemDto> searchItems(
            String name,
            String category,
            String warehouseLocation,
            Integer minQuantity,
            Integer maxQuantity,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Pageable pageable
    ) {
        var spec = ItemSpecification.build(name, category, warehouseLocation, minQuantity, maxQuantity, minPrice, maxPrice);
        return itemRepository.findAll(spec, pageable).map(this::toDto);
    }

    @Transactional(readOnly = true)
    public ItemDto getItemById(Long id) {
        return toDto(findItemOrThrow(id));
    }

    @Transactional(readOnly = true)
    public List<StockHistoryDto> getItemHistory(Long id) {
        findItemOrThrow(id);
        return stockHistoryRepository.findByItemIdOrderByTimestampDesc(id).stream()
                .map(this::toHistoryDto)
                .toList();
    }

    public ItemDto createItem(ItemDto dto) {
        if (itemRepository.existsBySku(dto.getSku())) {
            throw new DuplicateSkuException("An item with SKU '" + dto.getSku() + "' already exists");
        }
        Item item = Item.builder()
                .name(dto.getName())
                .category(dto.getCategory())
                .sku(dto.getSku())
                .quantity(dto.getQuantity())
                .unitPrice(dto.getUnitPrice())
                .warehouseLocation(dto.getWarehouseLocation())
                .build();
        return toDto(itemRepository.save(item));
    }

    public ItemDto updateItem(Long id, ItemDto dto) {
        Item item = findItemOrThrow(id);
        if (itemRepository.existsBySkuAndIdNot(dto.getSku(), id)) {
            throw new DuplicateSkuException("An item with SKU '" + dto.getSku() + "' already exists");
        }

        int previousQuantity = item.getQuantity();

        item.setName(dto.getName());
        item.setCategory(dto.getCategory());
        item.setSku(dto.getSku());
        item.setQuantity(dto.getQuantity());
        item.setUnitPrice(dto.getUnitPrice());
        item.setWarehouseLocation(dto.getWarehouseLocation());
        Item saved = itemRepository.save(item);

        if (previousQuantity != dto.getQuantity()) {
            logStockChange(saved, previousQuantity, dto.getQuantity(), "Manual stock adjustment");
        }

        return toDto(saved);
    }

    public void deleteItem(Long id) {
        Item item = findItemOrThrow(id);
        itemRepository.delete(item);
    }

    @Transactional(readOnly = true)
    public List<ItemDto> getLowStockItems() {
        return itemRepository.findAll().stream()
                .filter(item -> item.getQuantity() < LOW_STOCK_THRESHOLD)
                .sorted((a, b) -> Integer.compare(a.getQuantity(), b.getQuantity()))
                .map(this::toDto)
                .toList();
    }

    public ItemDto markAsReordered(Long id) {
        Item item = findItemOrThrow(id);
        item.setReordered(true);
        item.setReorderedAt(LocalDateTime.now());
        return toDto(itemRepository.save(item));
    }

    void logStockChange(Item item, int previousQuantity, int newQuantity, String reason) {
        stockHistoryRepository.save(StockHistory.builder()
                .item(item)
                .previousQuantity(previousQuantity)
                .newQuantity(newQuantity)
                .changeReason(reason)
                .timestamp(LocalDateTime.now())
                .build());
    }

    private Item findItemOrThrow(Long id) {
        return itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found with id: " + id));
    }

    private ItemDto toDto(Item item) {
        return ItemDto.builder()
                .id(item.getId())
                .name(item.getName())
                .category(item.getCategory())
                .sku(item.getSku())
                .quantity(item.getQuantity())
                .unitPrice(item.getUnitPrice())
                .warehouseLocation(item.getWarehouseLocation())
                .lowStock(item.getQuantity() < LOW_STOCK_THRESHOLD)
                .outOfStock(item.getQuantity() == 0)
                .reordered(item.isReordered())
                .reorderedAt(item.getReorderedAt())
                .build();
    }

    private StockHistoryDto toHistoryDto(StockHistory history) {
        return StockHistoryDto.builder()
                .id(history.getId())
                .itemId(history.getItem().getId())
                .previousQuantity(history.getPreviousQuantity())
                .newQuantity(history.getNewQuantity())
                .changeReason(history.getChangeReason())
                .timestamp(history.getTimestamp())
                .build();
    }
}
