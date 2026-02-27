import express from "express";
import { authMiddleware } from "../middleware/authMiddleware";
import { adminMiddleware } from "../middleware/adminMiddleware";
import {
  getAllUsers,
  updateUserRole,
  adminDeletePost,
  getAllPostsAsAdmin,
  deleteUser
} from "../controllers/admin.controller";

const router = express.Router();

router.use(authMiddleware, adminMiddleware); 

router.get("/users", getAllUsers);
router.patch("/users/:id/role", updateUserRole);
router.delete("/posts/:id", adminDeletePost);
router.get("/posts", getAllPostsAsAdmin); 
router.delete("/users/:id", deleteUser); 

export default router;
