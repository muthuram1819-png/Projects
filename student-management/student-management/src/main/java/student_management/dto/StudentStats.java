package student_management.dto;

import student_management.entity.Student;

import java.util.List;

public record StudentStats(
        long total,
        long departments,
        double average,
        int highest,
        int lowest,
        List<Student> topStudents) {
}
