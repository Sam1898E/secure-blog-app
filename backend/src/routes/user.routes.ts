import express from "express";
import { authMiddleware } from "../middleware/authMiddleware";
import { handleUpgradeMembership } from "../controllers/user.controller";

const router = express.Router();

router.patch("/membership", authMiddleware, handleUpgradeMembership);

export default router;
