package student_management.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.Optional;

/**
 * Creates and verifies signed, expiring login tokens (HMAC-SHA256).
 * Token format: base64url(username):ROLE:expiryEpochSeconds.base64url(signature)
 *
 * Set TOKEN_SECRET in production. If it is empty a random secret is generated at
 * startup, which is safe but logs everyone out whenever the app restarts.
 */
@Component
public class TokenService {

    private static final String HMAC = "HmacSHA256";

    private final byte[] secret;
    private final long ttlSeconds;

    public TokenService(@Value("${app.security.token-secret:}") String configuredSecret,
                        @Value("${app.security.token-ttl-minutes:480}") long ttlMinutes) {

        if (configuredSecret == null || configuredSecret.isBlank()) {
            this.secret = new byte[32];
            new SecureRandom().nextBytes(this.secret);
        } else {
            this.secret = configuredSecret.getBytes(StandardCharsets.UTF_8);
        }

        this.ttlSeconds = ttlMinutes * 60;
    }

    public String create(String username, String role) {
        long expiry = Instant.now().getEpochSecond() + ttlSeconds;
        String payload = encode(username.getBytes(StandardCharsets.UTF_8)) + ":" + role + ":" + expiry;
        return payload + "." + encode(sign(payload));
    }

    public Optional<AuthUser> verify(String token) {
        if (token == null) {
            return Optional.empty();
        }

        int dot = token.lastIndexOf('.');
        if (dot < 1) {
            return Optional.empty();
        }

        String payload = token.substring(0, dot);
        String signature = token.substring(dot + 1);

        try {
            byte[] given = Base64.getUrlDecoder().decode(signature);
            if (!MessageDigest.isEqual(given, sign(payload))) {
                return Optional.empty();
            }

            String[] parts = payload.split(":");
            if (parts.length != 3) {
                return Optional.empty();
            }

            long expiry = Long.parseLong(parts[2]);
            if (expiry < Instant.now().getEpochSecond()) {
                return Optional.empty();
            }

            String username = new String(Base64.getUrlDecoder().decode(parts[0]), StandardCharsets.UTF_8);
            return Optional.of(new AuthUser(username, parts[1]));

        } catch (IllegalArgumentException e) {
            return Optional.empty();
        }
    }

    private byte[] sign(String payload) {
        try {
            Mac mac = Mac.getInstance(HMAC);
            mac.init(new SecretKeySpec(secret, HMAC));
            return mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("Token signing is not available", e);
        }
    }

    private static String encode(byte[] bytes) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
