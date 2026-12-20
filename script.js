"use strict";

// Load saved records safely
function loadArray(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error("Could not load " + key, error);
        return [];
    }
}

let students = loadArray("students");
let teachers = loadArray("teachers");
let courses = loadArray("courses");
let attendance = loadArray("attendance");
let results = loadArray("results");

// Save all records automatically
function saveData() {
    try {
        localStorage.setItem("students", JSON.stringify(students));
        localStorage.setItem("teachers", JSON.stringify(teachers));
        localStorage.setItem("courses", JSON.stringify(courses));
        localStorage.setItem("attendance", JSON.stringify(attendance));
        localStorage.setItem("results", JSON.stringify(results));
    } catch (error) {
        alert("Unable to save data. Browser storage may be full or unavailable.");
        console.error(error);
    }
}

// Safely display user-entered text
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}

// Navigation
function showPage(pageName, button) {
    document.querySelectorAll(".page").forEach(function (page) {
        page.hidden = true;
    });

    const selectedPage = document.getElementById(pageName);

    if (selectedPage) {
        selectedPage.hidden = false;
    }

    document.querySelectorAll(".nav-btn").forEach(function (btn) {
        btn.classList.remove("active");
    });

    if (button) {
        button.classList.add("active");
    }

    if (pageName === "reports") {
        updateReports();
    }
}

// Dashboard counters
function updateDashboard() {
    document.getElementById("studentCount").textContent = students.length;
    document.getElementById("teacherCount").textContent = teachers.length;
    document.getElementById("courseCount").textContent = courses.length;
    document.getElementById("attendanceCount").textContent = attendance.length;
}

// STUDENTS
function addStudent(event) {
    event.preventDefault();

    const name = document.getElementById("studentName").value.trim();
    const usn = document.getElementById("studentUSN").value.trim();

    if (!name || !usn) {
        alert("Enter student name and USN.");
        return;
    }

    if (students.some(s => s.usn.toLowerCase() === usn.toLowerCase())) {
        alert("This USN is already registered.");
        return;
    }

    students.push({ name, usn });

    saveData();
    displayStudents();
    event.target.reset();

    alert("Student record saved successfully.");
}

function displayStudents() {
    document.getElementById("studentList").innerHTML =
        students.map(function (s, i) {
            return `<tr>
                <td>${escapeHTML(s.name)}</td>
                <td>${escapeHTML(s.usn)}</td>
                <td><button onclick="deleteRecord('students', ${i})">Delete</button></td>
            </tr>`;
        }).join("");

    updateDashboard();
}

// TEACHERS
function addTeacher(event) {
    event.preventDefault();

    const name = document.getElementById("teacherName").value.trim();
    const subject = document.getElementById("teacherSubject").value.trim();

    if (!name || !subject) {
        alert("Enter teacher name and subject.");
        return;
    }

    teachers.push({ name, subject });

    saveData();
    displayTeachers();
    event.target.reset();

    alert("Teacher record saved successfully.");
}

function displayTeachers() {
    document.getElementById("teacherList").innerHTML =
        teachers.map(function (t, i) {
            return `<tr>
                <td>${escapeHTML(t.name)}</td>
                <td>${escapeHTML(t.subject)}</td>
                <td><button onclick="deleteRecord('teachers', ${i})">Delete</button></td>
            </tr>`;
        }).join("");

    updateDashboard();
}

// COURSES
function addCourse(event) {
    event.preventDefault();

    const name = document.getElementById("courseName").value.trim();
    const code = document.getElementById("courseCode").value.trim();

    if (!name || !code) {
        alert("Enter course name and course code.");
        return;
    }

    if (courses.some(c => c.code.toLowerCase() === code.toLowerCase())) {
        alert("This course code already exists.");
        return;
    }

    courses.push({ name, code });

    saveData();
    displayCourses();
    event.target.reset();

    alert("Course record saved successfully.");
}

function displayCourses() {
    document.getElementById("courseList").innerHTML =
        courses.map(function (c, i) {
            return `<tr>
                <td>${escapeHTML(c.name)}</td>
                <td>${escapeHTML(c.code)}</td>
                <td><button onclick="deleteRecord('courses', ${i})">Delete</button></td>
            </tr>`;
        }).join("");

    updateDashboard();
}

