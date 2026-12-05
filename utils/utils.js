import jwt from "jsonwebtoken";
import Group from "../models/group.js";

export const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

export const findGroup = async (groupId, ownerId) => {
  const group = await Group.findOne({
    _id: groupId,
    owner: ownerId,
  });

  return group
};
