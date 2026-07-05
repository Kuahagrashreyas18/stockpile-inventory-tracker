package com.inventory.config;

import com.inventory.entity.Item;
import com.inventory.entity.Role;
import com.inventory.entity.Shipment;
import com.inventory.entity.ShipmentStatus;
import com.inventory.entity.StockHistory;
import com.inventory.entity.User;
import com.inventory.repository.ItemRepository;
import com.inventory.repository.ShipmentRepository;
import com.inventory.repository.StockHistoryRepository;
import com.inventory.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final ItemRepository itemRepository;
    private final ShipmentRepository shipmentRepository;
    private final StockHistoryRepository stockHistoryRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedUsers();

        if (itemRepository.count() > 0) {
            return;
        }

        List<Item> items = List.of(
                Item.builder().name("Wireless Mouse").category("Electronics").sku("ELE-1001").quantity(85).unitPrice(new BigDecimal("24.99")).warehouseLocation("Warehouse A - Aisle 3").build(),
                Item.builder().name("Mechanical Keyboard").category("Electronics").sku("ELE-1002").quantity(42).unitPrice(new BigDecimal("79.99")).warehouseLocation("Warehouse A - Aisle 3").build(),
                Item.builder().name("27\" 4K Monitor").category("Electronics").sku("ELE-1003").quantity(8).unitPrice(new BigDecimal("329.00")).warehouseLocation("Warehouse A - Aisle 4").build(),
                Item.builder().name("USB-C Docking Station").category("Electronics").sku("ELE-1004").quantity(6).unitPrice(new BigDecimal("129.50")).warehouseLocation("Warehouse A - Aisle 4").build(),
                Item.builder().name("Noise Cancelling Headphones").category("Electronics").sku("ELE-1005").quantity(30).unitPrice(new BigDecimal("199.99")).warehouseLocation("Warehouse A - Aisle 5").build(),
                Item.builder().name("Ergonomic Office Chair").category("Furniture").sku("FUR-2001").quantity(15).unitPrice(new BigDecimal("249.00")).warehouseLocation("Warehouse B - Aisle 1").build(),
                Item.builder().name("Standing Desk").category("Furniture").sku("FUR-2002").quantity(9).unitPrice(new BigDecimal("399.00")).warehouseLocation("Warehouse B - Aisle 1").build(),
                Item.builder().name("Bookshelf - 5 Tier").category("Furniture").sku("FUR-2003").quantity(22).unitPrice(new BigDecimal("89.99")).warehouseLocation("Warehouse B - Aisle 2").build(),
                Item.builder().name("Filing Cabinet").category("Furniture").sku("FUR-2004").quantity(5).unitPrice(new BigDecimal("145.00")).warehouseLocation("Warehouse B - Aisle 2").build(),
                Item.builder().name("Men's Cotton T-Shirt").category("Apparel").sku("APP-3001").quantity(150).unitPrice(new BigDecimal("14.99")).warehouseLocation("Warehouse C - Aisle 1").build(),
                Item.builder().name("Women's Denim Jacket").category("Apparel").sku("APP-3002").quantity(38).unitPrice(new BigDecimal("59.99")).warehouseLocation("Warehouse C - Aisle 2").build(),
                Item.builder().name("Running Shoes").category("Apparel").sku("APP-3003").quantity(7).unitPrice(new BigDecimal("74.99")).warehouseLocation("Warehouse C - Aisle 3").build(),
                Item.builder().name("Stainless Steel Cookware Set").category("Home Goods").sku("HOM-4001").quantity(18).unitPrice(new BigDecimal("159.00")).warehouseLocation("Warehouse D - Aisle 1").build(),
                Item.builder().name("Memory Foam Pillow").category("Home Goods").sku("HOM-4002").quantity(60).unitPrice(new BigDecimal("29.99")).warehouseLocation("Warehouse D - Aisle 2").build(),
                Item.builder().name("Ceramic Dinnerware Set").category("Home Goods").sku("HOM-4003").quantity(4).unitPrice(new BigDecimal("89.50")).warehouseLocation("Warehouse D - Aisle 2").build()
        );
        List<Item> savedItems = itemRepository.saveAll(items);

        LocalDate today = LocalDate.now();

        List<Shipment> shipments = List.of(
                Shipment.builder().item(savedItems.get(0)).quantity(20).status(ShipmentStatus.DELIVERED).origin("Shenzhen, CN").destination("Warehouse A, Chicago").shippedDate(today.minusDays(20)).expectedDelivery(today.minusDays(10)).build(),
                Shipment.builder().item(savedItems.get(1)).quantity(15).status(ShipmentStatus.DELIVERED).origin("Shenzhen, CN").destination("Warehouse A, Chicago").shippedDate(today.minusDays(15)).expectedDelivery(today.minusDays(6)).build(),
                Shipment.builder().item(savedItems.get(2)).quantity(10).status(ShipmentStatus.IN_TRANSIT).origin("Taipei, TW").destination("Warehouse A, Chicago").shippedDate(today.minusDays(5)).expectedDelivery(today.plusDays(4)).build(),
                Shipment.builder().item(savedItems.get(3)).quantity(12).status(ShipmentStatus.PENDING).origin("Taipei, TW").destination("Warehouse A, Chicago").shippedDate(null).expectedDelivery(today.plusDays(12)).build(),
                Shipment.builder().item(savedItems.get(4)).quantity(8).status(ShipmentStatus.IN_TRANSIT).origin("Hanoi, VN").destination("Warehouse A, Chicago").shippedDate(today.minusDays(3)).expectedDelivery(today.plusDays(6)).build(),
                Shipment.builder().item(savedItems.get(5)).quantity(5).status(ShipmentStatus.DELIVERED).origin("Ho Chi Minh City, VN").destination("Warehouse B, Dallas").shippedDate(today.minusDays(25)).expectedDelivery(today.minusDays(12)).build(),
                Shipment.builder().item(savedItems.get(6)).quantity(6).status(ShipmentStatus.PENDING).origin("Ho Chi Minh City, VN").destination("Warehouse B, Dallas").shippedDate(null).expectedDelivery(today.plusDays(18)).build(),
                Shipment.builder().item(savedItems.get(7)).quantity(9).status(ShipmentStatus.IN_TRANSIT).origin("Jakarta, ID").destination("Warehouse B, Dallas").shippedDate(today.minusDays(7)).expectedDelivery(today.plusDays(3)).build(),
                Shipment.builder().item(savedItems.get(9)).quantity(40).status(ShipmentStatus.DELIVERED).origin("Dhaka, BD").destination("Warehouse C, Atlanta").shippedDate(today.minusDays(18)).expectedDelivery(today.minusDays(8)).build(),
                Shipment.builder().item(savedItems.get(10)).quantity(14).status(ShipmentStatus.PENDING).origin("Dhaka, BD").destination("Warehouse C, Atlanta").shippedDate(null).expectedDelivery(today.plusDays(15)).build(),
                Shipment.builder().item(savedItems.get(12)).quantity(7).status(ShipmentStatus.IN_TRANSIT).origin("Guangzhou, CN").destination("Warehouse D, Newark").shippedDate(today.minusDays(4)).expectedDelivery(today.plusDays(5)).build(),
                Shipment.builder().item(savedItems.get(13)).quantity(22).status(ShipmentStatus.DELIVERED).origin("Guangzhou, CN").destination("Warehouse D, Newark").shippedDate(today.minusDays(10)).expectedDelivery(today.minusDays(2)).build()
        );
        shipmentRepository.saveAll(shipments);

        List<StockHistory> history = List.of(
                StockHistory.builder().item(savedItems.get(0)).previousQuantity(105).newQuantity(85).changeReason("Shipped to Warehouse A, Chicago").timestamp(LocalDateTime.now().minusDays(20)).build(),
                StockHistory.builder().item(savedItems.get(1)).previousQuantity(57).newQuantity(42).changeReason("Shipped to Warehouse A, Chicago").timestamp(LocalDateTime.now().minusDays(15)).build(),
                StockHistory.builder().item(savedItems.get(9)).previousQuantity(190).newQuantity(150).changeReason("Shipped to Warehouse C, Atlanta").timestamp(LocalDateTime.now().minusDays(18)).build(),
                StockHistory.builder().item(savedItems.get(2)).previousQuantity(18).newQuantity(8).changeReason("Manual stock adjustment").timestamp(LocalDateTime.now().minusDays(2)).build()
        );
        stockHistoryRepository.saveAll(history);
    }

    private void seedUsers() {
        if (userRepository.existsByUsername("admin")) {
            return;
        }
        userRepository.save(User.builder()
                .username("admin")
                .password(passwordEncoder.encode("admin123"))
                .role(Role.ADMIN)
                .build());
        userRepository.save(User.builder()
                .username("viewer")
                .password(passwordEncoder.encode("viewer123"))
                .role(Role.VIEWER)
                .build());
    }
}
