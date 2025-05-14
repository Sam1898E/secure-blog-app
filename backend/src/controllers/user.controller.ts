import { Request, Response } from "express";
import pool from "../config/db";
import { upgradeMembership } from "../services/user.service";
import jwt from "jsonwebtoken";

export async function getCurrentUser(req: Request, res: Response) {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const userId = req.user.userId;

  try {
    const result = await pool.query(
      "SELECT id, username, membership_level, role, created_at FROM users WHERE id = $1",
      [userId]
    );

    const user = result.rows[0];
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
}

export async function handleUpgradeMembership(req: Request, res: Response) {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const { level, card_number, expiry, cvv } = req.body;

  if (!["silver", "gold"].includes(level)) {
    return res.status(400).json({ message: "Invalid membership level" });
  }

  //Mock stuff
  if (!/^\d{16}$/.test(card_number)) {
    return res.status(400).json({ message: "Card number must be exactly 16 digits" });
  }
  
  if (!/^\d{3,4}$/.test(cvv)) {
    return res.status(400).json({ message: "CVV must be 3 or 4 digits" });
  }
  

  try {
    const user = await upgradeMembership(req.user.userId, level, card_number); //card number as token
    return res.status(200).json({ message: "Membership upgraded", user });
  } catch (error: any) {
    return res.status(400).json({ message: error.message });
  }
}

