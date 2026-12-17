// Same origin as the Spring Boot app, so this works locally and when deployed.
const API_URL = "/students";
const AUTH_URL = "/users";

const TOKEN_KEY = "authToken";
const USER_KEY = "loggedInUser";

let editId = null;

const loginPage = document.getElementById("loginPage");
const studentPage = document.getElementById("studentPage");
const form = document.getElementById("studentForm");
const submitButton = document.getElementById("submitButton");

/* ---------- helpers ---------- */

const byId = id => document.getElementById(id);

// Escape anything coming from the database before putting it into HTML
function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
}

function currentUser() {
    try {
        return JSON.parse(localStorage.getItem(USER_KEY)) || null;
    } catch {
        return null;
    }
}

// fetch() that adds the login token and logs out when the session is no longer valid
async function apiFetch(url, options = {}) {
    const headers = { ...(options.headers || {}) };
    const token = localStorage.getItem(TOKEN_KEY);

    if (token) {
        headers.Authorization = "Bearer " + token;
    }
    if (options.body && !headers["Content-Type"]) {
        headers["Content-Type"] = "application/json";
    }

    const response = await fetch(url, { ...options, headers });

    if (response.status === 401 && token) {
        logout("Session expired. Please log in again.");
    }
    return response;
}

async function readError(response) {
    try {
        const data = await response.json();
        return data.message || "Request failed";
    } catch {
        return "Request failed (" + response.status + ")";
    }
}

/* ---------- login / logout ---------- */

async function login() {
    const username = byId("username").value.trim();
    const password = byId("password").value;
    const message = byId("loginMessage");

    message.textContent = "";

    if (!username || !password) {
        message.textContent = "Enter your username and password";
        return;
    }

    try {
        const response = await fetch(AUTH_URL + "/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password })
        });

        if (!response.ok) {
            message.textContent = response.status === 401
                ? "Invalid username or password"
                : await readError(response);
            return;
        }

        const data = await response.json();

        localStorage.setItem(TOKEN_KEY, data.token);
        localStorage.setItem(USER_KEY, JSON.stringify({
            username: data.username,
            role: data.role
        }));

        showApp();

    } catch (error) {
        console.error(error);
        message.textContent = "Backend connection failed";
    }
}

function showApp() {
    const user = currentUser();

    loginPage.style.display = "none";
    studentPage.style.display = "block";
    byId("currentUser").textContent = user ? `Signed in as ${user.username} (${user.role})` : "";

    loadStudents();
}

function logout(message) {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);

    studentPage.style.display = "none";
    loginPage.style.display = "flex";

    byId("username").value = "";
    byId("password").value = "";
    byId("loginMessage").textContent = typeof message === "string" ? message : "";

    closePasswordModal();
    closeStudentModal();
}

/* ---------- change password ---------- */

function openPasswordModal() {
    byId("passwordForm").reset();
    byId("passwordMessage").textContent = "";
    byId("passwordModal").style.display = "flex";
}

function closePasswordModal() {
    byId("passwordModal").style.display = "none";
}

byId("passwordForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const currentPassword = byId("currentPassword").value;
    const newPassword = byId("newPassword").value;
    const confirmPassword = byId("confirmPassword").value;
    const message = byId("passwordMessage");

    if (newPassword.length < 8) {
        message.textContent = "New password must be at least 8 characters";
        return;
    }
    if (newPassword !== confirmPassword) {
        message.textContent = "New passwords do not match";
        return;
    }

    try {
        const response = await apiFetch(AUTH_URL + "/change-password", {
            method: "POST",
            body: JSON.stringify({ currentPassword, newPassword })
        });

        if (response.ok) {
            closePasswordModal();
            alert("Password changed successfully!");
        } else {
            message.textContent = await readError(response);
        }
    } catch (error) {
        console.error(error);
        message.textContent = "Backend connection failed";
    }
});

/* ---------- add / update student ---------- */

