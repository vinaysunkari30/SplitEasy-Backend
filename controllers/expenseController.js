import mongoose from "mongoose";

import Expense from "../models/Expense.js";
import Person from "../models/Person.js";

// Get all expenses
export const getExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find()
      .populate("paidBy", "name")
      .sort({ date: -1 });

    res.status(200).json(expenses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add an expense
export const addExpense = async (req, res) => {
  try {
    const { description, amount, paidBy } = req.body;

    if (!description.trim()) {
      return res.status(400).json({
        message: "Expense description is required",
      });
    }

    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({
        message: "Amount must be greater than 0",
      });
    }

    if (!paidBy || !mongoose.isValidObjectId(paidBy)) {
      return res.status(400).json({
        message: "A valid person ID is required.",
      });
    }

    const person = await Person.findById(paidBy);

    if (!person) {
      return res.status(400).json({
        message: "The selected person does not exist",
      });
    }

    const newExpense = await Expense.create({
      description: description.trim(),
      amount: Number(amount),
      paidBy: person._id,
    });

    const savedExpense = await newExpense.populate("paidBy", "name");

    res.status(201).json(savedExpense);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update an expense
export const updateExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const { description, amount, paidBy } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid expense ID",
      });
    }

    const expense = await Expense.findById(id);

    if (!expense) {
      return res.status(404).json({
        message: "Expense not found",
      });
    }

    const updates = {};

    if (description !== undefined) {
      if (typeof description !== "string" || !description.trim()) {
        return res.status(400).json({
          message: "Expense description is required",
        });
      }

      updates.description = description.trim();
    }

    if (amount !== undefined) {
      if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
        return res.status(400).json({
          message: "Amount must be greater than 0",
        });
      }

      updates.amount = Number(amount);
    }

    if (paidBy !== undefined) {
      if (!mongoose.isValidObjectId(paidBy)) {
        return res.status(400).json({
          message: "A valid person ID is required",
        });
      }

      const person = await Person.findById(paidBy);

      if (!person) {
        return res.status(400).json({
          message: "The selected person does not exist",
        });
      }

      updates.paidBy = person._id;
    }

    const updatedExpense = await Expense.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).populate("paidBy", "name");

    res.status(200).json(updatedExpense);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete an expense
export const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid expense ID.",
      });
    }

    const deletedExpense = await Expense.findByIdAndDelete(id);

    if (!deletedExpense) {
      return res.status(404).json({
        message: "Expense not found.",
      });
    }

    res.status(200).json({
      message: "Expense deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
