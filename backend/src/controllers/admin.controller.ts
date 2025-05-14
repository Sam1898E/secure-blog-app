import { Request, Response } from "express";
import pool from "../config/db";

//GET all users
export async function getAllUsers(req: Request, res: Response) {
  try {
    const result = await pool.query("SELECT id, username, role, membership_level FROM users");
    res.status(200).json(result.rows);
  } catch (err: any) {
    res.status(500).json({ message: "Failed to fetch users", error: err.message });
  }
}

//DELETE user
export async function deleteUser(req: Request, res: Response) {
  const userId = parseInt(req.params.id);

  if (isNaN(userId)) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  try {
    const result = await pool.query("DELETE FROM users WHERE id = $1", [userId]);

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ message: "User deleted successfully" });
  } catch (err: any) {
    res.status(500).json({ message: "Error deleting user", error: err.message });
  }
}

//PATCH user role
export async function updateUserRole(req: Request, res: Response) {
  const userId = parseInt(req.params.id);
  const { role } = req.body;

  if (!["user", "admin"].includes(role)) {
    return res.status(400).json({ message: "Invalid role" });
  }

  try {
    const result = await pool.query(
      `UPDATE users SET role = $1 WHERE id = $2 RETURNING id, username, role`,
      [role, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ message: "Role updated", user: result.rows[0] });
  } catch (err: any) {
    res.status(500).json({ message: "Error updating role", error: err.message });
  }
}

//DELETE any post
export async function adminDeletePost(req: Request, res: Response) {
  const postId = parseInt(req.params.id);

  try {
    const result = await pool.query("DELETE FROM posts WHERE id = $1", [postId]);

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Post not found" });
    }

    res.status(200).json({ message: "Post deleted by admin" });
  } catch (err: any) {
    res.status(500).json({ message: "Error deleting post", error: err.message });
  }
}

export async function getAllPostsAsAdmin(req: Request, res: Response) {
    try {
      const result = await pool.query(`
        SELECT posts.id, posts.title, posts.content, posts.image_url, posts.created_at,
               users.username, users.membership_level
        FROM posts
        JOIN users ON posts.user_id = users.id
        ORDER BY posts.created_at DESC
      `);
  
      res.status(200).json(result.rows);
    } catch (err: any) {
      res.status(500).json({ message: "Error fetching posts", error: err.message });
    }
  }
  