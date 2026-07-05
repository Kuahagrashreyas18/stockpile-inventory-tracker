package com.inventory.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StockHistoryDto {

    private Long id;
    private Long itemId;
    private int previousQuantity;
    private int newQuantity;
    private String changeReason;
    private LocalDateTime timestamp;
}
