import { Request, Response } from "express";
import { createPost, getAllPosts, getPostsByUser, deletePostById, updatePostById } from "../services/posts.service";
import { validateAndSanitizePostInput } from "../utils/validatePostInput";
import multer from "multer";
import path from "path";
import fs from "fs";
import pool from "../config/db";
// Post Handlers 

export async function handleCreatePost(req: Request, res: Response) {
  const { errors, cleaned } = validateAndSanitizePostInput(req.body);
  if (errors.length) return res.status(400).json({ message: "Validation failed", errors });

  const { title, content, image_url } = cleaned;

  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  if (!title) return res.status(400).json({ message: "Title is required" });

  try {
    const post = await createPost(req.user.userId, title, content ?? "", image_url);
    return res.status(201).json({ message: "Post created", post });
  } catch (error: any) {
    return res.status(500).json({ message: "Error creating post", error: error.message });
  }
}

export async function handleGetAllPosts(req: Request, res: Response) {
  try {
    const posts = await getAllPosts();
    return res.status(200).json(posts);
  } catch (error: any) {
    return res.status(500).json({ message: "Error fetching posts", error: error.message });
  }
}

export async function handleGetMyPosts(req: Request, res: Response) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });

  try {
    const posts = await getPostsByUser(req.user.userId);
    return res.status(200).json(posts);
  } catch (error: any) {
    return res.status(500).json({ message: "Error fetching your posts", error: error.message });
  }
}

export async function handleDeletePost(req: Request, res: Response) {
  const postId = parseInt(req.params.id);
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  if (isNaN(postId)) return res.status(400).json({ message: "Invalid post ID" });

  try {
    await deletePostById(postId, req.user.userId);
    return res.status(200).json({ message: "Post deleted" });
  } catch (error: any) {
    return res.status(403).json({ message: error.message });
  }
}

export async function handleUpdatePost(req: Request, res: Response) {
  const postId = parseInt(req.params.id);
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  if (isNaN(postId)) return res.status(400).json({ message: "Invalid post ID" });

  const { errors, cleaned } = validateAndSanitizePostInput(req.body);
  if (errors.length) return res.status(400).json({ message: "Validation failed", errors });

  const { title, content, image_url } = cleaned;

  try {
    const updated = await updatePostById(postId, req.user.userId, { title, content, image_url });
    if (!updated) return res.status(400).json({ message: "No fields provided for update" });

    return res.status(200).json({ message: "Post updated", post: updated });
  } catch (error: any) {
    return res.status(403).json({ message: error.message });
  }
}

//-------Image Upload 
const upload = multer({
  dest: "uploads/",
  limits: { fileSize: 2 * 1024 * 1024 }, //2MB max
  fileFilter: (req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/gif"];
    if (!allowed.includes(file.mimetype)) {
      return cb(new Error("Only image files are allowed"));
    }
    cb(null, true);
  }
});

//combine multer + controller
export const handleCreatePostWithUpload = [
  upload.single("image"),
  async (req: Request, res: Response) => {
    const { title, content } = req.body;

    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    if (!title) return res.status(400).json({ message: "Title is required" });

    //Get membership level from db
    const result = await pool.query("SELECT membership_level FROM users WHERE id = $1", [req.user.userId]);
    const level = result.rows[0]?.membership_level;

    if (!level) {
      return res.status(403).json({ message: "Membership level not found" });
    }

    //Bronze: not allowed to post
    if (level === "bronze") {
      return res.status(403).json({ message: "Bronze users cannot create posts" });
    }

    //Silver: can post but no images
    if (level === "silver" && req.file) {
      return res.status(403).json({ message: "Silver users cannot upload images" });
    }

    //Gold: allowed to post and upload images
    let image_url = "";
    if (req.file) {
      const ext = path.extname(req.file.originalname);
      const newPath = `${req.file.path}${ext}`;
      fs.renameSync(req.file.path, newPath);
      image_url = `${req.file.filename}${ext}`;
    }

    try {
      const post = await createPost(req.user.userId, title, content ?? "", image_url);
      return res.status(201).json({ message: "Post created", post });
    } catch (error: any) {
      return res.status(500).json({ message: "Error creating post", error: error.message });
    }
  }
];


export async function handleSearchPosts(req: Request, res: Response) {
  const query = req.query.query?.toString().trim() || "";

  if (!query) return res.status(400).json({ message: "Search query is required" });

  try {
    //Prevent SQL stuff- parameterized query
    const result = await pool.query(
      `SELECT * FROM posts WHERE title ILIKE $1 OR content ILIKE $1`,
      [`%${query}%`]
    );

    res.json(result.rows);
  } catch (err: any) {
    res.status(500).json({ message: "Error searching posts", error: err.message });
  }
}

