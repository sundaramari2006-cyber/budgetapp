import React, { useState } from 'react';
import { login } from '../api';
import { useNavigate, Link } from 'react-router-dom';
import './css/Login.css';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const res = await login(form);

      const { token, name, email } = res.data;
      localStorage.setItem('token', token);
      localStorage.setItem('username', name);
      localStorage.setItem('userEmail', email);

      alert('Login successful!');
      navigate('/home');
    } catch (err) {
      alert(err.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div className="auth-container login-container">
      <div className="auth-image login-image"></div>
      <div className="auth-form login-form">
        <form onSubmit={handleSubmit} className="login-form-inner">
          <h1 className="main-heading login-main-heading">
            🌍 Global Wallet - Multicurrency Supported Budget App
          </h1>
          <h2 className="login-subheading">Login</h2>

          <input
            className="login-input login-email"
            type="email"
            name="email"
            placeholder="Email"
            autoComplete="off"
            onChange={handleChange}
            required
          />

          {/* Password with Eye Toggle */}
          <div className="password-wrapper login-password-wrapper">
            <input
              className="login-input login-password"
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="Password"
              
              onChange={handleChange}
              required
            />
            <span
              className="eye-icon login-eye-icon"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? '👁️' : '🙈'}
            </span>
          </div>

          <button type="submit" className="login-button">Login</button>

          <p className="login-footer">
            Don’t have an account?{' '}
            <Link to="/register" className="login-link">Register</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
