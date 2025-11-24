import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./css/CurrencyConverter.css";

const currencies = [
  { code: "USD", name: "United States Dollar" },
  { code: "INR", name: "Indian Rupee" },
  { code: "EUR", name: "Euro" },
  { code: "GBP", name: "British Pound Sterling" },
  { code: "JPY", name: "Japanese Yen" },
  { code: "AUD", name: "Australian Dollar" },
  { code: "NZD", name: "New Zealand Dollar" },
  { code: "CAD", name: "Canadian Dollar" },
  { code: "CHF", name: "Swiss Franc" },
  { code: "CNY", name: "Chinese Yuan" },
  { code: "SGD", name: "Singapore Dollar" },
  { code: "ZAR", name: "South African Rand" },
  { code: "BRL", name: "Brazilian Real" },
  { code: "MXN", name: "Mexican Peso" },
  { code: "LKR", name: "Sri Lankan Rupee" },
  { code: "NPR", name: "Nepalese Rupee" },
  { code: "PKR", name: "Pakistani Rupee" },
  { code: "MUR", name: "Mauritian Rupee" },
  { code: "SCR", name: "Seychellois Rupee" },
  { code: "MVR", name: "Maldivian Rufiyaa" },
];

const CurrencyConverter = () => {
  const username = localStorage.getItem("username") || "User";
  const userEmail = localStorage.getItem("userEmail");
  const navigate = useNavigate();

  const [fromCurrency, setFromCurrency] = useState("USD");
  const [toCurrency, setToCurrency] = useState("INR");
  const [amount, setAmount] = useState("");
  const [converted, setConverted] = useState("");
  const [loading, setLoading] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);

  // 🔹 User Profile
  const [showProfile, setShowProfile] = useState(false);
  const [userDetails, setUserDetails] = useState(null);

  // 🔹 Edit & Change Password
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [passwordForm, setPasswordForm] = useState({ oldPassword: "", newPassword: "" });
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const fetchUserDetails = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/auth/${userEmail}`);
      setUserDetails(res.data);
      setEditForm(res.data);
      setShowProfile(true);
    } catch (error) {
      console.error("Error fetching user details:", error.response?.data || error.message);
    }
  };

  const handleUpdateDetails = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.put(`http://localhost:5000/api/auth/update/${userEmail}`, editForm);
      setUserDetails(res.data);
      setEditMode(false);
      alert("Details updated successfully");
    } catch (error) {
      console.error("Error updating details:", error.response?.data || error.message);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:5000/api/auth/change-password/${userEmail}`, passwordForm);
      alert("Password changed successfully");
      setShowPasswordForm(false);
      setPasswordForm({ oldPassword: "", newPassword: "" });
    } catch (error) {
      alert(error.response?.data?.message || "Error changing password");
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  const handleConvert = async () => {
    if (!amount) return alert("Please enter an amount!");
    setLoading(true);
    try {
      const res = await axios.get(`https://open.er-api.com/v6/latest/${fromCurrency}`);
      if (res.data && res.data.rates && res.data.rates[toCurrency]) {
        setConverted((amount * res.data.rates[toCurrency]).toFixed(2));
      } else {
        alert("Conversion failed!");
      }
    } catch (err) {
      alert("Error fetching conversion rate!");
    }
    setLoading(false);
  };

  const renderDropdown = (selected, setSelected, name) => (
    <div className="custom-dropdown">
      <div
        className="dropdown-selected"
        onClick={() => setOpenDropdown(openDropdown === name ? null : name)}
      >
        {selected} - {currencies.find((c) => c.code === selected)?.name}
      </div>
      {openDropdown === name && (
        <div className="dropdown-list">
          {currencies.map((c) => (
            <div
              key={c.code}
              className="dropdown-item"
              onClick={() => {
                setSelected(c.code);
                setOpenDropdown(null);
              }}
            >
              {c.code} - {c.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="currency-converter">
      {/* Top Navbar */}
      <nav className="top-nav">
        <h2 className="app-title">🌍 GlobalWallet - Multicurrency Supported Budget App</h2>
        <div className="top-right">
          <span className="welcome-text">Welcome, {username}</span>
          <button className="account-btn" onClick={fetchUserDetails}>👤</button>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </nav>

      {/* Sub Navbar */}
      <nav className="sub-nav">
  <button 
    className={window.location.pathname === '/home' ? 'active' : ''} 
    onClick={() => navigate('/home')}
  >
    Home
  </button>
  <button 
    className={window.location.pathname === '/history' ? 'active' : ''} 
    onClick={() => navigate('/history')}
  >
    History
  </button>
  <button 
    className={window.location.pathname === '/analysis' ? 'active' : ''} 
    onClick={() => navigate('/analysis')}
  >
    Analyze
  </button>
  <button 
    className={window.location.pathname === '/currency-converter' ? 'active' : ''} 
    onClick={() => navigate('/currency-converter')}
  >
    Currency Converter
  </button>
</nav>


      {/* 🔹 User Profile Modal */}
      {showProfile && userDetails && (
  <div className="profile-modal">
    <div className="profile-content">
      <h3>User Profile</h3>

      {!editMode ? (
        <>
          <p><strong>Name:</strong> {userDetails.name}</p>
          <p><strong>Age:</strong> {userDetails.age}</p>
          <p><strong>Gender:</strong> {userDetails.gender}</p>
          <p><strong>Country:</strong> {userDetails.country}</p>
          <p><strong>Address:</strong> {userDetails.address || "Not set"}</p>
          <p><strong>Phone:</strong> {userDetails.phone || "Not set"}</p>
          <p><strong>Email:</strong> {userDetails.email}</p>

          <button onClick={() => setEditMode(true)}>✏️ Edit Details</button>
          <button onClick={() => setShowPasswordForm(true)}>🔑 Change Password</button>
          <button onClick={() => setShowProfile(false)}>Close</button>
        </>
      ) : (
        <form onSubmit={handleUpdateDetails}>
          <label>Name</label>
          <input
            value={editForm.name || ""}
            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
          />

          <label>Age</label>
          <input
            type="number"
            value={editForm.age || ""}
            onChange={(e) => setEditForm({ ...editForm, age: e.target.value })}
          />

          <label>Gender</label>
          <input
            value={editForm.gender || ""}
            onChange={(e) => setEditForm({ ...editForm, gender: e.target.value })}
          />

          <label>Country</label>
          <input
            value={editForm.country || ""}
            onChange={(e) => setEditForm({ ...editForm, country: e.target.value })}
          />

          <label>Address</label>
          <input
            value={editForm.address || ""}
            onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
          />

          <label>Phone</label>
          <input
            type="tel"
            value={editForm.phone || ""}
            onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
          />

          <button type="submit">Save</button>
          <button type="button" onClick={() => setEditMode(false)}>Cancel</button>
        </form>
      )}

            {showPasswordForm && (
              <form onSubmit={handleChangePassword}>
                <h4>Change Password</h4>
                <input type="password" placeholder="Old Password" value={passwordForm.oldPassword} onChange={e => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })} required />
                <input type="password" placeholder="New Password" value={passwordForm.newPassword} onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} required />
                <button type="submit">Update Password</button>
                <button type="button" onClick={() => setShowPasswordForm(false)}>Cancel</button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Converter Section */}
      <div className="converter-body">
        <h2>Currency Converter 💱</h2>
        <div className="currency-row">
          {renderDropdown(fromCurrency, setFromCurrency, "from")}
          <span className="arrow">➡️</span>
          {renderDropdown(toCurrency, setToCurrency, "to")}
        </div>
        <div className="amount-row">
          <input type="number" placeholder="Enter amount" value={amount} onChange={e => setAmount(e.target.value)} />
          <input type="text" placeholder="Converted" value={converted ? `${converted} ${toCurrency}` : ""} readOnly />
        </div>
        <button className="convert-btn" onClick={handleConvert} disabled={loading}>{loading ? "Converting..." : "Convert"}</button>
      </div>
    </div>
  );
};

export default CurrencyConverter;
