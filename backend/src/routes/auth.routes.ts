import express from "express";
import { registerUserController, loginUserController } from "../controllers/auth.controller"; 
import { authMiddleware } from "../middleware/authMiddleware";
import { getCurrentUser, saveGraphicalPassword, verifyGraphicalPassword} from "../controllers/user.controller";
import { handleDeletePost } from "../controllers/post.controller"; 
import { handleUpdatePost } from "../controllers/post.controller"; 
import { setupTOTP, verifyTOTPCode } from "../controllers/auth.controller"; 
import { authLimiter } from "../middleware/rateLimiter";


const router = express.Router();

//type check console.log("typeof authUser:", typeof authUser);

router.post("/register", authLimiter, registerUserController);
router.post("/login", authLimiter, loginUserController); 
router.get("/me", authMiddleware, getCurrentUser);
router.delete("/posts/:id", authMiddleware, handleDeletePost);
router.patch("/posts/:id", authMiddleware, handleUpdatePost);
router.post("/setup-2fa", authMiddleware, setupTOTP);
router.post("/verify-2fa", authMiddleware, verifyTOTPCode);
router.post("/users/graphical-password", authMiddleware, saveGraphicalPassword);
router.post("/users/verify-graphical-password", verifyGraphicalPassword);


export default router;
