package com.college.grievance.repository;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import com.college.grievance.entity.User;
public interface UserRepository extends JpaRepository<User,Long> {
 Optional<User> findByEmail(String email);
 boolean existsByEmail(String email);
}
