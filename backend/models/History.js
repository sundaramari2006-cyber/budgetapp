const mongoose = require("mongoose");

const historySchema = new mongoose.Schema({
  budgetId: { type: mongoose.Schema.Types.ObjectId, ref: "Budget", required: true },
  title: { type: String, required: true },
  amount: { type: Number, required: true },
  currency: { type: String, required: true },
  userEmail: { type: String, required: true }, // required field
  expenses: [
    {
      title: String,
      amount: Number,
      currency: String,
      date: Date
    }
  ],
  budgetDate: Date,   
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("History", historySchema);
