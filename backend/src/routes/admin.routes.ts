import express from "express";
import { authMiddleware } from "../middleware/authMiddleware";
import { adminMiddleware } from "../middleware/adminMiddleware";
import {
  getAllUsers,
  updateUserRole,
  adminDeletePost,
  getAllPostsAsAdmin
} from "../controllers/admin.controller";

const router = express.Router();

router.use(authMiddleware, adminMiddleware); // protect all admin routes

router.get("/users", getAllUsers);
router.patch("/users/:id/role", updateUserRole);
router.delete("/posts/:id", adminDeletePost);
router.get("/posts", getAllPostsAsAdmin); // Get all posts as admin)

export default router;
