import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../config/db";
import dotenv from "dotenv";

dotenv.config();

const SALT_ROUNDS = 10;
//
export const DUMMY_PASSWORD_HASH = "$2b$10$TzQ6T7VK7t9i5aM2MeARquJvOdwT2zF.RQX2ziHO93V3PYzLfhAYi"; //fake hash "FakePass123!"


const JWT_SECRET = process.env.JWT_SECRET as string;

function isPasswordStrong(password: string): boolean {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[\W_]/.test(password)
  );
}


export async function registerUser(username: string, password: string, membership_level?: string) {
  const client = await pool.connect();
  try {
    const existing = await client.query("SELECT * FROM users WHERE username = $1", [username]);
    if (existing.rows.length > 0) {
      throw new Error("User already exists");
    }

    if (!/^[a-zA-Z0-9_]{3,30}$/.test(username)) {
  throw new Error("Username must be 3–30 characters and contain only letters, numbers, or underscores.");
}


    const allowedLevels = ["bronze", "silver", "gold"];
    const level = membership_level && allowedLevels.includes(membership_level)
      ? membership_level
      : "bronze";

    if (!isPasswordStrong(password)) {
  throw new Error("Password must include uppercase, lowercase, number, and symbol, and be at least 8 characters.");
}


    const hashed = await bcrypt.hash(password, SALT_ROUNDS);

    const insert = await client.query(
      `INSERT INTO users (username, password, membership_level, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, username, role, membership_level, created_at`,
      [username, hashed, level, "user"]
    );

    const newUser = insert.rows[0];
    const token = jwt.sign(
      { userId: newUser.id, role: newUser.role },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    return { message: "User registered", token, user: newUser };
  } finally {
    client.release();
  }
}

export async function loginUser(username: string, password: string) {
  const client = await pool.connect();
  try {
    const result = await client.query("SELECT * FROM users WHERE username = $1", [username]);
    const user = result.rows[0];

    //Always perform bcrypt comparison, even if user is not found - Account ENUM-----
    const storedHash = user?.password || DUMMY_PASSWORD_HASH;
    const match = await bcrypt.compare(password, storedHash);


    if (!user || !match) {
      throw new Error("Invalid username or password");
    }

    const requires2FA = ["silver", "gold"].includes(user.membership_level);

    if (requires2FA) {
      const tempToken = jwt.sign(
        { userId: user.id, role: user.role },
        JWT_SECRET,
        { expiresIn: "5m" }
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
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    return { message: "Login successful", token, user };
  } finally {
    client.release();
  }
}

