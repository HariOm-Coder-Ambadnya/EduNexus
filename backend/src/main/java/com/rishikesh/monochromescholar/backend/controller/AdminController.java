package com.rishikesh.monochromescholar.backend.controller;

import com.rishikesh.monochromescholar.backend.dto.ResourceResponse;
import com.rishikesh.monochromescholar.backend.entity.User;
import com.rishikesh.monochromescholar.backend.service.ResourceService;
import com.rishikesh.monochromescholar.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final ResourceService resourceService;
    private final UserService userService;

    @GetMapping("/resources/pending")
    public ResponseEntity<List<ResourceResponse>> getPending() {
        return ResponseEntity.ok(resourceService.getPendingResources());
    }

    @GetMapping("/resources")
    public ResponseEntity<List<ResourceResponse>> getAll() {
        return ResponseEntity.ok(resourceService.getAllResources());
    }

    @PatchMapping("/resources/{id}/approve")
    public ResponseEntity<ResourceResponse> approve(@PathVariable Long id) {
        return ResponseEntity.ok(resourceService.approveResource(id));
    }

    @PatchMapping("/resources/{id}/reject")
    public ResponseEntity<ResourceResponse> reject(@PathVariable Long id) {
        return ResponseEntity.ok(resourceService.rejectResource(id));
    }

    @DeleteMapping("/resources/{id}")
    public ResponseEntity<Map<String, String>> delete(@PathVariable Long id) {
        resourceService.deleteResource(id);
        return ResponseEntity.ok(Map.of("message", "Resource deleted successfully"));
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @PatchMapping("/users/{id}/role")
    public ResponseEntity<User> updateRole(
            @PathVariable Long id,
            @RequestParam User.Role role) {
        return ResponseEntity.ok(userService.updateRole(id, role));
    }
}