form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const marks = Number(byId("marks").value);
    if (!Number.isInteger(marks) || marks < 0 || marks > 100) {
        alert("Marks must be a whole number between 0 and 100");
        return;
    }

    const name = byId("name").value.trim();
    if (!/^[A-Za-z ]+$/.test(name)) {
        alert("Student name should contain only letters");
        return;
    }

    const rollNo = byId("rollNo").value.trim();
    if (!/^[0-9]+$/.test(rollNo)) {
        alert("Roll number should contain only numbers");
        return;
    }

    const email = byId("email").value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        alert("Please enter a valid email address");
        return;
    }

    const student = {
        name,
        rollNo,
        department: byId("department").value,
        email,
        marks
    };

    const isEdit = editId !== null;

    try {
        // The server rejects duplicate roll numbers (409), so no extra lookup is needed
        const response = await apiFetch(isEdit ? `${API_URL}/${editId}` : API_URL, {
            method: isEdit ? "PUT" : "POST",
            body: JSON.stringify(student)
        });

        if (response.ok) {
            alert(isEdit ? "Student updated successfully!" : "Student added successfully!");

            form.reset();
            editId = null;
            submitButton.textContent = "Add Student";

            loadStudents();
        } else {
            alert("Operation failed: " + await readError(response));
        }

    } catch (error) {
        alert("Backend connection failed");
        console.error(error);
    }
});

/* ---------- dashboard + list ---------- */

async function loadStudents() {
    await Promise.all([loadStats(), refreshList()]);
}

async function loadStats() {
    try {
        const response = await apiFetch(API_URL + "/stats");

        if (!response.ok) {
            throw new Error("Failed to load statistics");
        }

        const stats = await response.json();

        byId("totalStudents").textContent = stats.total;
        byId("departmentCount").textContent = stats.departments;
        byId("averageMarks").textContent = Number(stats.average).toFixed(2);
        byId("highestMarks").textContent = stats.highest;
        byId("lowestMarks").textContent = stats.lowest;

        displayTopStudents(stats.topStudents || []);

    } catch (error) {
        console.error("Error:", error);
    }
}

function displayTopStudents(students) {
    ["topStudent1", "topStudent2", "topStudent3"].forEach((id, index) => {
        const element = byId(id);
        const student = students[index];

        if (!student) {
            element.textContent = "No data";
            return;
        }

        element.innerHTML = `
            <strong>${index + 1}. ${esc(student.name)}</strong>
            <br>
            Roll No: ${esc(student.rollNo)}
            <br>
            Department: ${esc(student.department)}
            <br>
            Marks: ${esc(student.marks)}
        `;
    });
}

// Search boxes and sort dropdown are combined into a single server query
function buildQuery() {
    const params = new URLSearchParams();

    const fields = {
        name: "searchName",
        rollNo: "searchRollNo",
        email: "searchEmail",
        department: "searchDepartment",
        sort: "sortStudents"
    };

    for (const [param, id] of Object.entries(fields)) {
        const value = byId(id).value.trim();
        if (value) {
            params.set(param, value);
        }
    }
    return params.toString();
}

async function fetchStudents() {
    const query = buildQuery();
    const response = await apiFetch(query ? `${API_URL}?${query}` : API_URL);

    if (!response.ok) {
        throw new Error(await readError(response));
    }
    return response.json();
}

async function refreshList() {
    try {
        displayStudents(await fetchStudents());
    } catch (error) {
        console.error("List error:", error);
    }
}

