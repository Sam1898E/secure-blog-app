import { Request, Response } from "express";
import { createPost, getAllPosts, getPostsByUser, deletePostById, updatePostById } from "../services/posts.service";
import { validateAndSanitizePostInput } from "../utils/validatePostInput";
export async function handleCreatePost(req: Request, res: Response) {
  const { errors, cleaned } = validateAndSanitizePostInput(req.body);

if (errors.length) {
  return res.status(400).json({ message: "Validation failed", errors });
}

const { title, content, image_url } = cleaned;

  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  if (!title) {
    return res.status(400).json({ message: "Title is required" });
  }

  try {
    const post = await createPost(req.user.userId, title, content ??"", image_url);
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
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const posts = await getPostsByUser(req.user.userId);
    return res.status(200).json(posts);
  } catch (error: any) {
    return res.status(500).json({ message: "Error fetching your posts", error: error.message });
  }
}

export async function handleDeletePost(req: Request, res: Response) {
  const postId = parseInt(req.params.id);

  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  if (isNaN(postId)) {
    return res.status(400).json({ message: "Invalid post ID" });
  }

  try {
    await deletePostById(postId, req.user.userId);
    return res.status(200).json({ message: "Post deleted" });
  } catch (error: any) {
    return res.status(403).json({ message: error.message });
  }
}

export async function handleUpdatePost(req: Request, res: Response) {
  const postId = parseInt(req.params.id);

  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  if (isNaN(postId)) {
    return res.status(400).json({ message: "Invalid post ID" });
  }

  const { errors, cleaned } = validateAndSanitizePostInput(req.body);

  if (errors.length) {
    return res.status(400).json({ message: "Validation failed", errors });
  }

  const { title, content, image_url } = cleaned;

  try {
    const updated = await updatePostById(postId, req.user.userId, { title, content, image_url });

    if (!updated) {
      return res.status(400).json({ message: "No fields provided for update" });
    }

    return res.status(200).json({ message: "Post updated", post: updated });
  } catch (error: any) {
    return res.status(403).json({ message: error.message });
  }
}
