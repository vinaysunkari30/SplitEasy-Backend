import Group from "../models/group.js";
import Expense from "../models/expense.js";
import { findGroup, calculateSettlements } from "../utils/utils.js";

// Get all groups
export const getGroups = async (req, res) => {
  try {
    const groups = await Group.find({
      owner: req.user.id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({ groups });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// Create Group
export const createGroup = async (req, res) => {
  try {
    const { name, members, category, imageUrl } = req.body;

    if (!name?.trim() || !category?.trim() || !Array.isArray(members)) {
      return res.status(400).json({
        message: "Name, category and members are required.",
      });
    }

    const group = await Group.create({
      name,
      members,
      category,
      imageUrl: imageUrl || "",
      owner: req.user.id,
    });

    return res.status(201).json({
      message: "Group created successfully.",
      group,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// Update Group
export const updateGroup = async (req, res) => {
  try {
    const { name, category, imageUrl, members } = req.body;
    if (
      name === undefined &&
      category === undefined &&
      imageUrl === undefined &&
      members === undefined
    ) {
      return res.status(400).json({
        message: "Provide group details to update",
      });
    }

    const group = await findGroup(req.params.id, req.user.id);
    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          message: "Group name cannot be empty",
        });
      }
      group.name = name.trim();
    }

    if (category !== undefined) {
      if (typeof category !== "string" || !category.trim()) {
        return res.status(400).json({
          message: "Category cannot be empty",
        });
      }
      group.category = category.trim();
    }

    if (imageUrl !== undefined) {
      if (typeof imageUrl !== "string") {
        return res.status(400).json({
          message: "Invalid image URL",
        });
      }
      group.imageUrl = imageUrl.trim();
    }

    if (members !== undefined) {
      const uniqueMembers = members.map((member) => member.trim());
      group.members = uniqueMembers;
    }

    await group.save();

    return res.status(200).json({
      message: "Group updated successfully",
      group,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// Delete Group
export const deleteGroup = async (req, res) => {
  try {
    const group = await findGroup(req.params.id, req.user.id);

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    await Expense.deleteMany({
      group: group._id,
    });

    await group.deleteOne();

    return res.status(200).json({
      message: "Group and its expenses deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// Get Settlements
export const getSettlements = async (req, res) => {
  try {
    const group = await findGroup(req.params.id, req.user.id);

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    const expenses = await Expense.find({
      group: group._id,
    });

    const settlements = calculateSettlements(group.members, expenses);

    return res.status(200).json(settlements);
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};
