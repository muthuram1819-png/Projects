package com.college.grievance.entity;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity @Table(name="grievances")
public class Grievance {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(nullable=false) private String title;
 @Column(nullable=false,columnDefinition="TEXT") private String description;
 @Column(nullable=false) private String category;
 @Column(nullable=false) private String status="SUBMITTED";
 @Column(columnDefinition="TEXT") private String adminRemarks;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="student_id") private User student;
 private LocalDateTime createdAt; private LocalDateTime updatedAt;
 public Grievance() {}
 @PrePersist public void onCreate(){createdAt=LocalDateTime.now();updatedAt=createdAt;}
 @PreUpdate public void onUpdate(){updatedAt=LocalDateTime.now();}
 public Long getId(){return id;} public String getTitle(){return title;} public void setTitle(String v){title=v;}
 public String getDescription(){return description;} public void setDescription(String v){description=v;}
 public String getCategory(){return category;} public void setCategory(String v){category=v;}
 public String getStatus(){return status;} public void setStatus(String v){status=v;}
 public String getAdminRemarks(){return adminRemarks;} public void setAdminRemarks(String v){adminRemarks=v;}
 public User getStudent(){return student;} public void setStudent(User v){student=v;}
 public LocalDateTime getCreatedAt(){return createdAt;} public LocalDateTime getUpdatedAt(){return updatedAt;}
}
