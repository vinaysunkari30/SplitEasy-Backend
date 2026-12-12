import Expense from "../models/expense.js";
import { findGroup } from "../utils/utils.js";

// Get all expenses of a particular group
export const getExpenses = async (req, res) => {
  try {
    const group = await findGroup(req.params.id, req.user.id);
    
    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    const expenses = await Expense.find({
      group: group._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      expenses,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// Add a new expense
export const addExpense = async (req, res) => {
  try {
    const { description, amount, paidBy } = req.body;

    const group = await findGroup(req.params.id, req.user.id);
    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    if (!description || !amount || !paidBy) {
      return res.status(400).json({
        message: "Description, amount and paidBy are required",
      });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({
        message: "Amount must be greater than zero",
      });
    }

    if (!group.members.includes(paidBy.trim())) {
      return res.status(400).json({
        message: "The person who paid must be a group member",
      });
    }

    const expense = await Expense.create({
      description,
      amount,
      paidBy: paidBy.trim(),
      group: group._id,
    });

    return res.status(201).json({
      message: "Expense added successfully",
      expense,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// Update an expense
export const updateExpense = async (req, res) => {
  try {
    const { description, amount, paidBy } = req.body;
    if (
      description === undefined &&
      amount === undefined &&
      paidBy === undefined
    ) {
      return res.status(400).json({
        message: "Provide at least one field to update",
      });
    }

    const group = await findGroup(req.params.id, req.user.id);
    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    if (description !== undefined && !description.trim()) {
      return res.status(400).json({
        message: "Description cannot be empty",
      });
    }

    if (paidBy !== undefined && !group.members.includes(paidBy.trim())) {
      return res.status(400).json({
        message: "The person who paid must be a group member",
      });
    }

    if (
      amount !== undefined &&
      (!Number.isFinite(Number(amount)) || Number(amount) <= 0)
    ) {
      return res.status(400).json({
        message: "Amount must be greater than zero",
      });
    }

    const oldExpense = await Expense.findOne({
      _id: req.params.expenseId,
      group: group._id,
    });

    if (!oldExpense) {
      return res.status(404).json({
        message: "Expense not found",
      });
    }

    const updates = {};
    if (
      description !== undefined &&
      description.trim() !== oldExpense.description
    ) {
      updates.description = description.trim();
    }

    if (amount !== undefined && Number(amount) !== oldExpense.amount) {
      updates.amount = Number(amount);
    }

    if (paidBy !== undefined && paidBy.trim() !== oldExpense.paidBy) {
      updates.paidBy = paidBy.trim();
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No changes have been made",
      });
    }

    const expense = await Expense.findOneAndUpdate(
      {
        _id: req.params.expenseId,
        group: group._id,
      },
      updates,
      {
        new: true,
        runValidators: true,
      },
    );

    return res.status(200).json({
      message: "Expense updated successfully",
      expense,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// Delete an expense
export const deleteExpense = async (req, res) => {
  try {
    const group = await findGroup(req.params.id, req.user.id);
    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    const expense = await Expense.findOneAndDelete({
      _id: req.params.expenseId,
      group: group._id,
    });

    if (!expense) {
      return res.status(404).json({
        message: "Expense not found",
      });
    }

    return res.status(200).json({
      message: "Expense deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};
