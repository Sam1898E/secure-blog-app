import { Request, Response } from "express";
import speakeasy from "speakeasy";
import qrcode from "qrcode";
import pool from "../config/db";
import jwt from "jsonwebtoken";
import { registerUser, loginUser } from "../services/auth.service";

export async function registerUserController(req: Request, res: Response) {
  const { username, password, membership_level } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  try {
    const result = await registerUser(username, password, membership_level);
    return res.status(201).json(result);
  } catch (error: any) {
    return res.status(400).json({ message: error.message });
  }
}

export async function loginUserController(req: Request, res: Response) {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  try {
    const result = await loginUser(username, password);
    return res.status(200).json(result);
  } catch (error: any) {
    return res.status(401).json({ message: error.message });
  }
}

  
  export async function setupTOTP(req: Request, res: Response) {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
  
    try {
      const userResult = await pool.query("SELECT membership_level FROM users WHERE id = $1", [req.user.userId]);
      const membership = userResult.rows[0]?.membership_level;
  
      if (!["silver", "gold"].includes(membership)) {
        return res.status(403).json({ message: "2FA not required for this user" });
      }
  
      // Generate secret
      const secret = speakeasy.generateSecret({
        name: `SecureBlog (${req.user.userId})`,
        length: 20
      });
  
      console.log("otpauth URL:", secret.otpauth_url);
  
      // Save base32 secret in DB
      await pool.query("UPDATE users SET totp_secret = $1 WHERE id = $2", [
        secret.base32,
        req.user.userId
      ]);
  
      // Generate QR code
      const qrCode = await qrcode.toDataURL(secret.otpauth_url!);
  
      res.json({ qrCode });
  
    } catch (err) {
      console.error("QR generation error:", err);
      res.status(500).json({ message: "Failed to generate QR code" });
    }
  }

  export async function verifyTOTPCode(req: Request, res: Response) {
    const { code } = req.body;
  
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  
    const result = await pool.query("SELECT * FROM users WHERE id = $1", [req.user.userId]);
    const user = result.rows[0];
  
    if (!user?.totp_secret) {
      return res.status(400).json({ message: "No TOTP setup for user" });
    }
  
    const verified = speakeasy.totp.verify({
      secret: user.totp_secret,
      encoding: "base32",
      token: code,
      window: 1 // allow 30s leeway
    });
  
    if (!verified) {
      return res.status(401).json({ message: "Invalid or expired 2FA code" });
    }
  
    //Generate JWT now that 2FA is verified
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET as string,
      { expiresIn: "1h" }
    );
  
    return res.status(200).json({
      message: "2FA verified successfully",
      token,
      user: {
        id: user.id,
        username: user.username,
        membership_level: user.membership_level,
        role: user.role,
      }
    });
  }
  
  