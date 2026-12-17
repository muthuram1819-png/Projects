package com.college.grievance.service;
import java.util.*; import java.util.stream.Collectors;
import com.college.grievance.dto.*; import com.college.grievance.entity.*;
import com.college.grievance.repository.*;
import org.springframework.stereotype.Service; import org.springframework.transaction.annotation.Transactional;
@Service
public class GrievanceService {
 private final GrievanceRepository grievances; private final UserRepository users;
 public GrievanceService(GrievanceRepository g,UserRepository u){grievances=g;users=u;}
 @Transactional public GrievanceResponse submit(GrievanceRequest r,String email){
  User student=users.findByEmail(email).orElseThrow(()->new NoSuchElementException("Student not found"));
  Grievance g=new Grievance();g.setTitle(r.getTitle().trim());g.setDescription(r.getDescription().trim());g.setCategory(r.getCategory());g.setStudent(student);
  return map(grievances.save(g));
 }
 @Transactional(readOnly=true) public List<GrievanceResponse> mine(String email){
  User u=users.findByEmail(email).orElseThrow(()->new NoSuchElementException("User not found"));
  return grievances.findByStudent_IdOrderByCreatedAtDesc(u.getId()).stream().map(this::map).collect(Collectors.toList());
 }
 @Transactional(readOnly=true) public List<GrievanceResponse> all(){
  return grievances.findAllByOrderByCreatedAtDesc().stream().map(this::map).collect(Collectors.toList());
 }
 @Transactional public GrievanceResponse update(Long id,UpdateStatusRequest r){
  Set<String> allowed=Set.of("SUBMITTED","IN_PROGRESS","RESOLVED","REJECTED");
  String status=r.getStatus().trim().toUpperCase();
  if(!allowed.contains(status)) throw new IllegalArgumentException("Invalid status");
  Grievance g=grievances.findById(id).orElseThrow(()->new NoSuchElementException("Grievance not found"));
  g.setStatus(status);g.setAdminRemarks(r.getAdminRemarks());return map(grievances.save(g));
 }
 private GrievanceResponse map(Grievance g){
  User s=g.getStudent();
  return new GrievanceResponse(g.getId(),g.getTitle(),g.getDescription(),g.getCategory(),g.getStatus(),g.getAdminRemarks(),
   g.getCreatedAt(),g.getUpdatedAt(),s.getId(),s.getName(),s.getEmail(),s.getDepartment());
 }
}
