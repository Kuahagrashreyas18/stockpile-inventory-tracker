package com.inventory.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TopItemDto {

    private Long itemId;
    private String name;
    private String sku;
    private long shipmentCount;
    private long totalQuantityShipped;
}
