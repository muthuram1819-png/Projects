package student_management;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import student_management.entity.User;
import student_management.repository.UserRepository;

@SpringBootApplication
public class StudentManagementApplication {

    public static void main(String[] args) {
        SpringApplication.run(StudentManagementApplication.class, args);
    }

    @Bean
    CommandLineRunner createAdmin(UserRepository repository) {
        return args -> {

            if (repository.findByUsername("admin").isEmpty()) {

                User admin = new User(
                    "admin",
                    "admin123",
                    "ADMIN"
                );

                repository.save(admin);
            }
        };
    }
}