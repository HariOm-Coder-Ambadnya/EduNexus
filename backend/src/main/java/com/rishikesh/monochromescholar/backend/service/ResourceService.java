package com.rishikesh.monochromescholar.backend.service;

import com.rishikesh.monochromescholar.backend.dto.ResourceRequest;
import com.rishikesh.monochromescholar.backend.dto.ResourceResponse;
import com.rishikesh.monochromescholar.backend.entity.Resource;
import com.rishikesh.monochromescholar.backend.entity.User;
import com.rishikesh.monochromescholar.backend.exception.ResourceNotFoundException;
import com.rishikesh.monochromescholar.backend.exception.UnauthorizedException;
import com.rishikesh.monochromescholar.backend.repository.ResourceRepository;
import com.rishikesh.monochromescholar.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ResourceService {

        private final ResourceRepository resourceRepository;
        private final UserRepository userRepository;

        // ================= CREATE =================

        @Transactional
        public ResourceResponse createResource(ResourceRequest request, String uploaderUid) {

                User uploader = userRepository.findByFirebaseUid(uploaderUid)
                                .orElseThrow(() -> new UnauthorizedException(
                                                "User not found. Please sync your account first."));

                Resource.ApprovalStatus initialStatus = uploader.getRole() == User.Role.ADMIN
                                ? Resource.ApprovalStatus.APPROVED
                                : Resource.ApprovalStatus.PENDING;

                Resource resource = Resource.builder()
                                .title(request.getTitle())
                                .description(request.getDescription())
                                .semester(request.getSemester())
                                .subject(request.getSubject())
                                .type(request.getType())
                                .fileUrl(request.getFileUrl())
                                .externalLink(request.getExternalLink())
                                .status(initialStatus)
                                .uploadedByUid(uploaderUid)
                                .uploadedByEmail(uploader.getEmail())
                                .build();

                return ResourceResponse.fromEntity(resourceRepository.save(resource));
        }

        // ================= READ =================

        public List<ResourceResponse> getBySemester(Integer semester) {
                return resourceRepository
                                .findBySemesterAndStatus(semester, Resource.ApprovalStatus.APPROVED)
                                .stream()
                                .map(ResourceResponse::fromEntity)
                                .collect(Collectors.toList());
        }

        public List<ResourceResponse> getBySubject(String subject) {
                return resourceRepository
                                .findBySubjectIgnoreCaseAndStatus(subject, Resource.ApprovalStatus.APPROVED)
                                .stream()
                                .map(ResourceResponse::fromEntity)
                                .collect(Collectors.toList());
        }

        public List<ResourceResponse> getBySemesterAndSubject(Integer semester, String subject) {
                return resourceRepository
                                .findBySemesterAndSubjectIgnoreCaseAndStatus(
                                                semester,
                                                subject,
                                                Resource.ApprovalStatus.APPROVED)
                                .stream()
                                .map(ResourceResponse::fromEntity)
                                .collect(Collectors.toList());
        }

        public List<ResourceResponse> search(String query) {
                return resourceRepository.searchOverall(query)
                                .stream()
                                .map(ResourceResponse::fromEntity)
                                .collect(Collectors.toList());
        }

        public List<ResourceResponse> getApprovedResources() {
                return resourceRepository.findByStatus(Resource.ApprovalStatus.APPROVED)
                                .stream()
                                .map(ResourceResponse::fromEntity)
                                .collect(Collectors.toList());
        }

        public List<ResourceResponse> getPendingResources() {
                return resourceRepository.findByStatus(Resource.ApprovalStatus.PENDING)
                                .stream()
                                .map(ResourceResponse::fromEntity)
                                .collect(Collectors.toList());
        }

        public List<ResourceResponse> getAllResources() {
                return resourceRepository.findAll()
                                .stream()
                                .map(ResourceResponse::fromEntity)
                                .collect(Collectors.toList());
        }

        public List<ResourceResponse> getMyUploads(String uid) {
                return resourceRepository.findByUploadedByUidOrderByCreatedAtDesc(uid)
                                .stream()
                                .map(ResourceResponse::fromEntity)
                                .collect(Collectors.toList());
        }

        public List<ResourceResponse> getByType(Resource.ResourceType type) {
                return resourceRepository
                                .findByTypeAndStatus(type, Resource.ApprovalStatus.APPROVED)
                                .stream()
                                .map(ResourceResponse::fromEntity)
                                .collect(Collectors.toList());
        }

        // ================= UPDATE =================

        @Transactional
        public ResourceResponse updateResource(Long id, ResourceRequest request, String uid) {

                Resource resource = resourceRepository.findById(id)
                                .orElseThrow(() -> new ResourceNotFoundException("Resource not found with ID: " + id));

                // If not uploader, check admin
                if (!resource.getUploadedByUid().equals(uid)) {

                        User user = userRepository.findByFirebaseUid(uid)
                                        .orElseThrow(() -> new UnauthorizedException("User not found"));

                        if (user.getRole() != User.Role.ADMIN) {
                                throw new UnauthorizedException(
                                                "You can only update your own resources");
                        }
                }

                resource.setTitle(request.getTitle());
                resource.setDescription(request.getDescription());
                resource.setSemester(request.getSemester());
                resource.setSubject(request.getSubject());
                resource.setType(request.getType());
                resource.setFileUrl(request.getFileUrl());
                resource.setExternalLink(request.getExternalLink());

                User updater = userRepository.findByFirebaseUid(uid)
                                .orElseThrow(() -> new UnauthorizedException("User not found"));

                if (updater.getRole() != User.Role.ADMIN) {
                        resource.setStatus(Resource.ApprovalStatus.PENDING);
                }

                return ResourceResponse.fromEntity(resourceRepository.save(resource));
        }

        // ================= APPROVE / REJECT =================

        @Transactional
        public ResourceResponse approveResource(Long resourceId) {
                Resource resource = resourceRepository.findById(resourceId)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Resource not found with ID: " + resourceId));

                resource.setStatus(Resource.ApprovalStatus.APPROVED);

                return ResourceResponse.fromEntity(resourceRepository.save(resource));
        }

        @Transactional
        public ResourceResponse rejectResource(Long resourceId) {
                Resource resource = resourceRepository.findById(resourceId)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Resource not found with ID: " + resourceId));

                resource.setStatus(Resource.ApprovalStatus.REJECTED);

                return ResourceResponse.fromEntity(resourceRepository.save(resource));
        }

        // ================= DELETE =================

        @Transactional
        public void deleteResource(Long resourceId) {
                if (!resourceRepository.existsById(resourceId)) {
                        throw new ResourceNotFoundException(
                                        "Resource not found with ID: " + resourceId);
                }
                resourceRepository.deleteById(resourceId);
        }
}
