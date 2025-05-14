import request from "supertest";
import app from "../src/app";
import pool from "../src/config/db";

jest.mock("../src/config/db");

describe("Minimal Auth Route", () => {
  afterEach(() => jest.clearAllMocks());

  it("registers a user", async () => {
    const mockClient = {
      query: jest.fn(),
      release: jest.fn(),
    };

    (pool.connect as jest.Mock).mockResolvedValue(mockClient);

    mockClient.query.mockResolvedValueOnce({ rows: [] }); //No existing user
    mockClient.query.mockResolvedValueOnce({
      rows: [{
        id: 1,
        username: "user",
        role: "user",
        membership_level: "bronze",
        created_at: new Date()
      }]
    });

    const res = await request(app).post("/api/register").send({
      username: "user",
      password: "StrongPass1!",
    });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("token");
    expect(res.body.user.username).toBe("user");
  });

  it("logs in a user with correct credentials", async () => {
    const mockClient = {
      query: jest.fn(),
      release: jest.fn(),
    };

    (pool.connect as jest.Mock).mockResolvedValue(mockClient);

    const hashedPassword = await require("bcrypt").hash("StrongPass1!", 10);

    mockClient.query.mockResolvedValueOnce({
      rows: [
        {
          id: 1,
          username: "user",
          password: hashedPassword,
          membership_level: "bronze",
          role: "user",
        },
      ],
    });

    const res = await request(app).post("/api/login").send({
      username: "user",
      password: "StrongPass1!",
    });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("token");
    expect(res.body.user.username).toBe("user");
  });

  it("fails to register with a duplicate username", async () => {
    const mockClient = {
      query: jest.fn(),
      release: jest.fn(),
    };

    (pool.connect as jest.Mock).mockResolvedValue(mockClient);

    mockClient.query.mockResolvedValueOnce({
      rows: [{ username: "existinguser" }],
    });

    const res = await request(app).post("/api/register").send({
      username: "existinguser",
      password: "StrongPass1!",
    });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/already exists/i);
  });

  it("fails to register with a weak password", async () => {
    const mockClient = {
      query: jest.fn(),
      release: jest.fn(),
    };

    (pool.connect as jest.Mock).mockResolvedValue(mockClient);

    mockClient.query.mockResolvedValueOnce({ rows: [] }); //No existing user

    const res = await request(app).post("/api/register").send({
      username: "weakuser",
      password: "123", //too weak
    });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/Password must include/i);
  });

  it("fails login with incorrect password", async () => {
    const mockClient = {
      query: jest.fn(),
      release: jest.fn(),
    };

    (pool.connect as jest.Mock).mockResolvedValue(mockClient);

    const bcrypt = require("bcrypt");
    const hashed = await bcrypt.hash("CorrectPass1!", 10);

    mockClient.query.mockResolvedValueOnce({
      rows: [{ username: "user", password: hashed }],
    });

    const res = await request(app).post("/api/login").send({
      username: "user",
      password: "WrongPassword!",
    });

    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/invalid/i);
  });
});
