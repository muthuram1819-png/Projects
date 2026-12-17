package com.college.grievance.dto;
public record AuthResponse(String token, Long id, String name, String email, String department, String role, String message) {}
