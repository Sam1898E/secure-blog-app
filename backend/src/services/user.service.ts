import pool from "../config/db";

export async function upgradeMembership(
    userId: number,
    newLevel: "silver" | "gold",
    paymentToken?: string // for real payments later
  ) {
    // Fetch current user
    const result = await pool.query("SELECT membership_level FROM users WHERE id = $1", [userId]);
    const current = result.rows[0];
  
    if (!current) throw new Error("User not found");
  
    const currentLevel = current.membership_level;
  
    // Prevent downgrade or same-level updates
    const levels = ["bronze", "silver", "gold"];
    const currentIndex = levels.indexOf(currentLevel);
    const newIndex = levels.indexOf(newLevel);
  
    if (newIndex <= currentIndex) {
      throw new Error("Cannot downgrade or reselect current level");
    }
  
    // Mock payment check (in real app: verify `paymentToken` with Stripe)
    if (!paymentToken || paymentToken.length !== 16) {
        throw new Error("Payment failed: card number must be 16 digits");
      }
      
  
    // Upgrade in DB
    const update = await pool.query(
      `UPDATE users SET membership_level = $1 WHERE id = $2 RETURNING id, username, membership_level, role`,
      [newLevel, userId]
    );
  
    return update.rows[0];
  }
  