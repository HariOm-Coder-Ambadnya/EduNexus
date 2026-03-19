package com.rishikesh.monochromescholar.backend.controller;

import com.rishikesh.monochromescholar.backend.dto.ResourceRequest;
import com.rishikesh.monochromescholar.backend.dto.ResourceResponse;
import com.rishikesh.monochromescholar.backend.entity.Resource;
import com.rishikesh.monochromescholar.backend.service.ResourceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.web.multipart.MultipartFile;
import java.nio.file.Path;
import java.net.MalformedURLException;
import com.rishikesh.monochromescholar.backend.service.FileStorageService;

@RestController
@RequestMapping("/api/resources")
@RequiredArgsConstructor
public class ResourceController {

    private final ResourceService resourceService;
    private final FileStorageService fileStorageService;

    @GetMapping
    public ResponseEntity<List<ResourceResponse>> getAll(
            @RequestParam(required = false) Integer semester,
            @RequestParam(required = false) String subject,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String type) {

        if (search != null && !search.isBlank()) {
            return ResponseEntity.ok(resourceService.search(search));
        }
        if (semester != null && subject != null) {
            return ResponseEntity.ok(resourceService.getBySemesterAndSubject(semester, subject));
        }
        if (semester != null) {
            return ResponseEntity.ok(resourceService.getBySemester(semester));
        }
        if (subject != null) {
            return ResponseEntity.ok(resourceService.getBySubject(subject));
        }
        if (type != null) {
            return ResponseEntity.ok(resourceService.getByType(Resource.ResourceType.valueOf(type.toUpperCase())));
        }
        return ResponseEntity.ok(resourceService.getApprovedResources());
    }

    @PostMapping
    public ResponseEntity<ResourceResponse> createResource(
            @Valid @RequestBody ResourceRequest request,
            Authentication authentication) {
        String uid = (String) authentication.getPrincipal();
        ResourceResponse response = resourceService.createResource(request, uid);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/upload")
    public ResponseEntity<Map<String, String>> uploadFile(@RequestParam("file") MultipartFile file) {
        String filename = fileStorageService.save(file);
        String fileUrl = "/api/resources/files/" + filename;
        return ResponseEntity.ok(Map.of("url", fileUrl));
    }

    @GetMapping("/files/{filename:.+}")
    public ResponseEntity<org.springframework.core.io.Resource> getFile(@PathVariable String filename) {
        try {
            Path path = fileStorageService.load(filename);
            org.springframework.core.io.Resource resource = new UrlResource(path.toUri());

            if (resource.exists() || resource.isReadable()) {
                return ResponseEntity.ok()
                        .header(HttpHeaders.CONTENT_DISPOSITION,
                                "attachment; filename=\"" + resource.getFilename() + "\"")
                        .body(resource);
            } else {
                throw new RuntimeException("Could not read the file!");
            }
        } catch (MalformedURLException e) {
            throw new RuntimeException("Error: " + e.getMessage());
        }
    }

    @GetMapping("/my-uploads")
    public ResponseEntity<List<ResourceResponse>> getMyUploads(Authentication authentication) {
        String uid = (String) authentication.getPrincipal();
        return ResponseEntity.ok(resourceService.getMyUploads(uid));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResourceResponse> updateResource(
            @PathVariable Long id,
            @Valid @RequestBody ResourceRequest request,
            Authentication authentication) {
        String uid = (String) authentication.getPrincipal();
        return ResponseEntity.ok(resourceService.updateResource(id, request, uid));
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of("status", "UP", "service", "Monochrome Scholar API"));
    }

    @GetMapping("/debug/all")
    public ResponseEntity<List<ResourceResponse>> debugAll() {
        return ResponseEntity.ok(resourceService.getAllResources());
    }
}
