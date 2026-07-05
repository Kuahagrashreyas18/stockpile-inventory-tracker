package com.inventory.controller;

import com.inventory.dto.CategorySummaryDto;
import com.inventory.dto.DashboardSummaryDto;
import com.inventory.dto.ShipmentStatusCountDto;
import com.inventory.dto.ShipmentsOverTimeDto;
import com.inventory.dto.StockSummaryDto;
import com.inventory.dto.TopItemDto;
import com.inventory.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/stock-summary")
    public StockSummaryDto getStockSummary() {
        return reportService.getStockSummary();
    }

    @GetMapping("/shipments-by-status")
    public List<ShipmentStatusCountDto> getShipmentsByStatus() {
        return reportService.getShipmentsByStatus();
    }

    @GetMapping("/dashboard")
    public DashboardSummaryDto getDashboardSummary() {
        return reportService.getDashboardSummary();
    }

    @GetMapping("/shipments-over-time")
    public List<ShipmentsOverTimeDto> getShipmentsOverTime(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        if (startDate != null && endDate != null) {
            return reportService.getShipmentsOverTime(startDate, endDate);
        }
        return reportService.getShipmentsOverTime();
    }

    @GetMapping("/top-items-by-shipment-volume")
    public List<TopItemDto> getTopItemsByShipmentVolume(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        return reportService.getTopItemsByShipmentVolume(startDate, endDate);
    }

    @GetMapping("/inventory-by-category")
    public List<CategorySummaryDto> getInventoryByCategory() {
        return reportService.getInventoryByCategory();
    }
}
