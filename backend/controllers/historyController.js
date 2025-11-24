const History = require("../models/History");

// Get history by userEmail
const getHistoryByEmail = async (req, res) => {
  try {
    const { userEmail } = req.params;
    const histories = await History.find({ userEmail }).sort({ createdAt: -1 });
    res.json(histories);
  } catch (error) {
    res.status(500).json({ message: "Error fetching history", error: error.message });
  }
};

// Delete a history by ID
const deleteHistoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedHistory = await History.findByIdAndDelete(id);

    if (!deletedHistory) {
      return res.status(404).json({ message: "History not found" });
    }

    res.json({ message: "History deleted successfully", deletedHistory });
  } catch (error) {
    res.status(500).json({ message: "Error deleting history", error: error.message });
  }
};

module.exports = {
  getHistoryByEmail,
  deleteHistoryById
};
