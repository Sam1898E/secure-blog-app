import express from "express";
import { handleCreatePost, handleGetAllPosts, handleGetMyPosts, handleCreatePostWithUpload, handleSearchPosts} from "../controllers/post.controller";
import { authMiddleware } from "../middleware/authMiddleware";


const router = express.Router();

router.post("/posts", authMiddleware, handleCreatePostWithUpload); 
router.get("/posts", handleGetAllPosts); // public
router.get("/posts/me", authMiddleware, handleGetMyPosts); // protected
router.get("/posts/search", handleSearchPosts);


export default router;
