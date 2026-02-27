import rateLimit from "express-rate-limit";

//API rate limit
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, //15 minutes!!!
  max: 100, 
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests, please try again later" }
});

// Stricter limit for login or register
export const authLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,  //1Minute!!!
  max: 5, 
  message: { message: "Too many login attempts. Please wait and try again" }
});