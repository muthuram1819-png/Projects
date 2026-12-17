package com.college.grievance.dto;
import jakarta.validation.constraints.*;
public class GrievanceRequest {
 @NotBlank @Size(min=4,max=120) private String title;
 @NotBlank @Size(min=10,max=5000) private String description;
 @NotBlank private String category;
 public String getTitle(){return title;} public void setTitle(String v){title=v;}
 public String getDescription(){return description;} public void setDescription(String v){description=v;}
 public String getCategory(){return category;} public void setCategory(String v){category=v;}
}
