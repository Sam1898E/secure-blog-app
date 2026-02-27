// scripts/seedAdmin.ts
import bcrypt from "bcrypt";
import dotenv from "dotenv";
import pool from "./src/config/db";

dotenv.config();

const seedAdminUser = async () => {
  const username = "admin";
  const plainPassword = "Admin@123!";
  const membership_level = "gold";
  const role = "admin";

  const hashedPassword = await bcrypt.hash(plainPassword, 10);

  try {
    const existing = await pool.query("SELECT * FROM users WHERE username = $1", [username]);
    if (existing.rows.length > 0) {
      console.log("Admin user already exists.");
      return;
    }

    await pool.query(
      `INSERT INTO users (username, password, role, membership_level)
       VALUES ($1, $2, $3, $4)`,
      [username, hashedPassword, role, membership_level]
    );

    console.log(`✅ Admin user created:
    Username: ${username}
    Password: ${plainPassword}
    Role: ${role}`);
  } catch (err) {
    console.error("❌ Failed to create admin user:", err);
  } finally {
    await pool.end();
  }
};

seedAdminUser();
