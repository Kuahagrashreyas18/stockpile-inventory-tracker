package com.inventory.controller;

import com.inventory.dto.ItemDto;
import com.inventory.service.ItemService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/alerts")
@RequiredArgsConstructor
public class AlertsController {

    private final ItemService itemService;

    @GetMapping("/low-stock")
    public List<ItemDto> getLowStockAlerts() {
        return itemService.getLowStockItems();
    }
}
