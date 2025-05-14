import request from "supertest";
import app from "../src/app";
import pool from "../src/config/db";
import jwt from "jsonwebtoken";

jest.mock("../src/config/db");

describe("Post Routes", () => {
  afterEach(() => jest.clearAllMocks());

  it("creates a post with title and content", async () => {
    const mockQuery = pool.query as unknown as jest.Mock;

    //Mock result of INSERT INTO posts
    mockQuery.mockResolvedValueOnce({
      rows: [{
        id: 1,
        title: "My First Post",
        content: "This is a test post.",
        image_url: null,
        created_at: new Date()
      }]
    });

    const token = jwt.sign({ userId: 1, role: "user" }, process.env.JWT_SECRET as string);

    const res = await request(app)
      .post("/api/posts")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "My First Post",
        content: "This is a test post."
      });

    expect(res.status).toBe(201);
    expect(res.body.post).toHaveProperty("title", "My First Post");
    expect(res.body.post).toHaveProperty("content", "This is a test post.");
  });
});
