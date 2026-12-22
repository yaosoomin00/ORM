import { useEffect, useState } from "react";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "";
const STUDENTS_API = `${API_URL}/api/students`;

function App() {
  const [students, setStudents] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [course, setCourse] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  async function loadStudents() {
    try {
      const response = await fetch(STUDENTS_API);

      if (!response.ok) throw new Error();

      const data = await response.json();
      setStudents(data);
    } catch {
      setMessage("Could not load student records.");
    }
  }

  function resetForm() {
    setName("");
    setEmail("");
    setCourse("");
    setEditingId(null);
  }

  async function saveStudent(event) {
    event.preventDefault();

    const isEditing = editingId !== null;

    try {
      const response = await fetch(
  isEditing
    ? `${STUDENTS_API}?id=${editingId}`
    : STUDENTS_API,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            course: course.trim()
          })
        }
      );

      if (!response.ok) throw new Error();

      setMessage(
        isEditing
          ? "Student updated successfully."
          : "Student added successfully."
      );

      resetForm();
      await loadStudents();
    } catch {
      setMessage("Could not save student.");
    }
  }

  function editStudent(student) {
    setEditingId(student.id);
    setName(student.name);
    setEmail(student.email);
    setCourse(student.course);
    setMessage("");
  }

  async function deleteStudent(id) {
    if (!window.confirm("Delete this student?")) return;

    try {
      const response = await fetch(
      `${STUDENTS_API}?id=${id}`,
      { method: "DELETE" }
     );

      if (!response.ok) throw new Error();

      if (editingId === id) resetForm();

      setMessage("Student deleted successfully.");
      await loadStudents();
    } catch {
      setMessage("Could not delete student.");
    }
  }

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      setMessage("");
    }, 3500);

    return () => clearTimeout(timer);
  }, [message]);

  const filteredStudents = students.filter(student =>
    `${student.name} ${student.email} ${student.course}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalCourses = new Set(
    students
      .map(student => student.course)
      .filter(course => course && course !== "Not specified")
  ).size;

  return (
    <div className="dashboard">

      <header className="navbar">
        <div className="brand">
  <div className="brand-text">
    <strong className="brand-title">
      Student<span>Hub.</span>
    </strong>
    <p className="brand-subtitle">
      Academic Management
    </p>
  </div>
</div>

        <div className="nav-label">
          SSE3308 · Week 11
        </div>
      </header>

      <main className="container">

        <section className="hero">
          <div className="hero-content">
            <span className="eyebrow">
              STUDENT ADMINISTRATION
            </span>

            <h1>Student Management</h1>

            <p>
              Organise, manage and maintain student
              records effortlessly in one place.
            </p>
          </div>

          <div className="hero-decoration">
            <span>StudentHub</span>
            <strong>Learn. Grow. Achieve.</strong>
          </div>
        </section>

        <section className="stats-grid">

          <div className="stat-card">
            <span>Total Students</span>
            <h2>{students.length}</h2>
            <p>Registered student records</p>
          </div>

          <div className="stat-card">
            <span>Total Courses</span>
            <h2>{totalCourses}</h2>
            <p>Available academic courses</p>
          </div>

          <div className="stat-card">
            <span>Search Results</span>
            <h2>{filteredStudents.length}</h2>
            <p>Matching student records</p>
          </div>

        </section>

        <div className="content-grid">

          <section className="panel form-panel">

            <div className="panel-heading">
              <span className="eyebrow">
                STUDENT INFORMATION
              </span>

              <h2>
                {editingId !== null
                  ? "Edit Student"
                  : "Add New Student"}
              </h2>

              <p>
                {editingId !== null
                  ? "Update the selected student details."
                  : "Fill in the details to register a student."}
              </p>
            </div>

            <form onSubmit={saveStudent}>

              <label htmlFor="name">Full Name</label>

              <input
                id="name"
                placeholder="Enter student name"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />

              <label htmlFor="email">Email Address</label>

              <input
                id="email"
                type="email"
                placeholder="student@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />

              <label htmlFor="course">Course</label>

              <input
                id="course"
                placeholder="Enter academic course"
                value={course}
                onChange={e => setCourse(e.target.value)}
                required
              />

              <button
                className="primary-button"
                type="submit"
              >
                {editingId !== null
                  ? "Update Student"
                  : "+ Add Student"}
              </button>

              {editingId !== null && (
                <button
                  className="cancel-button"
                  type="button"
                  onClick={resetForm}
                >
                  Cancel Editing
                </button>
              )}

            </form>
          </section>

          <section className="panel list-panel">

            <div className="list-header">
              <div className="panel-heading">
                <span className="eyebrow">
                  STUDENT DIRECTORY
                </span>

                <h2>Student Records</h2>

                <p>View and manage registered students.</p>
              </div>

              <span className="record-count">
                {students.length} Students
              </span>
            </div>

            <input
              className="search-input"
              placeholder="Search name, email or course..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

            <div className="table-wrapper">

              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Course</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {filteredStudents.map(student => (
                    <tr key={student.id}>

                      <td>
                        <div className="student-info">

                          <div className="avatar">
                            {student.name
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <strong>{student.name}</strong>
                            <span>{student.email}</span>
                          </div>

                        </div>
                      </td>

                      <td>
                        <span className="course-tag">
                          {student.course}
                        </span>
                      </td>

                      <td>
                        <div className="actions">

                          <button
                            className="edit-button"
                            onClick={() => editStudent(student)}
                          >
                            Edit
                          </button>

                          <button
                            className="delete-button"
                            onClick={() =>
                              deleteStudent(student.id)
                            }
                          >
                            Delete
                          </button>

                        </div>
                      </td>

                    </tr>
                  ))}

                  {filteredStudents.length === 0 && (
                    <tr>
                      <td colSpan="3">
                        <div className="empty-state">
                          <h3>No students found</h3>
                          <p>
                            Add a student or try a different
                            search.
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}

                </tbody>
              </table>

            </div>
          </section>

        </div>

        <footer>
          StudentHub · SSE3308 Web Application Development
          <br />
          React · Cloudflare Workers · D1 · Drizzle ORM
        </footer>

      </main>

      {message && (
        <div className="notification" role="status">
          {message}
          <button onClick={() => setMessage("")}>
            ×
          </button>
        </div>
      )}

    </div>
  );
}

export default App;