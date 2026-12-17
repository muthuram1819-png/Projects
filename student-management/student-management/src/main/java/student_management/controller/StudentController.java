package student_management.controller;

import jakarta.validation.Valid;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import student_management.dto.StudentStats;
import student_management.entity.Student;
import student_management.exception.ApiException;
import student_management.repository.StudentRepository;

import java.util.Comparator;
import java.util.IntSummaryStatistics;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/students")
public class StudentController {

    private final StudentRepository repository;

    public StudentController(StudentRepository repository) {
        this.repository = repository;
    }

    /**
     * GET /students?name=&rollNo=&email=&department=&sort=marksHigh|marksLow|nameAZ|nameZA
     * Every parameter is optional.
     */
    @GetMapping
    public List<Student> getStudents(@RequestParam(defaultValue = "") String name,
                                     @RequestParam(defaultValue = "") String rollNo,
                                     @RequestParam(defaultValue = "") String email,
                                     @RequestParam(defaultValue = "") String department,
                                     @RequestParam(defaultValue = "") String sort) {

        return repository.search(name.trim(), rollNo.trim(), email.trim(),
                department.trim(), toSort(sort));
    }

    /** Dashboard numbers: totals, average/highest/lowest marks and the top 3 students. */
    @GetMapping("/stats")
    public StudentStats getStats() {
        List<Student> students = repository.findAll();

        if (students.isEmpty()) {
            return new StudentStats(0, 0, 0, 0, 0, List.of());
        }

        IntSummaryStatistics marks = students.stream()
                .mapToInt(Student::getMarks)
                .summaryStatistics();

        long departments = students.stream()
                .map(s -> s.getDepartment().trim().toLowerCase(Locale.ROOT))
                .distinct()
                .count();

        List<Student> top = students.stream()
                .sorted(Comparator.comparingInt(Student::getMarks).reversed())
                .limit(3)
                .collect(Collectors.toList());

        return new StudentStats(marks.getCount(), departments, marks.getAverage(),
                marks.getMax(), marks.getMin(), top);
    }

    @GetMapping("/{id}")
    public Student getStudentById(@PathVariable int id) {
        return findOrThrow(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Student addStudent(@Valid @RequestBody Student student) {
        normalize(student);

        if (repository.existsByRollNo(student.getRollNo())) {
            throw ApiException.conflict("Roll number already exists");
        }

        student.setId(0); // never let a client overwrite an existing row through POST
        return repository.save(student);
    }

    @PutMapping("/{id}")
    public Student updateStudent(@PathVariable int id,
                                 @Valid @RequestBody Student student) {
        normalize(student);

        Student existing = findOrThrow(id);

        if (repository.existsByRollNoAndIdNot(student.getRollNo(), id)) {
            throw ApiException.conflict("Roll number already exists");
        }

        existing.setName(student.getName());
        existing.setRollNo(student.getRollNo());
        existing.setDepartment(student.getDepartment());
        existing.setEmail(student.getEmail());
        existing.setMarks(student.getMarks());

        return repository.save(existing);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteStudent(@PathVariable int id) {
        if (!repository.existsById(id)) {
            throw ApiException.notFound("Student not found");
        }
        repository.deleteById(id);
    }

    private Student findOrThrow(int id) {
        return repository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Student not found"));
    }

    private void normalize(Student student) {
        student.setName(student.getName().trim());
        student.setRollNo(student.getRollNo().trim());
        student.setDepartment(student.getDepartment().trim());
        student.setEmail(student.getEmail().trim());
    }

    private Sort toSort(String key) {
        return switch (key) {
            case "marksHigh" -> Sort.by(Sort.Direction.DESC, "marks");
            case "marksLow" -> Sort.by(Sort.Direction.ASC, "marks");
            case "nameAZ" -> Sort.by(Sort.Direction.ASC, "name");
            case "nameZA" -> Sort.by(Sort.Direction.DESC, "name");
            default -> Sort.by(Sort.Direction.ASC, "id");
        };
    }
}
