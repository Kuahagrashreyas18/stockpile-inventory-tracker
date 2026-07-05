package com.inventory.controller;

import com.inventory.dto.UpdateRoleRequest;
import com.inventory.dto.UserDto;
import com.inventory.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UsersController {

    private final UserService userService;

    @GetMapping
    public List<UserDto> getAllUsers() {
        return userService.getAllUsers();
    }

    @PutMapping("/{id}/role")
    public UserDto updateRole(@PathVariable Long id, @Valid @RequestBody UpdateRoleRequest request) {
        return userService.updateRole(id, request.getRole());
    }

    @PutMapping("/{id}/deactivate")
    public UserDto toggleActive(@PathVariable Long id) {
        return userService.toggleActive(id);
    }
}
