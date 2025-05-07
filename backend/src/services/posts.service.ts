import pool from "../config/db";

export async function createPost(userId: number, title: string, content: string, image_url?: string) {
  const result = await pool.query(
    `INSERT INTO posts (user_id, title, content, image_url)
     VALUES ($1, $2, $3, $4)
     RETURNING id, title, content, image_url, created_at`,
    [userId, title, content, image_url]
  );

  return result.rows[0];
}

export async function getAllPosts() {
    const result = await pool.query(
      `SELECT posts.id, posts.title, posts.content, posts.image_url, posts.created_at,
              users.username, users.membership_level
       FROM posts
       JOIN users ON posts.user_id = users.id
       ORDER BY posts.created_at DESC`
    );
  
    return result.rows;
  }
  
  export async function getPostsByUser(userId: number) {
    const result = await pool.query(
      `SELECT id, title, content, image_url, created_at
       FROM posts
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [userId]
    );
  
    return result.rows;
  }

  export async function deletePostById(postId: number, userId: number) {
    // First, check if the post exists and belongs to the user
    const check = await pool.query(
      `SELECT id FROM posts WHERE id = $1 AND user_id = $2`,
      [postId, userId]
    );
  
    if (check.rowCount === 0) {
      throw new Error("Post not found or unauthorized");
    }
  
    // If it exists, delete it
    await pool.query(`DELETE FROM posts WHERE id = $1`, [postId]);
  }
  
  export async function updatePostById(
    postId: number,
    userId: number,
    updates: { title?: string; content?: string; image_url?: string }
  ) {
    // Check ownership
    const check = await pool.query(
      `SELECT id FROM posts WHERE id = $1 AND user_id = $2`,
      [postId, userId]
    );
  
    if (check.rowCount === 0) {
      throw new Error("Post not found or unauthorized");
    }
  
    // Dynamically build SET clause ()
    const fields = [];
    const values = [];
    let index = 1;
  
    for (const key in updates) {
      if (updates[key as keyof typeof updates]) {
        fields.push(`${key} = $${index++}`);
        values.push(updates[key as keyof typeof updates]);
      }
    }
  
    if (fields.length === 0) return;
  
    values.push(postId); // final param for WHERE clause
  
    const query = `UPDATE posts SET ${fields.join(", ")} WHERE id = $${index} RETURNING *`;
  
    const result = await pool.query(query, values);
    return result.rows[0];
  }
  
  