function displayStudents(students) {
    const studentList = byId("studentList");
    const user = currentUser();
    const canDelete = user && user.role === "ADMIN";

    studentList.innerHTML = "";

    if (students.length === 0) {
        studentList.innerHTML = `
            <tr>
                <td colspan="6" style="text-align:center;">No students found</td>
            </tr>
        `;
        return;
    }

    students.forEach(student => {
        const id = Number(student.id);
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${esc(student.name)}</td>
            <td>${esc(student.rollNo)}</td>
            <td>${esc(student.department)}</td>
            <td>${esc(student.email)}</td>
            <td>${esc(student.marks)}</td>
            <td>
                <button onclick="viewStudent(${id})">View</button>
                <button onclick="editStudent(${id})">Edit</button>
                ${canDelete ? `<button onclick="deleteStudent(${id})">Delete</button>` : ""}
            </td>
        `;

        studentList.appendChild(row);
    });
}

/* ---------- row actions ---------- */

async function editStudent(id) {
    try {
        const response = await apiFetch(`${API_URL}/${id}`);

        if (!response.ok) {
            alert(await readError(response));
            return;
        }

        const student = await response.json();

        editId = id;
        submitButton.textContent = "Update Student";

        byId("name").value = student.name;
        byId("rollNo").value = student.rollNo;
        byId("department").value = student.department;
        byId("email").value = student.email;
        byId("marks").value = student.marks;

        form.scrollIntoView({ behavior: "smooth" });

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
        const response = await apiFetch(`${API_URL}/${id}`, { method: "DELETE" });

        if (response.ok) {
            if (editId === id) {
                form.reset();
                editId = null;
                submitButton.textContent = "Add Student";
            }
            alert("Student deleted successfully!");
            loadStudents();
        } else {
            alert("Failed to delete student: " + await readError(response));
        }

    } catch (error) {
        alert("Backend connection failed");
        console.error(error);
    }
}

async function viewStudent(id) {
    try {
        const response = await apiFetch(`${API_URL}/${id}`);

        if (!response.ok) {
            alert(await readError(response));
            return;
        }

        const student = await response.json();

        byId("detailName").textContent = student.name;
        byId("detailRollNo").textContent = student.rollNo;
        byId("detailDepartment").textContent = student.department;
        byId("detailEmail").textContent = student.email;
        byId("detailMarks").textContent = student.marks;

        byId("studentModal").style.display = "flex";

    } catch (error) {
        console.error(error);
        alert("Unable to load student details");
    }
}

function closeStudentModal() {
    byId("studentModal").style.display = "none";
}

/* ---------- search, sort, export ---------- */

function filterStudents() {
    refreshList();
}

function sortStudents() {
    refreshList();
}

function showAllStudents() {
    ["searchName", "searchRollNo", "searchEmail", "searchDepartment", "sortStudents"]
        .forEach(id => { byId(id).value = ""; });

    refreshList();
}

// Wrap a value for CSV; neutralise leading =, +, -, @ so spreadsheets don't run it as a formula
function csvCell(value) {
    let text = String(value ?? "");
    if (/^[=+\-@\t\r]/.test(text)) {
        text = "'" + text;
    }
    return `"${text.replace(/"/g, '""')}"`;
}

// Exports exactly what the current search and sort show
async function exportStudents() {
    try {
        const students = await fetchStudents();

        if (students.length === 0) {
            alert("No student data available");
            return;
        }

        const lines = ["Name,Roll No,Department,Email,Marks"];
        students.forEach(s => {
            lines.push([s.name, s.rollNo, s.department, s.email, s.marks].map(csvCell).join(","));
        });

        const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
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

/* ---------- dark mode + startup ---------- */

function toggleDarkMode() {
    document.body.classList.toggle("dark-mode");

    const button = byId("themeButton");
    const dark = document.body.classList.contains("dark-mode");

    button.textContent = dark ? "☀️ Light Mode" : "🌙 Dark Mode";
    localStorage.setItem("darkMode", dark ? "enabled" : "disabled");
}

window.addEventListener("DOMContentLoaded", function () {

    if (localStorage.getItem("darkMode") === "enabled") {
        document.body.classList.add("dark-mode");
        byId("themeButton").textContent = "☀️ Light Mode";
    }

    // Press Enter to log in
    ["username", "password"].forEach(id => {
        byId(id).addEventListener("keydown", e => {
            if (e.key === "Enter") {
                login();
            }
        });
    });

    // Close modals with Escape
    document.addEventListener("keydown", e => {
        if (e.key === "Escape") {
            closeStudentModal();
            closePasswordModal();
        }
    });

    // Already logged in? Go straight to the dashboard (an expired token logs out automatically)
    if (localStorage.getItem(TOKEN_KEY)) {
        showApp();
    }
});
