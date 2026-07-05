package com.inventory.controller;

import com.inventory.dto.ActivityEventDto;
import com.inventory.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final ReportService reportService;

    @GetMapping("/recent-activity")
    public List<ActivityEventDto> getRecentActivity() {
        return reportService.getRecentActivity();
    }
}
