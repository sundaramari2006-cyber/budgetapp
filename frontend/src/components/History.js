// HistoryPage.js
import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable"; 
import "./css/History.css";

const HistoryPage = () => {
  const username = localStorage.getItem("username") || "User";
  const userEmail = localStorage.getItem("userEmail");
  const navigate = useNavigate();

  const [histories, setHistories] = useState([]);
  const [expandedId, setExpandedId] = useState(null);

  // 🔹 User Profile States
  const [showProfile, setShowProfile] = useState(false);
  const [userDetails, setUserDetails] = useState(null);

  // 🔹 Edit & Change Password States
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [passwordForm, setPasswordForm] = useState({ oldPassword: "", newPassword: "" });
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  // 🔹 Filters
  const [filters, setFilters] = useState({
    startDate: "",
    endDate: "",
    currency: "",
    title: "",
  });

  const [convertedHistories, setConvertedHistories] = useState([]);

  // ✅ Fetch user details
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

  // ✅ Update user details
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

  // ✅ Change password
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

  // ✅ Logout
  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  // ✅ Fetch histories
  const fetchHistory = useCallback(async () => {
    if (!userEmail) return;
    try {
      const res = await axios.get(`http://localhost:5000/api/history/${userEmail}`);
      setHistories(res.data);
    } catch (err) {
      console.error("Error fetching history:", err.message);
    }
  }, [userEmail]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  // ✅ Convert each expense to budget currency
  const convertHistories = useCallback(async () => {
    const newHistories = await Promise.all(
      histories.map(async (h) => {
        const convertedExpenses = await Promise.all(
          h.expenses.map(async (exp) => {
            if (exp.currency === h.currency) return { ...exp, convertedAmount: exp.amount };
            try {
              const res = await axios.get(
                `https://api.frankfurter.app/latest?amount=${exp.amount}&from=${exp.currency}&to=${h.currency}`
              );
              return { ...exp, convertedAmount: res.data.rates[h.currency] };
            } catch (err) {
              console.error("Conversion error:", err.message);
              return { ...exp, convertedAmount: exp.amount }; // fallback
            }
          })
        );
        return { ...h, expenses: convertedExpenses };
      })
    );
    setConvertedHistories(newHistories);
  }, [histories]);

  useEffect(() => {
    if (histories.length > 0) convertHistories();
  }, [histories, convertHistories]);

  // ✅ Delete history by ID
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this history?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/history/${id}`);
      setHistories(histories.filter((h) => h._id !== id));
    } catch (err) {
      console.error("Error deleting history:", err.message);
    }
  };

  // ✅ Download history as PDF
  const handleDownload = (history) => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("GlobalWallet - Expense Report", 14, 20);

    doc.setFontSize(12);
    doc.text(`Name: ${username}`, 14, 30);
    doc.text(`Email: ${userEmail}`, 14, 38);

    doc.text(`Title: ${history.title}`, 14, 50);
    doc.text(`Amount: ${history.amount} ${history.currency}`, 14, 58);
    doc.text(`Date: ${new Date(history.budgetDate).toLocaleDateString()}`, 14, 66);

    if (history.expenses && history.expenses.length > 0) {
      const tableData = history.expenses.map((exp) => [
        exp.title,
        exp.amount,
        exp.currency,
        exp.convertedAmount?.toFixed(2),
      ]);
      autoTable(doc, {
        head: [["Expense Title", "Amount", "Currency", `Converted Amount (${history.currency})`]],
        body: tableData,
        startY: 75,
      });
    } else {
      doc.text("No expenses recorded.", 14, 75);
    }

    doc.save(`${history.title}_Report.pdf`);
  };

  // ✅ Filtering histories
  const filteredHistories = convertedHistories.filter((h) => {
    const budgetDate = new Date(h.budgetDate);
    const start = filters.startDate ? new Date(filters.startDate + "T00:00:00") : null;
    const end = filters.endDate ? new Date(filters.endDate + "T23:59:59") : null;

    return (
      (!filters.startDate || budgetDate >= start) &&
      (!filters.endDate || budgetDate <= end) &&
      (!filters.currency || h.currency.toLowerCase() === filters.currency.toLowerCase()) &&
      (!filters.title || h.title.toLowerCase().includes(filters.title.toLowerCase()))
    );
  });

  return (
    <div className="history-page">
      {/* Top Navbar */}
      <nav className="top-nav">
        <h2>🌍 GlobalWallet - Multicurrency Supported Budget App</h2>
        <div className="top-right">
          <span>Welcome, {username}</span>
          <button className="account-btn" onClick={fetchUserDetails}>👤</button>
          <button onClick={handleLogout}>Logout</button>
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
                <input type="password" placeholder="Old Password" value={passwordForm.oldPassword} onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })} required />
                <input type="password" placeholder="New Password" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} required />
                <button type="submit">Update Password</button>
                <button type="button" onClick={() => setShowPasswordForm(false)}>Cancel</button>
              </form>
            )}
          </div>
        </div>
      )}

      <h2 className="history-title-heading">📜 My History</h2>

      {/* Filter Section */}
      <div className="history-filter-container">
        <div className="history-filter-input">
          <label>Start Date</label>
          <input type="date" value={filters.startDate} onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} />
        </div>
        <div className="history-filter-input">
          <label>End Date</label>
          <input type="date" value={filters.endDate} onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} />
        </div>
        <div className="history-filter-input">
          <label>Currency</label>
          <input type="text" placeholder="e.g. INR, USD" value={filters.currency} onChange={(e) => setFilters({ ...filters, currency: e.target.value })} />
        </div>
        <div className="history-filter-input">
          <label>Title</label>
          <input type="text" placeholder="Search Title" value={filters.title} onChange={(e) => setFilters({ ...filters, title: e.target.value })} />
        </div>
      </div>

      {/* History Items */}
      {filteredHistories.length === 0 && <p>No history records found.</p>}

      <ul className="history-list">
        {filteredHistories.map((h) => (
          <li key={h._id} className="history-item">
            <div className="history-header">
              <button className="history-title" onClick={() => setExpandedId(expandedId === h._id ? null : h._id)}>
                {h.title} - {h.amount} {h.currency} ({new Date(h.budgetDate).toLocaleDateString()})
              </button>
              <div className="history-actions">
                <button className="download-btn" onClick={() => handleDownload(h)}>📥 Download</button>
                <button className="delete-btn" onClick={() => handleDelete(h._id)}>❌ Delete</button>
              </div>
            </div>

            {expandedId === h._id && (
              <div className="history-expenses">
                <h4>Expenses (Converted to {h.currency}):</h4>
                <table className="expenses-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Amount</th>
                      <th>Currency</th>
                      <th>Converted Amount ({h.currency})</th>
                    </tr>
                  </thead>
                  <tbody>
                    {h.expenses.map((exp, i) => (
                      <tr key={i}>
                        <td>{exp.title}</td>
                        <td>{exp.amount}</td>
                        <td>{exp.currency}</td>
                        <td>{exp.convertedAmount?.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default HistoryPage;
