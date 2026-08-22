const express = require("express");

const {addExpense,getRoomExpenses} = require("../controllers/expenseController");

const userMiddleware = require("../middleware/userMiddleware");

const router = express.Router();

router.post("/:roomId/expenses",userMiddleware,addExpense);

router.get("/:roomId/expenses",userMiddleware,getRoomExpenses);

module.exports = router;