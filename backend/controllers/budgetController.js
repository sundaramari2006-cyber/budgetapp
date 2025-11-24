const Budget = require('../models/Budget');
const Expense = require("../models/Expense");
const History = require("../models/History");
exports.moveToHistory = async (req, res) => {
  try {
    const { id } = req.params;

    // ✅ Find budget
    const budget = await Budget.findById(id);
    if (!budget) {
      return res.status(404).json({ message: "Budget not found" });
    }

    // ✅ Fetch related expenses
    const expenses = await Expense.find({ budgetId: id });

    // ✅ Map expenses into plain objects for History schema
    const expenseObjects = expenses.map(exp => ({
      title: exp.title,
      amount: exp.amount,
      currency: exp.currency,
      date: exp.date || new Date(), // fallback if missing
    }));

    // ✅ Save to History, including budget's original date
    const history = new History({
      budgetId: budget._id,
      title: budget.title,
      amount: budget.amount,
      currency: budget.currency,
      userEmail: budget.userEmail,
      expenses: expenseObjects,
      budgetDate: budget.createdAt || new Date(), // <-- Add this line
      createdAt: new Date(), // when moved to history
    });

    await history.save();

    // ✅ Delete original budget (and optionally its expenses)
    await Budget.findByIdAndDelete(id);
    // await Expense.deleteMany({ budgetId: id }); // uncomment to remove expenses

    res.json({ message: "Budget moved to history successfully" });
  } catch (err) {
    console.error("❌ Error in moveToHistory:", err);
    res.status(500).json({ message: "Error moving to history", error: err.message });
  }
};


exports.getHistory = async (req, res) => {
  try {
    const history = await History.find().sort({ movedAt: -1 });
    res.status(200).json(history);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.getBudgetById = async (req, res) => {
  try {
    const { budgetId } = req.params;

    if (!budgetId || budgetId.length !== 24) {
      return res.status(400).json({ message: 'Invalid budget ID format' });
    }

    const budget = await Budget.findById(budgetId);

    if (!budget) {
      return res.status(404).json({ message: 'Budget not found' });
    }

    res.json(budget);
  } catch (err) {
    console.error('❌ Error fetching budget by ID:', err);
    res.status(500).json({ message: 'Server error while fetching budget' });
  }
};

// POST: Add new budget
exports.addBudget = async (req, res) => {
  try {
    const { title, amount, currency, userEmail, date } = req.body;
    const budget = new Budget({ title, amount, currency, userEmail, date });
    await budget.save();
    res.status(201).json(budget);
  } catch (error) {
    res.status(500).json({ error: 'Error adding budget' });
  }
};

// GET: Get budgets for user
exports.getBudgetsByUser = async (req, res) => {
  try {
    const { userEmail } = req.params;
    const budgets = await Budget.find({ userEmail });
    res.status(200).json(budgets);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching budgets' });
  }
};

// PUT: Update budget
exports.updateBudget = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, amount, currency } = req.body;
    const updated = await Budget.findByIdAndUpdate(id, { title, amount, currency }, { new: true });
    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Error updating budget' });
  }
};

// DELETE: Delete budget
exports.deleteBudget = async (req, res) => {
  try {
    const { id } = req.params;
    await Budget.findByIdAndDelete(id);
    res.status(200).json({ message: 'Budget deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting budget' });
  }
};
