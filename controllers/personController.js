import mongoose from "mongoose";

import Person from "../models/person.js";
import Expense from "../models/expense.js";

// Get all people
export const getPeople = async (req, res) => {
  try {
    const people = await Person.find();

    res.status(200).json(people);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add a person
export const addPerson = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Person name is required.",
      });
    }

    const existingPerson = await Person.findOne({
      name: { $regex: `^${name.trim()}$`, $options: "i" },
    });

    if (existingPerson) {
      return res.status(400).json({
        message: "A person with this name already exists",
      });
    }

    const newPerson = await Person.create({
      name: name.trim(),
    });

    res.status(201).json(newPerson);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete a person and their expenses
export const deletePerson = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid person ID",
      });
    }

    const person = await Person.findById(id);

    if (!person) {
      return res.status(404).json({
        message: "Person not found",
      });
    }

    await Expense.deleteMany({ paidBy: person._id });

    await Person.findByIdAndDelete(id);

    res.status(200).json({
      message: "Person and their expenses deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
