package com.inventory.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WarehouseSummaryDto {

    private String warehouseLocation;
    private long itemCount;
    private long totalQuantity;
    private BigDecimal totalValue;
}
