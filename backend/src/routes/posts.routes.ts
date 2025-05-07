import express from "express";
import { handleCreatePost, handleGetAllPosts, handleGetMyPosts} from "../controllers/post.controller";
import { authMiddleware } from "../middleware/authMiddleware";


const router = express.Router();

router.post("/posts", authMiddleware, handleCreatePost);
router.get("/posts", handleGetAllPosts); // public
router.get("/posts/me", authMiddleware, handleGetMyPosts); // protected

export default router;
