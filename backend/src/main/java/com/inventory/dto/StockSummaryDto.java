package com.inventory.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StockSummaryDto {

    private long totalItems;
    private long totalQuantity;
    private long lowStockCount;
    private java.util.List<ItemDto> lowStockItems;
}