// ATTENDANCE
function addAttendance(event) {
    event.preventDefault();

    const usn = document.getElementById("attendanceUSN").value.trim();
    const status = document.getElementById("attendanceStatus").value;

    const student = students.find(
        s => s.usn.toLowerCase() === usn.toLowerCase()
    );

    if (!student) {
        alert("Register this student before marking attendance.");
        return;
    }

    attendance.push({
        usn: student.usn,
        status: status,
        date: new Date().toLocaleDateString()
    });

    saveData();
    displayAttendance();
    event.target.reset();

    alert("Attendance saved successfully.");
}

function displayAttendance() {
    document.getElementById("attendanceList").innerHTML =
        attendance.map(function (a, i) {
            return `<tr>
                <td>${escapeHTML(a.usn)}</td>
                <td>${escapeHTML(a.status)}</td>
                <td>${escapeHTML(a.date || "-")}</td>
                <td><button onclick="deleteRecord('attendance', ${i})">Delete</button></td>
            </tr>`;
        }).join("");

    updateDashboard();
}

// RESULTS
function getGrade(marks) {
    if (marks >= 90) return "A+";
    if (marks >= 80) return "A";
    if (marks >= 70) return "B";
    if (marks >= 60) return "C";
    if (marks >= 40) return "D";
    return "F";
}

function addResult(event) {
    event.preventDefault();

    const usn = document.getElementById("resultUSN").value.trim();
    const marksText = document.getElementById("resultMarks").value;
    const marks = Number(marksText);

    const student = students.find(
        s => s.usn.toLowerCase() === usn.toLowerCase()
    );

    if (!student) {
        alert("Register this student before adding results.");
        return;
    }

    if (marksText === "" || !Number.isFinite(marks) ||
        marks < 0 || marks > 100) {
        alert("Enter marks between 0 and 100.");
        return;
    }

    results.push({
        usn: student.usn,
        marks: marks,
        grade: getGrade(marks)
    });

    saveData();
    displayResults();
    event.target.reset();

    alert("Result saved successfully.");
}

function displayResults() {
    document.getElementById("resultList").innerHTML =
        results.map(function (r, i) {
            return `<tr>
                <td>${escapeHTML(r.usn)}</td>
                <td>${r.marks}</td>
                <td>${escapeHTML(r.grade)}</td>
                <td><button onclick="deleteRecord('results', ${i})">Delete</button></td>
            </tr>`;
        }).join("");
}

// DELETE RECORDS
function deleteRecord(type, index) {
    const collections = {
        students: students,
        teachers: teachers,
        courses: courses,
        attendance: attendance,
        results: results
    };

    if (!collections[type] || !collections[type][index]) {
        return;
    }

    if (!confirm("Are you sure you want to delete this record?")) {
        return;
    }

    collections[type].splice(index, 1);

    saveData();
    loadSavedData();
}

// REPORTS
function updateReports() {
    const report = document.getElementById("reportSummary");

    report.innerHTML = `
        <p><b>Total Students:</b> ${students.length}</p>
        <p><b>Total Teachers:</b> ${teachers.length}</p>
        <p><b>Total Courses:</b> ${courses.length}</p>
        <p><b>Attendance Records:</b> ${attendance.length}</p>
        <p><b>Result Records:</b> ${results.length}</p>
        <p><b>Present Records:</b> ${attendance.filter(a => a.status === "Present").length}</p>
        <p><b>Absent Records:</b> ${attendance.filter(a => a.status === "Absent").length}</p>
    `;
}

function printReport() {
    updateReports();
    showPage("reports");
    window.print();
}

// Load all saved information when opening the application
function loadSavedData() {
    displayStudents();
    displayTeachers();
    displayCourses();
    displayAttendance();
    displayResults();
    updateDashboard();
}

// Connect forms to their functions
document.getElementById("studentForm").addEventListener("submit", addStudent);
document.getElementById("teacherForm").addEventListener("submit", addTeacher);
document.getElementById("courseForm").addEventListener("submit", addCourse);
document.getElementById("attendanceForm").addEventListener("submit", addAttendance);
document.getElementById("resultForm").addEventListener("submit", addResult);

// Start application
loadSavedData();
showPage("dashboard");