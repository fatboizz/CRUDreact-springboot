package com.example.demo.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record GradeRequest(
        @NotBlank(message = "Subject name is required")
        @Size(min = 2, max = 50, message = "Subject name must be between 2 and 50 characters")
        String subjectName,

        @NotNull(message = "Score is required")
        @DecimalMin(value = "0.0", message = "Score must be at least 0")
        @DecimalMax(value = "100.0", message = "Score must be at most 100")
        Double score,

        @NotBlank(message = "Semester is required")
        @Size(min = 1, max = 20, message = "Semester must be between 1 and 20 characters")
        String semester
) {
}
