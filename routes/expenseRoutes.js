import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";

import {
  getExpenses,
  addExpense,
  updateExpense,
  deleteExpense,
} from "../controllers/expenseController.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/:id/expenses", getExpenses);
router.post("/:id/expenses", addExpense);
router.put("/:id/expenses/:expenseId", updateExpense);
router.delete("/:id/expenses/:expenseId", deleteExpense);

export default router;
