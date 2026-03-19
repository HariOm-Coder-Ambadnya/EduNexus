package com.rishikesh.monochromescholar.backend.dto;

import com.rishikesh.monochromescholar.backend.entity.Resource;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class ResourceRequest {

    @NotBlank(message = "Title is required")
    @Size(max = 255, message = "Title must not exceed 255 characters")
    private String title;

    @Size(max = 1000, message = "Description must not exceed 1000 characters")
    private String description;

    @NotNull(message = "Semester is required")
    @Min(value = 1, message = "Semester must be between 1 and 8")
    @Max(value = 8, message = "Semester must be between 1 and 8")
    private Integer semester;

    @NotBlank(message = "Subject is required")
    private String subject;

    @NotNull(message = "Resource type is required")
    private Resource.ResourceType type;

    @NotBlank(message = "File URL is required")
    private String fileUrl;

    private String externalLink;
}
