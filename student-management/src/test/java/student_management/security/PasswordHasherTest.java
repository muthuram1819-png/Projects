package student_management.security;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class PasswordHasherTest {

    private final PasswordHasher hasher = new PasswordHasher();

    @Test
    void hashedPasswordMatchesOnlyTheOriginal() {
        String hash = hasher.hash("correct horse");

        assertTrue(hasher.isHashed(hash));
        assertTrue(hasher.matches("correct horse", hash));
        assertFalse(hasher.matches("wrong", hash));
    }

    @Test
    void sameInputGivesDifferentHashesBecauseOfSalt() {
        assertNotEquals(hasher.hash("secret123"), hasher.hash("secret123"));
    }

    @Test
    void legacyPlainTextStillMatchesButIsNotHashed() {
        assertFalse(hasher.isHashed("admin123"));
        assertTrue(hasher.matches("admin123", "admin123"));
        assertFalse(hasher.matches("other", "admin123"));
    }

    @Test
    void corruptedHashNeverMatches() {
        assertFalse(hasher.matches("x", "pbkdf2$notanumber$abc$def"));
        assertFalse(hasher.matches("x", "pbkdf2$1$abc"));
    }
}
