const express = require("express");
const router = express.Router();
const {
  addExpense,
  getExpenses,
  deleteExpense,
  updateExpense,
  convert,
} = require("../controllers/expenseController");

router.post("/add", addExpense);
router.get("/:budgetId", getExpenses);
router.delete("/:id", deleteExpense);
router.put("/:id", updateExpense);
router.post("/convert", convert);

module.exports = router;
