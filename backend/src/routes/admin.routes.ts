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

router.get("/admin/users", getAllUsers);
router.patch("/admin/users/:id/role", updateUserRole);
router.delete("/admin/posts/:id", adminDeletePost);
router.get("/admin/posts", getAllPostsAsAdmin); // Get all posts as admin)

export default router;
