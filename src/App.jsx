import { useEffect, useState } from 'react';
import api from './api.js';

const emptyForm = { name: '', email: '', course: '' };

function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  async function fetchStudents() {
    try {
      const response = await api.get('/students');
      setStudents(response.data);
    } catch (err) {
      setError('Unable to load students.');
    }
  }

  useEffect(() => {
    fetchStudents();
  }, []);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus('');
    setError('');

    try {
      if (editingId) {
        await api.put(`/students/${editingId}`, form);
        setStatus('Student updated successfully.');
      } else {
        await api.post('/students', form);
        setStatus('Student added successfully.');
      }
      setForm(emptyForm);
      setEditingId(null);
      fetchStudents();
    } catch (err) {
      setError('Unable to save student. Check inputs.');
    }
  }

  function handleEdit(student) {
    setForm({ name: student.name, email: student.email, course: student.course });
    setEditingId(student.id);
    setStatus('');
    setError('');
  }

  async function handleDelete(id) {
    setStatus('');
    setError('');
    try {
      await api.delete(`/students/${id}`);
      setStatus('Student deleted successfully.');
      setStudents(students.filter((student) => student.id !== id));
    } catch (err) {
      setError('Unable to delete student.');
    }
  }

  function handleCancelEdit() {
    setForm(emptyForm);
    setEditingId(null);
  }

  return (
    <div className="app">
      <header className="hero">
        <h1>Student Management System</h1>
        <p>Full-stack CRUD with Spring Boot + React and Swagger documentation.</p>
      </header>

      <section className="panel">
        <h2>{editingId ? 'Update Student' : 'Add Student'}</h2>
        <form onSubmit={handleSubmit} className="form">
          <label>
            Name
            <input name="name" value={form.name} onChange={handleChange} required />
          </label>
          <label>
            Email
            <input name="email" type="email" value={form.email} onChange={handleChange} required />
          </label>
          <label>
            Course
            <input name="course" value={form.course} onChange={handleChange} required />
          </label>
          <div className="form-actions">
            <button type="submit" className="primary">
              {editingId ? 'Update' : 'Add'}
            </button>
            {editingId && (
              <button type="button" className="secondary" onClick={handleCancelEdit}>
                Cancel
              </button>
            )}
          </div>
        </form>
        {status && <p className="status">{status}</p>}
        {error && <p className="error">{error}</p>}
      </section>

      <section className="panel">
        <h2>Student List</h2>
        <div className="table">
          <div className="table-row header">
            <span>Name</span>
            <span>Email</span>
            <span>Course</span>
            <span>Actions</span>
          </div>
          {students.length === 0 && (
            <p className="empty">No students found. Add your first student.</p>
          )}
          {students.map((student) => (
            <div className="table-row" key={student.id}>
              <span>{student.name}</span>
              <span>{student.email}</span>
              <span>{student.course}</span>
              <span className="actions">
                <button type="button" onClick={() => handleEdit(student)}>
                  Update
                </button>
                <button type="button" className="danger" onClick={() => handleDelete(student.id)}>
                  Delete
                </button>
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default App;
