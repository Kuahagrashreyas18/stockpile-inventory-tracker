package com.inventory.controller;

import com.inventory.dto.WarehouseSummaryDto;
import com.inventory.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/warehouses")
@RequiredArgsConstructor
public class WarehousesController {

    private final ReportService reportService;

    @GetMapping("/summary")
    public List<WarehouseSummaryDto> getWarehouseSummary() {
        return reportService.getWarehouseSummary();
    }
}
