package com.inventory.controller;

import com.inventory.dto.ItemDto;
import com.inventory.dto.StockHistoryDto;
import com.inventory.service.ItemService;
import com.inventory.util.CsvExporter;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/items")
@RequiredArgsConstructor
public class ItemController {

    private final ItemService itemService;

    @GetMapping
    public Page<ItemDto> searchItems(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String warehouseLocation,
            @RequestParam(required = false) Integer minQuantity,
            @RequestParam(required = false) Integer maxQuantity,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            Pageable pageable
    ) {
        return itemService.searchItems(name, category, warehouseLocation, minQuantity, maxQuantity, minPrice, maxPrice, pageable);
    }

    @GetMapping("/all")
    public List<ItemDto> getAllItems() {
        return itemService.getAllItems();
    }

    @GetMapping("/{id}")
    public ItemDto getItemById(@PathVariable Long id) {
        return itemService.getItemById(id);
    }

    @GetMapping("/{id}/history")
    public List<StockHistoryDto> getItemHistory(@PathVariable Long id) {
        return itemService.getItemHistory(id);
    }

    @GetMapping("/export/csv")
    public ResponseEntity<byte[]> exportCsv() {
        List<ItemDto> items = itemService.getAllItems();
        String[] headers = {"id", "name", "category", "sku", "quantity", "unitPrice", "warehouseLocation"};
        byte[] csv = CsvExporter.toCsv(headers, items, item -> new String[]{
                String.valueOf(item.getId()),
                item.getName(),
                item.getCategory(),
                item.getSku(),
                String.valueOf(item.getQuantity()),
                String.valueOf(item.getUnitPrice()),
                item.getWarehouseLocation()
        });
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"items.csv\"")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csv);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ItemDto createItem(@Valid @RequestBody ItemDto dto) {
        return itemService.createItem(dto);
    }

    @PutMapping("/{id}")
    public ItemDto updateItem(@PathVariable Long id, @Valid @RequestBody ItemDto dto) {
        return itemService.updateItem(id, dto);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteItem(@PathVariable Long id) {
        itemService.deleteItem(id);
    }

    @PostMapping("/{id}/reorder")
    public ItemDto markAsReordered(@PathVariable Long id) {
        return itemService.markAsReordered(id);
    }
}
