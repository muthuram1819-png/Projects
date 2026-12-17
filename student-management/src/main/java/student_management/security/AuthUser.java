package student_management.security;

public record AuthUser(String username, String role) {

    public boolean isAdmin() {
        return "ADMIN".equals(role);
    }
}
