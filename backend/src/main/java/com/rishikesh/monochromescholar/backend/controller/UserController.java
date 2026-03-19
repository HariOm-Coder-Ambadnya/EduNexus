package com.rishikesh.monochromescholar.backend.controller;

import com.rishikesh.monochromescholar.backend.dto.UserSyncRequest;
import com.rishikesh.monochromescholar.backend.entity.User;
import com.rishikesh.monochromescholar.backend.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @PostMapping("/sync")
    public ResponseEntity<User> syncUser(
            @Valid @RequestBody UserSyncRequest request,
            Authentication authentication) {
        String uid = (String) authentication.getPrincipal();
        request.setFirebaseUid(uid);
        return ResponseEntity.ok(userService.syncUser(request));
    }

    @GetMapping("/me")
    public ResponseEntity<User> getMe(Authentication authentication) {
        String uid = (String) authentication.getPrincipal();
        return ResponseEntity.ok(userService.getUserByUid(uid));
    }
}
