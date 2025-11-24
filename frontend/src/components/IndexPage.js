import React from "react";
import { useNavigate } from "react-router-dom";
import "./css/IndexPage.css";

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="home-container">
      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-left">
          <h1 className="logo">Global Wallet - Multi-currency Budget App</h1>
        </div>
        <div className="nav-right">
          <button className="nav-btn" onClick={() => navigate("/login")}>
            Login
          </button>
          <button className="nav-btn" onClick={() => navigate("/register")}>
            Signup
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="hero">
        <div className="hero-text">
          <h2>Track Your Budget. Anytime. Anywhere.</h2>
          <p>
            Global Wallet is your smart multi-currency budget manager.  
            Add incomes & expenses, convert currencies instantly, and track your finances like a pro.
          </p>
          <button
            className="cta-btn"
            onClick={() => navigate("/register")}
          >
            Get Started
          </button>
        </div>
        <div className="hero-image">
          <img
            src="https://wallpapers.com/images/hd/money-pictures-1sqkv71w5cq07reb.jpg"
            alt="Global Wallet"
          />
        </div>
      </header>

      {/* Workflow Section */}
      <section className="workflow">
        <h2>How It Works</h2>
        <div className="workflow-steps">
          <div className="step">
            <img
              src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
              alt="Sign Up"
            />
            <h3>Create an Account</h3>
            <p>Sign up and personalize your budget preferences in minutes.</p>
          </div>
          <div className="step">
            <img
              src="https://cdn-icons-png.flaticon.com/512/2910/2910768.png"
              alt="Add Budgets"
            />
            <h3>Add Budgets</h3>
            <p>Set up budgets for different purposes like Travel, Education, etc.</p>
          </div>
          <div className="step">
            <img
              src="https://cdn-icons-png.flaticon.com/512/2921/2921222.png"
              alt="Track Expenses"
            />
            <h3>Track & Convert</h3>
            <p>Track expenses and convert currencies instantly with live rates.</p>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="cta-section">
        <h2>Ready to Take Control of Your Finances?</h2>
        <button
          className="cta-btn"
          onClick={() => navigate("/register")}
        >
          Create Your Account
        </button>
      </section>

      {/* Footer */}
      <footer className="footer">
        <p>© {new Date().getFullYear()} Global Wallet. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Home;
