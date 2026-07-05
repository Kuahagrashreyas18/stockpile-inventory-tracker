package com.inventory.repository;

import com.inventory.entity.Shipment;
import com.inventory.entity.ShipmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.time.LocalDate;
import java.util.List;

public interface ShipmentRepository extends JpaRepository<Shipment, Long>, JpaSpecificationExecutor<Shipment> {

    long countByStatus(ShipmentStatus status);

    long countByStatusAndExpectedDeliveryBetween(ShipmentStatus status, LocalDate start, LocalDate end);

    List<Shipment> findByShippedDateBetween(LocalDate start, LocalDate end);

    List<Shipment> findTop10ByOrderByUpdatedAtDesc();
}
