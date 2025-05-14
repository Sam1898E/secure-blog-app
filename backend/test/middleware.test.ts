import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { authMiddleware } from "../src/middleware/authMiddleware";
import { adminMiddleware } from "../src/middleware/adminMiddleware";

describe("Middleware", () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let next: jest.Mock;

  beforeEach(() => {
    req = {
      headers: {}
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    next = jest.fn();
  });

  describe("authMiddleware", () => {
  it("allows valid JWT", () => {
    const token = jwt.sign({ userId: 1, role: "user" }, process.env.JWT_SECRET as string);
    req.headers = { authorization: `Bearer ${token}` };

    authMiddleware(req as Request, res as Response, next);

    expect(next).toHaveBeenCalled();
    expect((req as Request).user).toMatchObject({ userId: 1, role: "user" });
  });

  it("blocks missing/invalid token", () => {
    req.headers = {}; // no token

    authMiddleware(req as Request, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Missing or invalid authorization header" 
    });
  });
});

describe("adminMiddleware", () => {
  it("allows admin role", () => {
    req.user = { userId: 1, role: "admin" };

    adminMiddleware(req as Request, res as Response, next);

    expect(next).toHaveBeenCalled();
  });

  it("blocks non-admin user", () => {
    req.user = { userId: 1, role: "user" };

    adminMiddleware(req as Request, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({
      message: "Access denied: admin only" 
    });
  });
});
});

