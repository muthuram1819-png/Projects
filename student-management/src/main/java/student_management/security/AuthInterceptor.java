package student_management.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;
import student_management.exception.ApiException;

/**
 * Requires a valid "Authorization: Bearer <token>" header on protected routes
 * (see WebConfig). Only admins may delete.
 */
@Component
public class AuthInterceptor implements HandlerInterceptor {

    public static final String AUTH_USER_ATTRIBUTE = "authUser";

    private final TokenService tokenService;

    public AuthInterceptor(TokenService tokenService) {
        this.tokenService = tokenService;
    }

    @Override
    public boolean preHandle(HttpServletRequest request,
                             HttpServletResponse response,
                             Object handler) {

        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }

        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            throw ApiException.unauthorized("Authentication required");
        }

        AuthUser user = tokenService.verify(header.substring(7).trim())
                .orElseThrow(() -> ApiException.unauthorized("Session expired. Please log in again."));

        if ("DELETE".equalsIgnoreCase(request.getMethod()) && !user.isAdmin()) {
            throw ApiException.forbidden("Only admins can delete students");
        }

        request.setAttribute(AUTH_USER_ATTRIBUTE, user);
        return true;
    }
}
