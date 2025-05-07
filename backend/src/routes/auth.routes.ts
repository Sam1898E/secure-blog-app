import express from "express";
import { authUser } from "../controllers/auth.controller"; 
import { authMiddleware } from "../middleware/authMiddleware";
import { getCurrentUser } from "../controllers/user.controller";
import { handleDeletePost } from "../controllers/post.controller"; // Import the delete post controller
import { handleUpdatePost } from "../controllers/post.controller"; // Import the update post controller
import { setupTOTP, verifyTOTPCode } from "../controllers/auth.controller"; // Import the TOTP controllers


const router = express.Router();

//type check console.log("typeof authUser:", typeof authUser);

router.post("/auth", authUser); 
router.get("/me", authMiddleware, getCurrentUser);
router.delete("/posts/:id", authMiddleware, handleDeletePost);
router.patch("/posts/:id", authMiddleware, handleUpdatePost);
router.post("/setup-2fa", authMiddleware, setupTOTP);
router.post("/verify-2fa", authMiddleware, verifyTOTPCode);

export default router;
