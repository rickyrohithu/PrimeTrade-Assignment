import jwt from "jsonwebtoken";
import dbConnect from "@/lib/db";
import User from "@/models/User";

const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key-change-me";

export async function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "1d" });
}

export async function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

/**
 * Checks authentication for Next.js route handlers.
 * Expects 'Authorization: Bearer <token>' header or a cookie.
 * Returns the User object if authenticated, otherwise returns null.
 */
export async function getAuthUser(req) {
  try {
    const authHeader = req.headers.get("authorization");
    let token = null;

    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1];
    } else {
      // Fallback: check for cookies (useful for frontend page authentication)
      const cookieHeader = req.headers.get("cookie");
      if (cookieHeader) {
        const cookies = Object.fromEntries(
          cookieHeader.split("; ").map((c) => c.split("="))
        );
        token = cookies["token"];
      }
    }

    if (!token) {
      return null;
    }

    const decoded = await verifyToken(token);
    if (!decoded) {
      return null;
    }

    await dbConnect();
    const user = await User.findById(decoded.id).select("-password");
    return user;
  } catch (error) {
    console.error("Auth validation error:", error);
    return null;
  }
}
