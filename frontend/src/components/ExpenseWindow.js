import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import './css/ExpenseWindow.css'

const ExpenseWindow = () => {
  const { budgetId } = useParams();
  const navigate = useNavigate();

  const [budget, setBudget] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("INR");
  const [totalSpent, setTotalSpent] = useState(0);
  const [warning, setWarning] = useState(null);
  const [editingExpense, setEditingExpense] = useState(null);

  const fetchBudget = useCallback(async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/budget/byId/${budgetId}`);
      setBudget(res.data);
    } catch (err) {
      console.error("Error fetching budget:", err.message);
    }
  }, [budgetId]);

  const fetchExpenses = useCallback(async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/expenses/${budgetId}`);
      setExpenses(res.data);
      const total = res.data.reduce(
        (sum, item) => sum + (item.convertedAmount || 0),
        0
      );
      setTotalSpent(total);
    } catch (err) {
      console.error("Error fetching expenses:", err.message);
    }
  }, [budgetId]);

  useEffect(() => {
    fetchBudget();
    fetchExpenses();
  }, [fetchBudget, fetchExpenses]);

  const handleAddOrUpdateExpense = async (e) => {
  e.preventDefault();
  if (!title || !amount || !currency) return;

  const numericAmount = parseFloat(amount);

  // ✅ Prevent negative or zero values
  if (numericAmount < 0.01) {
    setWarning({ message: "⚠️ Value must be greater than or equal to 0.01." });
    return;
  }

  try {
    // ✅ Convert amount to budget currency
    const convertRes = await axios.post("http://localhost:5000/api/expenses/convert", {
      amount: numericAmount,
      fromCurrency: currency,
      toCurrency: budget.currency,
    });

    const convertedAmount = convertRes.data?.convertedAmount ?? numericAmount;

    // ✅ Calculate new total
    const newTotal = editingExpense
      ? totalSpent - (editingExpense.convertedAmount || 0) + convertedAmount
      : totalSpent + convertedAmount;

    // ✅ Round values to 2 decimals before comparison
    const roundedTotal = parseFloat(newTotal.toFixed(2));
    const roundedBudget = parseFloat(budget.amount.toFixed(2));

    // ✅ Compare safely
    if (roundedTotal > roundedBudget) {
      const availableInBudgetCurrency = roundedBudget - totalSpent;

      const backConvertRes = await axios.post("http://localhost:5000/api/expenses/convert", {
        amount: availableInBudgetCurrency,
        fromCurrency: budget.currency,
        toCurrency: currency,
      });

      const availableInUserCurrency =
        backConvertRes.data?.convertedAmount ?? availableInBudgetCurrency;

      setWarning({
        message: `⚠️ Cannot add this expense. Available balance is ${availableInUserCurrency.toFixed(
          2
        )} ${currency}`,
      });
      return;
    }

    // ✅ Update or add expense
    if (editingExpense) {
      await axios.put(`http://localhost:5000/api/expenses/${editingExpense._id}`, {
        title,
        amount: numericAmount,
        currency,
        budgetCurrency: budget.currency,
      });
    } else {
      await axios.post("http://localhost:5000/api/expenses/add", {
        title,
        amount: numericAmount,
        currency,
        budgetCurrency: budget.currency,
        budgetId,
      });
    }

    // ✅ Reset form and refresh
    setTitle("");
    setAmount("");
    setCurrency("INR");
    setEditingExpense(null);
    fetchExpenses();
  } catch (err) {
    console.error("Error saving expense:", err.response?.data || err.message);
    alert("Failed to save expense. Please try again.");
  }
};


  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this expense?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/expenses/${id}`);
      fetchExpenses();
    } catch (err) {
      console.error("Error deleting expense:", err.message);
    }
  };

  const handleEdit = (exp) => {
    setEditingExpense(exp);
    setTitle(exp.title);
    setAmount(exp.amount);
    setCurrency(exp.currency);
  };

  const handleMoveToHistory = async () => {
    if (!window.confirm("Move this budget to history?")) return;
    try {
      await axios.post(`http://localhost:5000/api/budget/move-to-history/${budgetId}`, {
        userEmail: budget.userEmail,
      });
      navigate("/history");
    } catch (err) {
      console.error("Error moving to history:", err.response?.data || err.message);
      alert("Failed to move budget to history. Please try again.");
    }
  };

  if (!budget) return <p className="expense-loading">Loading budget...</p>;

  return (
    <div className="expense-page">
      <h2 className="expense-title">
        {budget.title} - {budget.amount} {budget.currency}
      </h2>
      <p className="expense-total">Total Spent: {totalSpent.toFixed(2)} {budget.currency}</p>
      <p className="expense-balance">Balance: {(budget.amount - totalSpent).toFixed(2)} {budget.currency}</p>

      <div className="expense-form-container">
        <form className="expense-form" onSubmit={handleAddOrUpdateExpense}>
          <input className="expense-input" type="text" placeholder="Purpose" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <input className="expense-input" type="number" placeholder="Enter amount" value={amount} onChange={(e) => setAmount(e.target.value)} required min="0.01" step="0.01" />
          <select className="expense-select" value={currency} onChange={(e) => setCurrency(e.target.value)}>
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
            <option value="MVR">MVR - Maldivian Rufiyaa</option>
          </select>
          <button className="expense-btn" type="submit">{editingExpense ? "Update Expense" : "Add Expense"}</button>
          {editingExpense && (
            <button className="expense-cancel-btn" type="button" onClick={() => setEditingExpense(null)}>Cancel</button>
          )}
        </form>
      </div>

      <table className="expense-table">
        <thead>
          <tr>
            <th>Purpose</th>
            <th>Amount</th>
            <th>Currency</th>
            <th>Converted</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((exp) => (
            <tr key={exp._id}>
              <td>{exp.title}</td>
              <td>{exp.amount}</td>
              <td>{exp.currency}</td>
              <td>{exp.convertedAmount.toFixed(2)} {budget.currency}</td>
              <td>
                <button className="expense-edit-btn" onClick={() => handleEdit(exp)}>Edit</button>
                <button className="expense-delete-btn" onClick={() => handleDelete(exp._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="expense-buttons">
        <button className="expense-back-btn" onClick={() => navigate("/home")}>⬅ Back</button>
        <button className="expense-history-btn" onClick={handleMoveToHistory}>📦 Move to History</button>
      </div>

      {warning && (
        <div className="expense-modal">
          <p>{warning.message}</p>
          <button onClick={() => setWarning(null)}>OK</button>
        </div>
      )}
    </div>
  );
};

export default ExpenseWindow;
