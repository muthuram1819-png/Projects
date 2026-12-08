const API_URL = "https://student-management-production-7352.up.railway.app/students";

let editId = null;

const loginPage = document.getElementById("loginPage");
const studentPage = document.getElementById("studentPage");

function login() {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    if (username === "admin" && password === "admin123") {
        loginPage.style.display = "none";
        studentPage.style.display = "block";
        loadStudents();
    } else {
        document.getElementById("loginMessage").textContent =
            "Invalid username or password";
    }
}

function logout() {
    studentPage.style.display = "none";
    loginPage.style.display = "flex";

    document.getElementById("username").value = "";
    document.getElementById("password").value = "";
}

const form = document.getElementById("studentForm");
const submitButton = document.getElementById("submitButton");

form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const marks = Number(document.getElementById("marks").value);

    if (marks < 0 || marks > 100) {
        alert("Marks must be between 0 and 100");
        return;
    }

    const name = document.getElementById("name").value.trim();

    if (!/^[A-Za-z ]+$/.test(name)) {
        alert("Student name should contain only letters");
        return;
    }

    const rollNo = document.getElementById("rollNo").value.trim();

    if (!/^[0-9]+$/.test(rollNo)) {
        alert("Roll number should contain only numbers");
        return;
    }

    const department = document.getElementById("department").value;
    const email = document.getElementById("email").value.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        alert("Please enter a valid email address");
        return;
    }

    try {
        const studentsResponse = await fetch(API_URL);

        if (!studentsResponse.ok) {
            throw new Error("Failed to fetch students");
        }

        const students = await studentsResponse.json();

        const duplicate = students.some(student =>
            String(student.rollNo) === rollNo &&
            student.id !== editId
        );

        if (duplicate) {
            alert("Roll number already exists");
            return;
        }

        const student = {
            name: name,
            rollNo: rollNo,
            department: department,
            email: email,
            marks: marks
        };

        let response;

        if (editId !== null) {
            response = await fetch(`${API_URL}/${editId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(student)
            });
        } else {
            response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(student)
            });
        }

        if (response.ok) {
            alert(
                editId !== null
                    ? "Student updated successfully!"
                    : "Student added successfully!"
            );

            form.reset();
            editId = null;
            submitButton.textContent = "Add Student";

            loadStudents();
        } else {
            const errorText = await response.text();
            alert("Operation failed: " + errorText);
        }

    } catch (error) {
        alert("Backend connection failed");
        console.error(error);
    }
});

async function loadStudents() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to load students");
        }

        const students = await response.json();

        document.getElementById("totalStudents").textContent =
            students.length;

        const departments = new Set(
            students.map(student =>
                student.department.trim().toLowerCase()
            )
        );

        document.getElementById("departmentCount").textContent =
            departments.size;

        updateMarksDashboard(students);

        displayStudents(students);

    } catch (error) {
        console.error("Error:", error);
    }
}

function updateMarksDashboard(students) {

    const averageElement = document.getElementById("averageMarks");
    const highestElement = document.getElementById("highestMarks");
    const lowestElement = document.getElementById("lowestMarks");

    if (students.length === 0) {
        averageElement.textContent = "0";
        highestElement.textContent = "0";
        lowestElement.textContent = "0";

        document.getElementById("topStudent1").textContent = "No data";
        document.getElementById("topStudent2").textContent = "No data";
        document.getElementById("topStudent3").textContent = "No data";

        return;
    }

    const marks = students.map(student => Number(student.marks));

    const totalMarks = marks.reduce(
        (sum, mark) => sum + mark,
        0
    );

    const averageMarks = totalMarks / students.length;

    const highestMarks = Math.max(...marks);
    const lowestMarks = Math.min(...marks);

    averageElement.textContent = averageMarks.toFixed(2);
    highestElement.textContent = highestMarks;
    lowestElement.textContent = lowestMarks;

    const topStudents = [...students]
        .sort((a, b) => Number(b.marks) - Number(a.marks))
        .slice(0, 3);

    displayTopStudents(topStudents);
}

function displayTopStudents(students) {

    const topStudent1 = document.getElementById("topStudent1");
    const topStudent2 = document.getElementById("topStudent2");
    const topStudent3 = document.getElementById("topStudent3");

    const elements = [
        topStudent1,
        topStudent2,
        topStudent3
    ];

    elements.forEach(element => {
        element.textContent = "No data";
    });

    students.forEach((student, index) => {

        elements[index].innerHTML = `
            <strong>${index + 1}. ${student.name}</strong>
            <br>
            Roll No: ${student.rollNo}
            <br>
            Department: ${student.department}
            <br>
            Marks: ${student.marks}
        `;
    });
}

function displayStudents(students) {

    const studentList =
        document.getElementById("studentList");

    studentList.innerHTML = "";

    if (students.length === 0) {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td colspan="6" style="text-align:center;">
                No students found
            </td>
        `;

        studentList.appendChild(row);

        return;
    }

    students.forEach(student => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${student.name}</td>
            <td>${student.rollNo}</td>
            <td>${student.department}</td>
            <td>${student.email}</td>
            <td>${student.marks}</td>
            <td>
    <button onclick="viewStudent(${student.id})">
        View
    </button>

    <button onclick="editStudent(${student.id})">
        Edit
    </button>

    <button onclick="deleteStudent(${student.id})">
        Delete
    </button>
</td>
        `;

        studentList.appendChild(row);
    });
}

async function editStudent(id) {

    editId = id;
    submitButton.textContent = "Update Student";

    try {

        const response =
            await fetch(`${API_URL}/${id}`);

        if (!response.ok) {
            alert("Student not found");
            return;
        }

        const student = await response.json();

        document.getElementById("name").value = student.name;
        document.getElementById("rollNo").value = student.rollNo;
        document.getElementById("department").value = student.department;
        document.getElementById("email").value = student.email;
        document.getElementById("marks").value = student.marks;

        document.getElementById("studentForm")
            .scrollIntoView({
                behavior: "smooth"
            });

    } catch (error) {
        alert("Backend connection failed");
        console.error(error);
    }
}

async function deleteStudent(id) {

    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }

    try {

        const response =
            await fetch(`${API_URL}/${id}`, {
                method: "DELETE"
            });

        if (response.ok) {
            alert("Student deleted successfully!");
            loadStudents();
        } else {
            alert("Failed to delete student");
        }

    } catch (error) {
        alert("Backend connection failed");
        console.error(error);
    }
}

async function filterStudents() {

    const nameValue =
        document.getElementById("searchName")
            .value
            .trim()
            .toLowerCase();

    const rollNoValue =
        document.getElementById("searchRollNo")
            .value
            .trim()
            .toLowerCase();

    const emailValue =
        document.getElementById("searchEmail")
            .value
            .trim()
            .toLowerCase();

    const departmentValue =
        document.getElementById("searchDepartment")
            .value
            .trim()
            .toLowerCase();

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch students");
        }

        const students = await response.json();

        const filteredStudents = students.filter(student => {

            const studentName =
                student.name.toLowerCase();

            const studentRollNo =
                String(student.rollNo).toLowerCase();

            const studentEmail =
                student.email.toLowerCase();

            const studentDepartment =
                student.department.toLowerCase();

            const nameMatch =
                nameValue === "" ||
                studentName.includes(nameValue);

            const rollNoMatch =
                rollNoValue === "" ||
                studentRollNo.includes(rollNoValue);

            const emailMatch =
                emailValue === "" ||
                studentEmail.includes(emailValue);

            const departmentMatch =
                departmentValue === "" ||
                studentDepartment === departmentValue;

            return (
                nameMatch &&
                rollNoMatch &&
                emailMatch &&
                departmentMatch
            );
        });

        displayStudents(filteredStudents);

    } catch (error) {
        console.error("Filter error:", error);
    }
}

function showAllStudents() {

    document.getElementById("searchName").value = "";
    document.getElementById("searchRollNo").value = "";
    document.getElementById("searchEmail").value = "";
    document.getElementById("searchDepartment").value = "";

    loadStudents();
}

async function viewStudent(id) {

    try {

        const response = await fetch(`${API_URL}/${id}`);

        if (!response.ok) {
            alert("Student not found");
            return;
        }

        const student = await response.json();

        document.getElementById("detailName").textContent =
            student.name;

        document.getElementById("detailRollNo").textContent =
            student.rollNo;

        document.getElementById("detailDepartment").textContent =
            student.department;

        document.getElementById("detailEmail").textContent =
            student.email;

        document.getElementById("detailMarks").textContent =
            student.marks;

        document.getElementById("studentModal").style.display =
            "flex";

    } catch (error) {

        console.error(error);
        alert("Unable to load student details");

    }
}

function closeStudentModal() {

    document.getElementById("studentModal").style.display =
        "none";
}
async function exportStudents() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            alert("Unable to fetch student data");
            return;
        }

        const students = await response.json();

        if (students.length === 0) {
            alert("No student data available");
            return;
        }

        let csv = "Name,Roll No,Department,Email,Marks\n";

        students.forEach(student => {

            csv += `"${student.name}","${student.rollNo}","${student.department}","${student.email}","${student.marks}"\n`;

        });

        const blob = new Blob(
            [csv],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = "student_records.csv";

        document.body.appendChild(link);

        link.click();

        document.body.removeChild(link);

        URL.revokeObjectURL(url);

    } catch (error) {

        console.error("Export error:", error);

        alert("Failed to export student data");

    }
}

async function sortStudents() {

    const sortValue =
        document.getElementById("sortStudents").value;

    if (sortValue === "") {
        loadStudents();
        return;
    }

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            alert("Unable to load students");
            return;
        }

        const students = await response.json();

        if (sortValue === "marksHigh") {

            students.sort(
                (a, b) => Number(b.marks) - Number(a.marks)
            );

        } else if (sortValue === "marksLow") {

            students.sort(
                (a, b) => Number(a.marks) - Number(b.marks)
            );

        } else if (sortValue === "nameAZ") {

            students.sort(
                (a, b) =>
                    a.name.localeCompare(b.name)
            );

        } else if (sortValue === "nameZA") {

            students.sort(
                (a, b) =>
                    b.name.localeCompare(a.name)
            );
        }

        displayStudents(students);

    } catch (error) {

        console.error("Sort error:", error);

        alert("Unable to sort students");
    }
}
function toggleDarkMode() {

    document.body.classList.toggle("dark-mode");

    const button = document.getElementById("themeButton");

    if (document.body.classList.contains("dark-mode")) {

        button.textContent = "☀️ Light Mode";

        localStorage.setItem("darkMode", "enabled");

    } else {

        button.textContent = "🌙 Dark Mode";

        localStorage.setItem("darkMode", "disabled");
    }
}
window.addEventListener("DOMContentLoaded", function () {

    const button = document.getElementById("themeButton");

    if (localStorage.getItem("darkMode") === "enabled") {

        document.body.classList.add("dark-mode");

        if (button) {
            button.textContent = "☀️ Light Mode";
        }
    }

});