package com.example.demo.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record StudentRequest(
        @NotBlank(message = "Student code is required")
        @Size(min = 2, max = 20, message = "Student code must be between 2 and 20 characters")
        String studentCode,

        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 80, message = "Full name must be between 2 and 80 characters")
        String fullName,

        @NotBlank(message = "Class name is required")
        @Size(min = 2, max = 40, message = "Class name must be between 2 and 40 characters")
        String className
) {
}
