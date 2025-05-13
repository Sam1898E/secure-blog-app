import express from "express";
import helmet from "helmet";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import csrf from "csurf";


import "./config/db"; 
import authRoutes from "./routes/auth.routes"; 
import postsRoutes from "./routes/posts.routes";
import userRoutes from "./routes/user.routes"; 
import adminRoutes from "./routes/admin.routes"; 
import { apiLimiter, authLimiter } from "./middleware/rateLimiter";

import path from "path"; 


dotenv.config();

const app = express();


app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'"],
          styleSrc: ["'self'", "'unsafe-inline'", "https:"],
          imgSrc: ["'self'", "http://localhost:5342", "data:"],
          connectSrc: ["'self'", "http://localhost:5342"],
          objectSrc: ["'none'"],
          upgradeInsecureRequests: [],
        },
      },
    })
  );

  app.use((req, res, next) => {
  res.on("finish", () => {
    const csp = res.getHeader("Content-Security-Policy");
    if (csp) {
      console.log("CSP Header:", csp);
    }
  });
  next();
});

  
app.use(cors({origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json());
app.use("/api", authRoutes); //means routes will be under /api/*
app.use("/auth", authRoutes); 
app.use("/api", postsRoutes); //means routes will be under /posts/*
app.use("/api", userRoutes);
app.use("/api/admin", adminRoutes);
app.use(
    "/uploads",
    (req, res, next) => {
      res.header("Access-Control-Allow-Origin", "*"); 
      next();
    },
    express.static(path.join(__dirname, "..", "uploads"))
  );
  
console.log("authRoutes type:", typeof authRoutes);

export default app;
