// src/services/auth.service.ts
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../config/db";
import dotenv from "dotenv";

dotenv.config();

const SALT_ROUNDS = 10;

export async function registerOrLoginUser(
    username: string,
    password: string,
    membership_level?: string
  ) {
    const client = await pool.connect();
    try {
      const result = await client.query("SELECT * FROM users WHERE username = $1", [username]);
      const user = result.rows[0];
  
      // LOGIN FLOW
      if (user) {
        const match = await bcrypt.compare(password, user.password);
        if (!match) throw new Error("Invalid username or password");

        
        const requires2FA = ["silver", "gold"].includes(user.membership_level);

        if (requires2FA) {
            const tempToken = jwt.sign(
              { userId: user.id, role: user.role },
              process.env.JWT_SECRET as string,
              { expiresIn: "5m" } // temporary token
            );
          
            if (!user.totp_secret) {
              return {
                message: "2FA setup required",
                requires2FASetup: true,
                tempToken
              };
            }
          
            return {
              message: "2FA required",
              requires2FA: true,
              tempToken
            };
          }
          


        const token = jwt.sign(
          { userId: user.id, role: user.role },
          process.env.JWT_SECRET as string,
          { expiresIn: "1h" }
        );
  
        return { message: "Login successful", token, user };
      }
  
      // REGISTRATION FLOW
      const allowedLevels = ["bronze", "silver", "gold"];
      const level = membership_level && allowedLevels.includes(membership_level)
      ? membership_level
      : "bronze";

      const hashed = await bcrypt.hash(password, 10);
  
      const insert = await client.query(
        `INSERT INTO users (username, password, membership_level, role)
         VALUES ($1, $2, $3, $4)
         RETURNING id, username, role, membership_level, created_at`,
        [username, hashed, level, "user"]
      );
  
      const newUser = insert.rows[0];
      const token = jwt.sign(
        { userId: newUser.id, role: newUser.role },
        process.env.JWT_SECRET as string,
        { expiresIn: "1h" }
      );
  
      return { message: "User registered", token, user: newUser };
    } finally {
      client.release();
    }
  }
  