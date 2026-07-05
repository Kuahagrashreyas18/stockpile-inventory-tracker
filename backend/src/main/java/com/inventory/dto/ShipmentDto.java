package com.inventory.dto;

import com.inventory.entity.ShipmentStatus;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ShipmentDto {

    private Long id;

    @NotNull(message = "Item is required")
    private Long itemId;

    private String itemName;

    private String itemSku;

    @NotNull(message = "Quantity is required")
    @Min(value = 1, message = "Quantity must be at least 1")
    private Integer quantity;

    @NotNull(message = "Status is required")
    private ShipmentStatus status;

    @NotBlank(message = "Origin is required")
    private String origin;

    @NotBlank(message = "Destination is required")
    private String destination;

    private LocalDate shippedDate;

    private LocalDate expectedDelivery;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
