package com.college.grievance.repository;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.college.grievance.entity.Grievance;
public interface GrievanceRepository extends JpaRepository<Grievance,Long> {
 List<Grievance> findByStudent_IdOrderByCreatedAtDesc(Long studentId);
 List<Grievance> findAllByOrderByCreatedAtDesc();
}
