package com.inventory.specification;

import com.inventory.entity.Shipment;
import com.inventory.entity.ShipmentStatus;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public final class ShipmentSpecification {

    private ShipmentSpecification() {
    }

    public static Specification<Shipment> build(
            List<ShipmentStatus> statuses,
            String origin,
            String destination,
            LocalDate shippedFrom,
            LocalDate shippedTo
    ) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (statuses != null && !statuses.isEmpty()) {
                predicates.add(root.get("status").in(statuses));
            }
            if (origin != null && !origin.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("origin")), "%" + origin.toLowerCase() + "%"));
            }
            if (destination != null && !destination.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("destination")), "%" + destination.toLowerCase() + "%"));
            }
            if (shippedFrom != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("shippedDate"), shippedFrom));
            }
            if (shippedTo != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("shippedDate"), shippedTo));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
