package student_management.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import student_management.dto.ChangePasswordRequest;
import student_management.dto.LoginRequest;
import student_management.dto.LoginResponse;
import student_management.entity.User;
import student_management.exception.ApiException;
import student_management.repository.UserRepository;
import student_management.security.AuthInterceptor;
import student_management.security.AuthUser;
import student_management.security.PasswordHasher;
import student_management.security.TokenService;

@RestController
@RequestMapping("/users")
public class UserController {

    private static final String INVALID_LOGIN = "Invalid username or password";

    private final UserRepository repository;
    private final PasswordHasher passwordHasher;
    private final TokenService tokenService;

    public UserController(UserRepository repository,
                          PasswordHasher passwordHasher,
                          TokenService tokenService) {
        this.repository = repository;
        this.passwordHasher = passwordHasher;
        this.tokenService = tokenService;
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {

        User user = repository.findByUsername(request.username().trim())
                .orElseThrow(() -> ApiException.unauthorized(INVALID_LOGIN));

        if (!passwordHasher.matches(request.password(), user.getPassword())) {
            throw ApiException.unauthorized(INVALID_LOGIN);
        }

        // Upgrade passwords saved as plain text by older versions of the app
        if (!passwordHasher.isHashed(user.getPassword())) {
            user.setPassword(passwordHasher.hash(request.password()));
            repository.save(user);
        }

        String token = tokenService.create(user.getUsername(), user.getRole());
        return new LoginResponse(token, user.getUsername(), user.getRole());
    }

    @PostMapping("/change-password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(@Valid @RequestBody ChangePasswordRequest request,
                               @RequestAttribute(AuthInterceptor.AUTH_USER_ATTRIBUTE) AuthUser authUser) {

        User user = repository.findByUsername(authUser.username())
                .orElseThrow(() -> ApiException.unauthorized("Account no longer exists"));

        if (!passwordHasher.matches(request.currentPassword(), user.getPassword())) {
            throw ApiException.badRequest("Current password is incorrect");
        }

        user.setPassword(passwordHasher.hash(request.newPassword()));
        repository.save(user);
    }
}
