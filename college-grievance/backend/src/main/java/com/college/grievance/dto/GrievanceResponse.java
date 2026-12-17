package com.college.grievance.dto;
import java.time.LocalDateTime;
public record GrievanceResponse(Long id, String title, String description, String category, String status,
 String adminRemarks, LocalDateTime createdAt, LocalDateTime updatedAt,
 Long studentId, String studentName, String studentEmail, String department) {}
