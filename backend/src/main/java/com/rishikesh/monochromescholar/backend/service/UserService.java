package com.rishikesh.monochromescholar.backend.service;

import com.rishikesh.monochromescholar.backend.dto.UserSyncRequest;
import com.rishikesh.monochromescholar.backend.entity.User;
import com.rishikesh.monochromescholar.backend.exception.ResourceNotFoundException;
import com.rishikesh.monochromescholar.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    @Transactional
    public User syncUser(UserSyncRequest request) {
        return userRepository.findByFirebaseUid(request.getFirebaseUid())
                .map(existing -> {
                    existing.setEmail(request.getEmail());
                    existing.setDisplayName(request.getDisplayName());
                    existing.setPhotoUrl(request.getPhotoUrl());
                    return userRepository.save(existing);
                })
                .orElseGet(() -> {
                    User.Role role = User.Role.STUDENT;
                    if (request.getEmail() != null && request.getEmail().equalsIgnoreCase("admin@monochrome.com")) {
                        role = User.Role.ADMIN;
                    }
                    User newUser = User.builder()
                            .firebaseUid(request.getFirebaseUid())
                            .email(request.getEmail())
                            .displayName(request.getDisplayName())
                            .photoUrl(request.getPhotoUrl())
                            .role(role)
                            .build();
                    return userRepository.save(newUser);
                });
    }

    public User getUserByUid(String uid) {
        return userRepository.findByFirebaseUid(uid)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with UID: " + uid));
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Transactional
    public User updateRole(Long userId, User.Role role) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));
        user.setRole(role);
        return userRepository.save(user);
    }
}
