package com.example.demo.service;

import com.example.demo.dto.GradeResponse;
import com.example.demo.dto.StudentRequest;
import com.example.demo.dto.StudentResponse;
import com.example.demo.entity.Grade;
import com.example.demo.entity.Student;
import com.example.demo.repository.GradeRepository;
import com.example.demo.repository.StudentRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentRepository studentRepository;
    private final GradeRepository gradeRepository;

    public List<StudentResponse> getAllStudents() {
        return studentRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    public StudentResponse getStudentById(Long id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Student not found with id: " + id));
        return toResponse(student);
    }

    @Transactional
    public StudentResponse createStudent(StudentRequest request) {
        if (studentRepository.findByStudentCode(request.studentCode()).isPresent()) {
            throw new IllegalArgumentException("Student code already exists");
        }
        Student student = Student.builder()
                .studentCode(request.studentCode())
                .fullName(request.fullName())
                .className(request.className())
                .build();
        return toResponse(studentRepository.save(student));
    }

    @Transactional
    public StudentResponse updateStudent(Long id, StudentRequest request) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Student not found with id: " + id));
        student.setStudentCode(request.studentCode());
        student.setFullName(request.fullName());
        student.setClassName(request.className());
        return toResponse(studentRepository.save(student));
    }

    @Transactional
    public void deleteStudent(Long id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Student not found with id: " + id));
        studentRepository.delete(student);
    }

    @Transactional
    public StudentResponse addGradeToStudent(Long studentId, com.example.demo.dto.GradeRequest request) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new EntityNotFoundException("Student not found with id: " + studentId));
        Grade grade = Grade.builder()
                .student(student)
                .subjectName(request.subjectName())
                .score(request.score())
                .semester(request.semester())
                .build();
        student.getGrades().add(grade);
        return toResponse(studentRepository.save(student));
    }

    @Transactional
    public void deleteGrade(Long studentId, Long gradeId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new EntityNotFoundException("Student not found with id: " + studentId));
        Grade grade = gradeRepository.findById(gradeId)
                .orElseThrow(() -> new EntityNotFoundException("Grade not found with id: " + gradeId));
        if (!grade.getStudent().getId().equals(studentId)) {
            throw new IllegalArgumentException("Grade does not belong to the selected student");
        }
        student.getGrades().remove(grade);
        gradeRepository.delete(grade);
    }

    private StudentResponse toResponse(Student student) {
        List<GradeResponse> gradeResponses = student.getGrades().stream()
                .map(grade -> new GradeResponse(grade.getId(), grade.getSubjectName(), grade.getScore(), grade.getSemester()))
                .toList();
        return new StudentResponse(student.getId(), student.getStudentCode(), student.getFullName(), student.getClassName(), gradeResponses.size(), gradeResponses);
    }
}
