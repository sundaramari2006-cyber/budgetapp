const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getUserByEmail,
  updateUserDetails,
  changePassword
} = require('../controllers/authController');

router.post('/register', register);
router.post('/login', login);
router.get("/:email", getUserByEmail);
router.put("/update/:email", updateUserDetails);
router.put("/change-password/:email", changePassword);

module.exports = router;
