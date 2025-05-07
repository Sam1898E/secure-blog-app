import express from "express";
import helmet from "helmet";
import cors from "cors";
import dotenv from "dotenv";
import "./config/db"; // Import the database connection
import authRoutes from "./routes/auth.routes"; // Import your routes
import postsRoutes from "./routes/posts.routes";
import userRoutes from "./routes/user.routes"; // Import your routes
import adminRoutes from "./routes/admin.routes"; // Import your routes


dotenv.config();

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use("/api", authRoutes); //means routes will be under /api/*
app.use("/auth", authRoutes); 
app.use("/api", postsRoutes); //means routes will be under /posts/*
app.use("/api", userRoutes);
app.use("/api/admin", adminRoutes);

console.log("authRoutes type:", typeof authRoutes);

export default app;
