package student_management.repository;

import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import student_management.entity.Student;

import java.util.List;

public interface StudentRepository extends JpaRepository<Student, Integer> {

    boolean existsByRollNo(String rollNo);

    boolean existsByRollNoAndIdNot(String rollNo, int id);

    List<Student> findTop3ByOrderByMarksDesc();

    /**
     * Case-insensitive partial match on name, roll number and email.
     * Department is an exact (case-insensitive) match; pass "" to ignore a filter.
     */
    @Query("""
            select s from Student s
            where lower(s.name) like lower(concat('%', :name, '%'))
              and lower(s.rollNo) like lower(concat('%', :rollNo, '%'))
              and lower(s.email) like lower(concat('%', :email, '%'))
              and (:department = '' or lower(s.department) = lower(:department))
            """)
    List<Student> search(@Param("name") String name,
                         @Param("rollNo") String rollNo,
                         @Param("email") String email,
                         @Param("department") String department,
                         Sort sort);
}
