import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import './css/Register.css';

const Register = () => {
  const [form, setForm] = useState({
    name: '',
    age: '',
    gender: '',
    country: '',
    address: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const navigate = useNavigate();
  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/api/auth/register", form);
      alert('Registered successfully!');
      navigate('/login');
    } catch (err) {
      alert(err.response?.data?.error || 'Registration error');
    }
  };

  return (
    <div className="register-container">
      <div className="register-form">
        <form onSubmit={handleSubmit}>
          <h1 className="register-main-heading">🌍 Global Wallet - Multicurrency Supported Budget App</h1>
          <h2 className="register-sub-heading">Register</h2>

          <input type="text" name="name" placeholder="Name" autoComplete="off" value={form.name} onChange={handleChange} required />
          <input type="number" name="age" placeholder="Age" autoComplete="off" value={form.age} onChange={handleChange} required />

          <select name="gender" value={form.gender} onChange={handleChange} className="register-dropdown" required>
            <option value="" disabled hidden>Gender</option>
            <option value="female">Female</option>
            <option value="male">Male</option>
            <option value="other">Other</option>
          </select>

          <input type="text" name="country" placeholder="Country" autoComplete="off" value={form.country} onChange={handleChange} required />
          <input type="text" name="address" placeholder="Address" autoComplete="off" value={form.address} onChange={handleChange} required />
          <input type="text" name="phone" placeholder="Phone Number" autoComplete="off" value={form.phone} onChange={handleChange} required />

          <input type="email" name="email" placeholder="Email" autoComplete="off" value={form.email} onChange={handleChange} required />
          <input type="password" name="password" placeholder="Password" value={form.password} onChange={handleChange} required />
          <input type="password" name="confirmPassword" placeholder="Confirm Password" value={form.confirmPassword} autoComplete="new-password" onChange={handleChange} required />

          <button type="submit">Register</button>
          <p>Already have an account? <Link to="/login">Login</Link></p>
        </form>
      </div>
    </div>
  );
};

export default Register;
