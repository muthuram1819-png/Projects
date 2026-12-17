package student_management.security;

import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

class TokenServiceTest {

    @Test
    void validTokenReturnsTheUser() {
        TokenService service = new TokenService("test-secret", 5);

        Optional<AuthUser> user = service.verify(service.create("admin", "ADMIN"));

        assertTrue(user.isPresent());
        assertEquals("admin", user.get().username());
        assertTrue(user.get().isAdmin());
    }

    @Test
    void usernameWithSpecialCharactersSurvives() {
        TokenService service = new TokenService("test-secret", 5);

        Optional<AuthUser> user = service.verify(service.create("a:b.c|d", "STAFF"));

        assertEquals("a:b.c|d", user.orElseThrow().username());
        assertFalse(user.get().isAdmin());
    }

    @Test
    void tamperedTokenIsRejected() {
        TokenService service = new TokenService("test-secret", 5);
        String token = service.create("staff", "STAFF");

        String forged = token.replace(":STAFF:", ":ADMIN:");

        assertTrue(service.verify(forged).isEmpty());
    }

    @Test
    void tokenSignedWithAnotherSecretIsRejected() {
        String token = new TokenService("secret-one", 5).create("admin", "ADMIN");

        assertTrue(new TokenService("secret-two", 5).verify(token).isEmpty());
    }

    @Test
    void expiredTokenIsRejected() {
        TokenService service = new TokenService("test-secret", -1);

        assertTrue(service.verify(service.create("admin", "ADMIN")).isEmpty());
    }

    @Test
    void garbageIsRejected() {
        TokenService service = new TokenService("test-secret", 5);

        assertTrue(service.verify(null).isEmpty());
        assertTrue(service.verify("").isEmpty());
        assertTrue(service.verify("abc").isEmpty());
        assertTrue(service.verify("a.b").isEmpty());
    }
}
