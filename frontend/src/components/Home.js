import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './css/Home.css';

const Home = () => {
  const username = localStorage.getItem('username') || 'User';
  const userEmail = localStorage.getItem('userEmail');
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [budgetItems, setBudgetItems] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [date, setDate] = useState('');

  // 🔹 User Profile States
  const [showProfile, setShowProfile] = useState(false);
  const [userDetails, setUserDetails] = useState(null);

  // 🔹 Edit & Change Password States
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [passwordForm, setPasswordForm] = useState({ oldPassword: "", newPassword: "" });
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  // ✅ Logout clears storage
  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/';
  };

  // ✅ Fetch user details for profile modal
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

  // ✅ Fetch budgets
  const fetchBudgets = useCallback(async () => {
    if (!userEmail) return;
    try {
      const response = await axios.get(`http://localhost:5000/api/budget/${userEmail}`);
      setBudgetItems(response.data);
    } catch (error) {
      console.error('Error fetching budgets:', error.response?.data || error.message);
    }
  }, [userEmail]);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  // ✅ Add / Update Budget
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title || !amount || !currency || !date) {
      alert("All fields are required.");
      return;
    }

    const payload = {
      title,
      amount: parseFloat(amount),
      currency,
      userEmail,
      date,
    };

    try {
      if (isEditing) {
        await axios.put(`http://localhost:5000/api/budget/update/${editingId}`, payload);
        setIsEditing(false);
        setEditingId(null);
      } else {
        await axios.post("http://localhost:5000/api/budget/add", payload);
      }

      setTitle('');
      setAmount('');
      setCurrency('INR');
      setDate('');
      fetchBudgets();
    } catch (error) {
      console.error("Error saving budget:", error.response?.data || error.message);
      alert("Error saving budget.");
    }
  };

  // ✅ Edit Budget
  const handleEdit = (item) => {
    setTitle(item.title);
    setAmount(item.amount);
    setCurrency(item.currency);
    setDate(item.date ? item.date.split("T")[0] : '');
    setIsEditing(true);
    setEditingId(item._id);
  };

  // ✅ Delete Budget
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this budget?")) {
      try {
        await axios.delete(`http://localhost:5000/api/budget/delete/${id}`);
        fetchBudgets();
      } catch (error) {
        console.error("Error deleting budget:", error.response?.data || error.message);
        alert("Error deleting budget.");
      }
    }
  };

  return (
    <div className="homepage-container">
      {/* 🔹 Top Navbar */}
      <nav className="top-nav">
        <h2>🌍 GlobalWallet - Multicurrency Supported Budget App</h2>
        <div className="top-right">
          <span>Welcome, {username}</span>
          <button className="account-btn" onClick={fetchUserDetails}>👤</button>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      {/* 🔹 Sub Navbar */}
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

          <button onClick={() => setEditMode(true)} className='edit-btn'>✏️ Edit Details</button>
          <button onClick={() => setShowPasswordForm(true)} className='password-btn'>🔑 Change Password</button>
          <button onClick={() => setShowProfile(false)} className='cancel-btn'>Close</button>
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
                <input
                  type="password"
                  placeholder="Old Password"
                  value={passwordForm.oldPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })}
                  required
                />
                <input
                  type="password"
                  placeholder="New Password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  required
                />
                <button type="submit">Update Password</button>
                <button type="button" onClick={() => setShowPasswordForm(false)}>Cancel</button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 🔹 Add / Edit Budget Form */}
      <div className="form-container-home">
        <h3>{isEditing ? "Edit Budget" : "Add Budget"}</h3>
        <form onSubmit={handleSubmit}>
          <label htmlFor="title">Title</label>
          <input
            id="title"
            type="text"
            placeholder="Enter Title (Ex: Travel, Education)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <label htmlFor="amount">Amount</label>
          <input
            id="amount"
            type="number"
            placeholder="Enter Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            min="0.01"   // prevents negative or zero
            step="0.01" 
          />

          <label htmlFor="currency">Currency</label>
          <select id="currency" className='form-container-drop-down'  value={currency} onChange={(e) => setCurrency(e.target.value)} require>
            <option value="INR">INR - Indian Rupee</option>
            <option value="USD">USD - United States Dollar</option>
            <option value="EUR">EUR - Euro</option>
            <option value="GBP">GBP - British Pound Sterling</option>
            <option value="JPY">JPY - Japanese Yen</option>
            <option value="AUD">AUD - Australian Dollar</option>
            <option value="NZD">NZD - New Zealand Dollar</option>
            <option value="CAD">CAD - Canadian Dollar</option>
            <option value="CHF">CHF - Swiss Franc</option>
            <option value="CNY">CNY - Chinese Yuan</option>
            <option value="SGD">SGD - Singapore Dollar</option>
            <option value="ZAR">ZAR - South African Rand</option>
            <option value="BRL">BRL - Brazilian Real</option>
            <option value="MXN">MXN - Mexican Peso</option>
            <option value="LKR">LKR - Sri Lankan Rupee</option>
            <option value="NPR">NPR - Nepalese Rupee</option>
            <option value="PKR">PKR - Pakistani Rupee</option>
            <option value="MUR">MUR - Mauritian Rupee</option>
            <option value="SCR">SCR - Seychellois Rupee</option>
            <option value="MVR">MVR - Maldivian Rufiyaa (similar to Rupee)</option>
          </select>

          <label htmlFor="date">Date</label>
          <input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />

          <button type="submit">{isEditing ? "Update" : "Add Budget"}</button>
        </form>
      </div>

      {/* 🔹 Budget List */}
      <div className="table-container">
        <h3>My Budgets</h3>
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Amount</th>
              <th>Currency</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {budgetItems.length > 0 ? (
              budgetItems.map((item) => (
                <tr key={item._id}>
                  <td>
                    <button
                      className="budget-button"
                      onClick={() => navigate(`/expenses/${item._id}`)}
                    >
                      {item.title}
                    </button>
                  </td>
                  <td>{item.amount}</td>
                  <td>{item.currency}</td>
                  <td>{item.date ? item.date.split("T")[0] : ''}</td>
                  <td>
                    <button className="edit-button" onClick={() => handleEdit(item)}>✏️ Edit</button>
                    <button className="delete-button" onClick={() => handleDelete(item._id)}>🗑️ Delete</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5">No Budgets Found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Home;
