// AnalysisPage.js
import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
  Cell,
} from "recharts";
import "./css/Analysis.css";

const COLORS = ["#3b82f6", "#22c55e", "#6366f1", "#e879f9", "#f97316", "#facc15"];

/* ======================================================
   ✅ CUSTOM MULTILINE X-AXIS TICK
====================================================== */
const CustomXAxisTick = ({ x, y, payload }) => {
  const words = payload.value.split(" ");

  return (
    <g transform={`translate(${x},${y})`}>
      {words.map((word, index) => (
        <text
          key={index}
          x={0}
          y={index * 14}
          textAnchor="middle"
          fill="#fff"
          fontSize={12}
        >
          {word}
        </text>
      ))}
    </g>
  );
};

/* ======================================================
   ✅ MAIN ANALYSIS PAGE
====================================================== */
const AnalysisPage = () => {
  const username = localStorage.getItem("username") || "User";
  const userEmail = localStorage.getItem("userEmail");
  const navigate = useNavigate();

  const [histories, setHistories] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [convertedHistories, setConvertedHistories] = useState([]);

  /* ✅ FILTER STATES */
  const [filters, setFilters] = useState({
    startDate: "",
    endDate: "",
    currency: "",
    title: "",
  });

  /* ======================================================
     ✅ FETCH HISTORY
  ====================================================== */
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

  /* ======================================================
     ✅ DELETE HISTORY
  ====================================================== */
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this history?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/history/${id}`);
      setHistories(histories.filter((h) => h._id !== id));
    } catch (err) {
      console.error("Error deleting history:", err.message);
    }
  };

  /* ======================================================
     ✅ CURRENCY CONVERSION
  ====================================================== */
  const convertHistories = useCallback(async () => {
    const updated = await Promise.all(
      histories.map(async (h) => {
        const convertedExpenses = await Promise.all(
          h.expenses.map(async (exp) => {
            if (exp.currency === h.currency) return exp;

            try {
              const res = await axios.get(
                `https://api.frankfurter.app/latest?amount=${exp.amount}&from=${exp.currency}&to=${h.currency}`
              );
              return { ...exp, amount: res.data.rates[h.currency], currency: h.currency };
            } catch (err) {
              console.error("Conversion failed:", err.message);
              return { ...exp, amount: exp.amount, currency: h.currency };
            }
          })
        );

        return { ...h, expenses: convertedExpenses };
      })
    );

    setConvertedHistories(updated);
  }, [histories]);

  useEffect(() => {
    if (histories.length) convertHistories();
  }, [histories, convertHistories]);

  /* ======================================================
     ✅ APPLY FILTERS
  ====================================================== */
  const filteredHistories = convertedHistories.filter((h) => {
    const date = new Date(h.budgetDate);
    const start = filters.startDate ? new Date(filters.startDate) : null;
    const end = filters.endDate ? new Date(filters.endDate) : null;

    return (
      (!start || date >= start) &&
      (!end || date <= end) &&
      (!filters.currency || h.currency.toLowerCase() === filters.currency.toLowerCase()) &&
      (!filters.title || h.title.toLowerCase().includes(filters.title.toLowerCase()))
    );
  });

  /* ======================================================
     ✅ RENDER UI
  ====================================================== */
  return (
    <div className="analysis-container">
      {/* TOP NAV */}
      <nav className="top-nav">
        <h2>🌍 GlobalWallet - Multicurrency Supported Budget App</h2>
        <div className="top-right">
          <span>Welcome, {username}</span>
          <button onClick={() => navigate("/")}>Logout</button>
        </div>
      </nav>

      {/* SUB NAV */}
      <nav className="sub-nav">
        <button onClick={() => navigate("/home")}>Home</button>
        <button onClick={() => navigate("/history")}>History</button>
        <button className="active">Analyze</button>
        <button onClick={() => navigate("/currency-converter")}>Currency Converter</button>
      </nav>

      <h2 className="analysis-title-heading">📊 My Analysis</h2>

      {/* FILTERS */}
      <div className="analysis-filter-container">
        <div className="analysis-filter-input">
          <label>Start Date</label>
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) =>
              setFilters({ ...filters, startDate: e.target.value })
            }
          />
        </div>

        <div className="analysis-filter-input">
          <label>End Date</label>
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) =>
              setFilters({ ...filters, endDate: e.target.value })
            }
          />
        </div>

        <div className="analysis-filter-input">
          <label>Currency</label>
          <input
            type="text"
            placeholder="INR, USD"
            value={filters.currency}
            onChange={(e) =>
              setFilters({ ...filters, currency: e.target.value })
            }
          />
        </div>

        <div className="analysis-filter-input">
          <label>Title</label>
          <input
            type="text"
            placeholder="Search Title"
            value={filters.title}
            onChange={(e) => setFilters({ ...filters, title: e.target.value })}
          />
        </div>
      </div>

      {/* HISTORY ITEMS */}
      <ul className="analysis-list">
        {filteredHistories.map((h) => {
          const grouped = h.expenses.reduce((acc, exp) => {
            const key = exp.title.trim().toLowerCase();
            if (!acc[key])
              acc[key] = { title: exp.title.trim(), amount: 0, currency: h.currency };
            acc[key].amount += exp.amount;
            return acc;
          }, {});

          const chartData = Object.values(grouped);

          return (
            <li key={h._id} className="analysis-item">
              <div className="analysis-header">
                <button
                  className="analysis-title"
                  onClick={() =>
                    setExpandedId(expandedId === h._id ? null : h._id)
                  }
                >
                  {h.title} - {h.amount} {h.currency}{" "}
                  ({new Date(h.budgetDate).toLocaleDateString()})
                </button>

                <button
                  className="analysis-delete-btn"
                  onClick={() => handleDelete(h._id)}
                >
                  ❌ Delete
                </button>
              </div>

              {/* EXPANDED CHART */}
              {expandedId === h._id && (
                <div className="analysis-expenses">
                  <h4>Expenses in {h.currency}:</h4>

                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />

                      <XAxis
                        dataKey="title"
                        tick={<CustomXAxisTick />}
                        interval={0}
                        height={70}
                      />

                      <YAxis />
                      <Tooltip
                        formatter={(value) =>
                          `${value.toFixed(2)} ${h.currency}`
                        }
                      />
                      <Legend />

                      <Bar dataKey="amount">
                        {chartData.map((entry, index) => (
                          <Cell
                            key={index}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default AnalysisPage;
