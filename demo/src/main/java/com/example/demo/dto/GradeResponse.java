package com.example.demo.dto;

public record GradeResponse(
        Long id,
        String subjectName,
        Double score,
        String semester
) {
}
