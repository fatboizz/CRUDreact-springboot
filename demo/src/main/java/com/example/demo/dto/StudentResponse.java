package com.example.demo.dto;

import java.util.List;

public record StudentResponse(
        Long id,
        String studentCode,
        String fullName,
        String className,
        int gradeCount,
        List<GradeResponse> grades
) {
}
