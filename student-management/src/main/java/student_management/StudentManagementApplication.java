package student_management;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import student_management.entity.User;
import student_management.repository.UserRepository;
import student_management.security.PasswordHasher;

@SpringBootApplication
public class StudentManagementApplication {

    private static final Logger log = LoggerFactory.getLogger(StudentManagementApplication.class);

    public static void main(String[] args) {
        SpringApplication.run(StudentManagementApplication.class, args);
    }

    /**
     * Creates the first admin account if it does not exist yet.
     * Set ADMIN_USERNAME / ADMIN_PASSWORD in production.
     */
    @Bean
    CommandLineRunner createAdmin(UserRepository repository,
                                  PasswordHasher passwordHasher,
                                  @Value("${app.admin.username:admin}") String username,
                                  @Value("${app.admin.password:admin123}") String password) {
        return args -> {

            if (repository.findByUsername(username).isEmpty()) {

                repository.save(new User(username, passwordHasher.hash(password), "ADMIN"));

                if ("admin123".equals(password)) {
                    log.warn("Default admin password in use. Set ADMIN_PASSWORD, "
                            + "or change it from the app after logging in.");
                }
            }
        };
    }
}
