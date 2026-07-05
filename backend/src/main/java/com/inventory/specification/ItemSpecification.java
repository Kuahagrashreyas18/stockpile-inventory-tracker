package com.inventory.specification;

import com.inventory.entity.Item;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public final class ItemSpecification {

    private ItemSpecification() {
    }

    public static Specification<Item> build(
            String name,
            String category,
            String warehouseLocation,
            Integer minQuantity,
            Integer maxQuantity,
            BigDecimal minPrice,
            BigDecimal maxPrice
    ) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (name != null && !name.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("name")), "%" + name.toLowerCase() + "%"));
            }
            if (category != null && !category.isBlank()) {
                predicates.add(cb.equal(root.get("category"), category));
            }
            if (warehouseLocation != null && !warehouseLocation.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("warehouseLocation")), "%" + warehouseLocation.toLowerCase() + "%"));
            }
            if (minQuantity != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("quantity"), minQuantity));
            }
            if (maxQuantity != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("quantity"), maxQuantity));
            }
            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("unitPrice"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("unitPrice"), maxPrice));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
