package com.inventory.controller;

import com.inventory.dto.ShipmentDto;
import com.inventory.entity.ShipmentStatus;
import com.inventory.service.ShipmentService;
import com.inventory.util.CsvExporter;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/shipments")
@RequiredArgsConstructor
public class ShipmentController {

    private final ShipmentService shipmentService;

    @GetMapping
    public Page<ShipmentDto> searchShipments(
            @RequestParam(required = false) List<ShipmentStatus> status,
            @RequestParam(required = false) String origin,
            @RequestParam(required = false) String destination,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate shippedFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate shippedTo,
            Pageable pageable
    ) {
        return shipmentService.searchShipments(status, origin, destination, shippedFrom, shippedTo, pageable);
    }

    @GetMapping("/{id}")
    public ShipmentDto getShipmentById(@PathVariable Long id) {
        return shipmentService.getShipmentById(id);
    }

    @GetMapping("/export/csv")
    public ResponseEntity<byte[]> exportCsv() {
        List<ShipmentDto> shipments = shipmentService.getAllShipments();
        String[] headers = {"id", "itemName", "itemSku", "quantity", "status", "origin", "destination", "shippedDate", "expectedDelivery"};
        byte[] csv = CsvExporter.toCsv(headers, shipments, shipment -> new String[]{
                String.valueOf(shipment.getId()),
                shipment.getItemName(),
                shipment.getItemSku(),
                String.valueOf(shipment.getQuantity()),
                shipment.getStatus().name(),
                shipment.getOrigin(),
                shipment.getDestination(),
                shipment.getShippedDate() != null ? shipment.getShippedDate().toString() : "",
                shipment.getExpectedDelivery() != null ? shipment.getExpectedDelivery().toString() : ""
        });
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"shipments.csv\"")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csv);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ShipmentDto createShipment(@Valid @RequestBody ShipmentDto dto) {
        return shipmentService.createShipment(dto);
    }

    @PutMapping("/{id}")
    public ShipmentDto updateShipment(@PathVariable Long id, @Valid @RequestBody ShipmentDto dto) {
        return shipmentService.updateShipment(id, dto);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteShipment(@PathVariable Long id) {
        shipmentService.deleteShipment(id);
    }
}
