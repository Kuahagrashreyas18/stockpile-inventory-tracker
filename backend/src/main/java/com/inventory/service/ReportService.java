package com.inventory.service;

import com.inventory.dto.ActivityEventDto;
import com.inventory.dto.CategorySummaryDto;
import com.inventory.dto.DashboardSummaryDto;
import com.inventory.dto.ItemDto;
import com.inventory.dto.ShipmentStatusCountDto;
import com.inventory.dto.ShipmentsOverTimeDto;
import com.inventory.dto.StockSummaryDto;
import com.inventory.dto.TopItemDto;
import com.inventory.dto.WarehouseSummaryDto;
import com.inventory.entity.Item;
import com.inventory.entity.Shipment;
import com.inventory.entity.ShipmentStatus;
import com.inventory.entity.StockHistory;
import com.inventory.repository.ItemRepository;
import com.inventory.repository.ShipmentRepository;
import com.inventory.repository.StockHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReportService {

    private static final int LOW_STOCK_THRESHOLD = 10;

    private final ItemRepository itemRepository;
    private final ShipmentRepository shipmentRepository;
    private final StockHistoryRepository stockHistoryRepository;

    public StockSummaryDto getStockSummary() {
        List<Item> items = itemRepository.findAll();
        long totalItems = items.size();
        long totalQuantity = items.stream().mapToLong(Item::getQuantity).sum();
        List<ItemDto> lowStockItems = items.stream()
                .filter(item -> item.getQuantity() < LOW_STOCK_THRESHOLD)
                .map(this::toItemDto)
                .toList();

        return StockSummaryDto.builder()
                .totalItems(totalItems)
                .totalQuantity(totalQuantity)
                .lowStockCount(lowStockItems.size())
                .lowStockItems(lowStockItems)
                .build();
    }

    public List<ShipmentStatusCountDto> getShipmentsByStatus() {
        return Arrays.stream(ShipmentStatus.values())
                .map(status -> ShipmentStatusCountDto.builder()
                        .status(status)
                        .count(shipmentRepository.countByStatus(status))
                        .build())
                .toList();
    }

    public DashboardSummaryDto getDashboardSummary() {
        List<Item> items = itemRepository.findAll();
        long lowStockCount = items.stream().filter(item -> item.getQuantity() < LOW_STOCK_THRESHOLD).count();
        long totalItems = items.size();
        long pendingShipments = shipmentRepository.countByStatus(ShipmentStatus.PENDING);
        BigDecimal totalInventoryValue = items.stream()
                .map(item -> item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        LocalDate startOfMonth = LocalDate.now().with(TemporalAdjusters.firstDayOfMonth());
        LocalDate endOfMonth = LocalDate.now().with(TemporalAdjusters.lastDayOfMonth());
        long deliveredThisMonth = shipmentRepository.countByStatusAndExpectedDeliveryBetween(
                ShipmentStatus.DELIVERED, startOfMonth, endOfMonth);

        return DashboardSummaryDto.builder()
                .totalItems(totalItems)
                .lowStockCount(lowStockCount)
                .pendingShipments(pendingShipments)
                .deliveredThisMonth(deliveredThisMonth)
                .totalInventoryValue(totalInventoryValue)
                .shipmentsByStatus(getShipmentsByStatus())
                .build();
    }

    public List<ShipmentsOverTimeDto> getShipmentsOverTime() {
        LocalDate today = LocalDate.now();
        return getShipmentsOverTime(today.minusDays(29), today);
    }

    public List<ShipmentsOverTimeDto> getShipmentsOverTime(LocalDate start, LocalDate end) {
        List<Shipment> shipments = shipmentRepository.findByShippedDateBetween(start, end);

        Map<LocalDate, Long> counts = shipments.stream()
                .collect(Collectors.groupingBy(Shipment::getShippedDate, Collectors.counting()));

        return start.datesUntil(end.plusDays(1))
                .map(date -> ShipmentsOverTimeDto.builder()
                        .date(date)
                        .count(counts.getOrDefault(date, 0L))
                        .build())
                .toList();
    }

    public List<TopItemDto> getTopItemsByShipmentVolume() {
        return getTopItemsByShipmentVolume(null, null);
    }

    public List<TopItemDto> getTopItemsByShipmentVolume(LocalDate start, LocalDate end) {
        List<Shipment> shipments = (start != null && end != null)
                ? shipmentRepository.findByShippedDateBetween(start, end)
                : shipmentRepository.findAll();

        Map<Item, List<Shipment>> byItem = shipments.stream()
                .collect(Collectors.groupingBy(Shipment::getItem));

        return byItem.entrySet().stream()
                .map(entry -> TopItemDto.builder()
                        .itemId(entry.getKey().getId())
                        .name(entry.getKey().getName())
                        .sku(entry.getKey().getSku())
                        .shipmentCount(entry.getValue().size())
                        .totalQuantityShipped(entry.getValue().stream().mapToLong(Shipment::getQuantity).sum())
                        .build())
                .sorted(Comparator.comparingLong(TopItemDto::getTotalQuantityShipped).reversed())
                .limit(5)
                .toList();
    }

    public List<WarehouseSummaryDto> getWarehouseSummary() {
        List<Item> items = itemRepository.findAll();
        Map<String, List<Item>> byWarehouse = items.stream()
                .collect(Collectors.groupingBy(item ->
                        item.getWarehouseLocation() == null || item.getWarehouseLocation().isBlank()
                                ? "Unassigned"
                                : item.getWarehouseLocation()));

        return byWarehouse.entrySet().stream()
                .map(entry -> WarehouseSummaryDto.builder()
                        .warehouseLocation(entry.getKey())
                        .itemCount(entry.getValue().size())
                        .totalQuantity(entry.getValue().stream().mapToLong(Item::getQuantity).sum())
                        .totalValue(entry.getValue().stream()
                                .map(item -> item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                                .reduce(BigDecimal.ZERO, BigDecimal::add))
                        .build())
                .sorted(Comparator.comparing(WarehouseSummaryDto::getWarehouseLocation))
                .toList();
    }

    public List<CategorySummaryDto> getInventoryByCategory() {
        List<Item> items = itemRepository.findAll();
        Map<String, List<Item>> byCategory = items.stream()
                .collect(Collectors.groupingBy(Item::getCategory));

        return byCategory.entrySet().stream()
                .map(entry -> CategorySummaryDto.builder()
                        .category(entry.getKey())
                        .itemCount(entry.getValue().size())
                        .totalQuantity(entry.getValue().stream().mapToLong(Item::getQuantity).sum())
                        .build())
                .sorted(Comparator.comparing(CategorySummaryDto::getCategory))
                .toList();
    }

    public List<ActivityEventDto> getRecentActivity() {
        Stream<ActivityEventDto> historyEvents = stockHistoryRepository.findTop10ByOrderByTimestampDesc().stream()
                .map(history -> ActivityEventDto.builder()
                        .type("STOCK_CHANGE")
                        .description(String.format("%s stock changed from %d to %d (%s)",
                                history.getItem().getName(), history.getPreviousQuantity(),
                                history.getNewQuantity(), history.getChangeReason()))
                        .timestamp(history.getTimestamp())
                        .build());

        Stream<ActivityEventDto> shipmentEvents = shipmentRepository.findTop10ByOrderByUpdatedAtDesc().stream()
                .map(shipment -> ActivityEventDto.builder()
                        .type("SHIPMENT")
                        .description(String.format("Shipment of %d x %s — %s (%s -> %s)",
                                shipment.getQuantity(), shipment.getItem().getName(),
                                formatStatus(shipment.getStatus()), shipment.getOrigin(), shipment.getDestination()))
                        .timestamp(shipment.getUpdatedAt())
                        .build());

        return Stream.concat(historyEvents, shipmentEvents)
                .sorted(Comparator.comparing(ActivityEventDto::getTimestamp).reversed())
                .limit(10)
                .toList();
    }

    private String formatStatus(ShipmentStatus status) {
        return switch (status) {
            case PENDING -> "Pending";
            case IN_TRANSIT -> "In Transit";
            case DELIVERED -> "Delivered";
        };
    }

    private ItemDto toItemDto(Item item) {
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
}
