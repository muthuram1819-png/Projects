package com.college.grievance.dto;
import jakarta.validation.constraints.*;
public class RegisterRequest {
 @NotBlank @Size(min=2,max=80) private String name;
 @NotBlank @Email private String email;
 @NotBlank @Size(min=8,max=100) private String password;
 @NotBlank private String department;
 public String getName(){return name;} public void setName(String v){name=v;}
 public String getEmail(){return email;} public void setEmail(String v){email=v;}
 public String getPassword(){return password;} public void setPassword(String v){password=v;}
 public String getDepartment(){return department;} public void setDepartment(String v){department=v;}
}
