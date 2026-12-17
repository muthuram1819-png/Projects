package com.college.grievance.controller;
import java.util.List;
import com.college.grievance.dto.*; import com.college.grievance.service.GrievanceService;
import jakarta.validation.Valid; import org.springframework.security.core.Authentication; import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/grievances")
public class GrievanceController {
 private final GrievanceService service; public GrievanceController(GrievanceService s){service=s;}
 @PostMapping public GrievanceResponse submit(@Valid @RequestBody GrievanceRequest r,Authentication auth){return service.submit(r,auth.getName());}
 @GetMapping("/my") public List<GrievanceResponse> mine(Authentication auth){return service.mine(auth.getName());}
}
