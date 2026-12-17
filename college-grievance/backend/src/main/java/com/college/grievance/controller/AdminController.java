package com.college.grievance.controller;
import java.util.List;
import com.college.grievance.dto.*; import com.college.grievance.service.GrievanceService;
import jakarta.validation.Valid; import org.springframework.security.core.Authentication; import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/admin")
public class AdminController {
 private final GrievanceService service; public AdminController(GrievanceService s){service=s;}
 @GetMapping("/grievances") public List<GrievanceResponse> all(Authentication auth){return service.all();}
 @PutMapping("/grievances/{id}/status") public GrievanceResponse update(@PathVariable Long id,@Valid @RequestBody UpdateStatusRequest r,Authentication auth){return service.update(id,r);}
}
