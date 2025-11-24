const express = require('express');
const router = express.Router();
const { addBudget, getBudgetsByUser, updateBudget, deleteBudget, getBudgetById } = require('../controllers/budgetController');
const budgetController = require("../controllers/budgetController");
// Add budget
router.post('/add', addBudget);

// Get budgets by user email
router.get('/:userEmail', getBudgetsByUser);
router.put('/update/:id', updateBudget);
router.delete('/delete/:id', deleteBudget);

router.get('/byId/:budgetId', getBudgetById);
// 👉 Add this new route
router.post("/move-to-history/:id", budgetController.moveToHistory);
router.get("/history", budgetController.getHistory);
module.exports = router;
