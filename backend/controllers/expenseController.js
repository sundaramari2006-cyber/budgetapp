const Expense = require("../models/Expense");
const axios = require("axios");



const convertCurrency = async (amount, fromCurrency, toCurrency) => {
  if (fromCurrency === toCurrency) return amount;

  try {
    const response = await axios.get("https://api.frankfurter.app/latest", {
      params: { amount, from: fromCurrency, to: toCurrency },
    });

    // Frankfurter returns rates inside response.data.rates
    if (response.data?.rates?.[toCurrency]) {
      return response.data.rates[toCurrency];
    }

    return amount; // fallback if rate missing
  } catch (err) {
    console.error("Currency conversion failed:", err.message);
    return amount;
  }
};


// 📌 Add Expense
exports.addExpense = async (req, res) => {
  try {
    const { title, amount, currency, budgetCurrency, budgetId } = req.body;
    if (!title || !amount || !currency || !budgetCurrency || !budgetId) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const convertedAmount = await convertCurrency(amount, currency, budgetCurrency);

    const newExpense = new Expense({
      title,
      amount,
      currency,
      convertedAmount,
      budgetId,
    });

    await newExpense.save();
    res.status(201).json(newExpense);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 📌 Get Expenses
exports.getExpenses = async (req, res) => {
  try {
    const { budgetId } = req.params;
    const expenses = await Expense.find({ budgetId }).sort({ date: -1 });
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 📌 Delete Expense
exports.deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;
    await Expense.findByIdAndDelete(id);
    res.json({ message: "Expense deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 📌 Update Expense
exports.updateExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, amount, currency, budgetCurrency } = req.body;

    const convertedAmount = await convertCurrency(amount, currency, budgetCurrency);

    const updatedExpense = await Expense.findByIdAndUpdate(
      id,
      { title, amount, currency, convertedAmount },
      { new: true }
    );

    res.json(updatedExpense);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 📌 Currency Conversion API
exports.convert = async (req, res) => {
  try {
    const { amount, fromCurrency, toCurrency } = req.body;
    if (!amount || !fromCurrency || !toCurrency) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const convertedAmount = await convertCurrency(amount, fromCurrency, toCurrency);
    res.json({ convertedAmount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
