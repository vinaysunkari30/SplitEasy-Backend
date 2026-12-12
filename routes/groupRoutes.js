import express from "express";
import {
  createGroup,
  getGroups,
  updateGroup,
  deleteGroup,
  getSettlements,
} from "../controllers/groupController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", getGroups);
router.post("/", createGroup);
router.get("/:id/settlements", getSettlements);
router.put("/:id", updateGroup);
router.delete("/:id", deleteGroup);

export default router;
