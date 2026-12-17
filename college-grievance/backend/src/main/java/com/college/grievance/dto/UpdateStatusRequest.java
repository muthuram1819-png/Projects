package com.college.grievance.dto;
import jakarta.validation.constraints.*;
public class UpdateStatusRequest {
 @NotBlank private String status;
 private String adminRemarks;
 public String getStatus(){return status;} public void setStatus(String v){status=v;}
 public String getAdminRemarks(){return adminRemarks;} public void setAdminRemarks(String v){adminRemarks=v;}
}
