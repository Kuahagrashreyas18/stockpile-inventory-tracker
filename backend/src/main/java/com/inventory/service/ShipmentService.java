package com.inventory.service;

import com.inventory.dto.ShipmentDto;
import com.inventory.entity.Item;
import com.inventory.entity.Shipment;
import com.inventory.entity.ShipmentStatus;
import com.inventory.exception.InsufficientStockException;
import com.inventory.exception.ResourceNotFoundException;
import com.inventory.repository.ItemRepository;
import com.inventory.repository.ShipmentRepository;
import com.inventory.specification.ShipmentSpecification;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ShipmentService {

    private final ShipmentRepository shipmentRepository;
    private final ItemRepository itemRepository;
    private final ItemService itemService;

    @Transactional(readOnly = true)
    public List<ShipmentDto> getAllShipments() {
        return shipmentRepository.findAll().stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public Page<ShipmentDto> searchShipments(
            List<ShipmentStatus> statuses,
            String origin,
            String destination,
            LocalDate shippedFrom,
            LocalDate shippedTo,
            Pageable pageable
    ) {
        var spec = ShipmentSpecification.build(statuses, origin, destination, shippedFrom, shippedTo);
        return shipmentRepository.findAll(spec, pageable).map(this::toDto);
    }

    @Transactional(readOnly = true)
    public ShipmentDto getShipmentById(Long id) {
        return toDto(findShipmentOrThrow(id));
    }

    public ShipmentDto createShipment(ShipmentDto dto) {
        Item item = findItemOrThrow(dto.getItemId());
        deductStock(item, dto.getQuantity(), "Shipped to " + dto.getDestination());

        Shipment shipment = Shipment.builder()
                .item(item)
                .quantity(dto.getQuantity())
                .status(dto.getStatus())
                .origin(dto.getOrigin())
                .destination(dto.getDestination())
                .shippedDate(dto.getShippedDate())
                .expectedDelivery(dto.getExpectedDelivery())
                .build();
        return toDto(shipmentRepository.save(shipment));
    }

    public ShipmentDto updateShipment(Long id, ShipmentDto dto) {
        Shipment shipment = findShipmentOrThrow(id);
        Item newItem = findItemOrThrow(dto.getItemId());
        Item oldItem = shipment.getItem();

        if (oldItem.getId().equals(newItem.getId())) {
            int delta = dto.getQuantity() - shipment.getQuantity();
            if (delta > 0) {
                deductStock(oldItem, delta, "Shipment updated to " + dto.getDestination());
            } else if (delta < 0) {
                restoreStock(oldItem, -delta, "Shipment quantity reduced");
            }
        } else {
            restoreStock(oldItem, shipment.getQuantity(), "Shipment reassigned to another item");
            deductStock(newItem, dto.getQuantity(), "Shipped to " + dto.getDestination());
        }

        shipment.setItem(newItem);
        shipment.setQuantity(dto.getQuantity());
        shipment.setStatus(dto.getStatus());
        shipment.setOrigin(dto.getOrigin());
        shipment.setDestination(dto.getDestination());
        shipment.setShippedDate(dto.getShippedDate());
        shipment.setExpectedDelivery(dto.getExpectedDelivery());
        return toDto(shipmentRepository.save(shipment));
    }

    public void deleteShipment(Long id) {
        Shipment shipment = findShipmentOrThrow(id);
        restoreStock(shipment.getItem(), shipment.getQuantity(), "Shipment deleted - stock restored");
        shipmentRepository.delete(shipment);
    }

    private void deductStock(Item item, int quantity, String reason) {
        if (quantity > item.getQuantity()) {
            throw new InsufficientStockException(
                    "Cannot ship " + quantity + " units of '" + item.getName() + "' — only "
                            + item.getQuantity() + " in stock");
        }
        int previous = item.getQuantity();
        item.setQuantity(previous - quantity);
        itemRepository.save(item);
        itemService.logStockChange(item, previous, item.getQuantity(), reason);
    }

    private void restoreStock(Item item, int quantity, String reason) {
        int previous = item.getQuantity();
        item.setQuantity(previous + quantity);
        itemRepository.save(item);
        itemService.logStockChange(item, previous, item.getQuantity(), reason);
    }

    private Shipment findShipmentOrThrow(Long id) {
        return shipmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Shipment not found with id: " + id));
    }

    private Item findItemOrThrow(Long itemId) {
        return itemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found with id: " + itemId));
    }

    private ShipmentDto toDto(Shipment shipment) {
        return ShipmentDto.builder()
                .id(shipment.getId())
                .itemId(shipment.getItem().getId())
                .itemName(shipment.getItem().getName())
                .itemSku(shipment.getItem().getSku())
                .quantity(shipment.getQuantity())
                .status(shipment.getStatus())
                .origin(shipment.getOrigin())
                .destination(shipment.getDestination())
                .shippedDate(shipment.getShippedDate())
                .expectedDelivery(shipment.getExpectedDelivery())
                .createdAt(shipment.getCreatedAt())
                .updatedAt(shipment.getUpdatedAt())
                .build();
    }
}
