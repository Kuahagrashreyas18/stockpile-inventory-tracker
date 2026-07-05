package com.inventory.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardSummaryDto {

    private long totalItems;
    private long lowStockCount;
    private long pendingShipments;
    private long deliveredThisMonth;
    private BigDecimal totalInventoryValue;
    private List<ShipmentStatusCountDto> shipmentsByStatus;
}
