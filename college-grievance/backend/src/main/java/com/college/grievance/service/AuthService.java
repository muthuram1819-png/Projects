package com.college.grievance.service;
import com.college.grievance.dto.*; import com.college.grievance.entity.User;
import com.college.grievance.repository.UserRepository; import com.college.grievance.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder; import org.springframework.stereotype.Service;
@Service
public class AuthService {
 private final UserRepository users; private final PasswordEncoder encoder; private final JwtService jwt;
 public AuthService(UserRepository u,PasswordEncoder e,JwtService j){users=u;encoder=e;jwt=j;}
 public AuthResponse register(RegisterRequest r){
  if(users.existsByEmail(r.getEmail())) throw new IllegalArgumentException("Email already registered");
  User u=new User();u.setName(r.getName().trim());u.setEmail(r.getEmail().trim().toLowerCase());
  u.setPassword(encoder.encode(r.getPassword()));u.setDepartment(r.getDepartment());u.setRole("STUDENT");
  users.save(u); return response(u,"Registration successful");
 }
 public AuthResponse login(LoginRequest r){
  User u=users.findByEmail(r.getEmail().trim().toLowerCase()).orElseThrow(()->new IllegalArgumentException("Invalid email or password"));
  if(!encoder.matches(r.getPassword(),u.getPassword())) throw new IllegalArgumentException("Invalid email or password");
  return response(u,"Login successful");
 }
 private AuthResponse response(User u,String msg){return new AuthResponse(jwt.generate(u.getEmail(),u.getRole()),u.getId(),u.getName(),u.getEmail(),u.getDepartment(),u.getRole(),msg);}
}
