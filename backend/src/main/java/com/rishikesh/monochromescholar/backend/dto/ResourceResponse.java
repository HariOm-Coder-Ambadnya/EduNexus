package com.rishikesh.monochromescholar.backend.dto;

import com.rishikesh.monochromescholar.backend.entity.Resource;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class ResourceResponse {
    private Long id;
    private String title;
    private String description;
    private Integer semester;
    private String subject;
    private Resource.ResourceType type;
    private String fileUrl;
    private String externalLink;
    private Resource.ApprovalStatus status;
    private String uploadedByEmail;
    private String uploadedByUid;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static ResourceResponse fromEntity(Resource resource) {
        return ResourceResponse.builder()
                .id(resource.getId())
                .title(resource.getTitle())
                .description(resource.getDescription())
                .semester(resource.getSemester())
                .subject(resource.getSubject())
                .type(resource.getType())
                .fileUrl(resource.getFileUrl())
                .externalLink(resource.getExternalLink())
                .status(resource.getStatus())
                .uploadedByEmail(resource.getUploadedByEmail())
                .uploadedByUid(resource.getUploadedByUid())
                .createdAt(resource.getCreatedAt())
                .updatedAt(resource.getUpdatedAt())
                .build();
    }
}
