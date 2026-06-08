import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const authMiddleware = async (req, res, next) => {
  try {
    // Get token from header
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      // Temporarily bypass auth — find or create a real guest user in DB
      const guestPhone = "9999999999";
      let guestUser = await User.findOne({ phone: guestPhone });
      if (!guestUser) {
        guestUser = await User.create({
          name: "Guest User",
          phone: guestPhone,
          city: "Indore",
          role: "user",
          authMethod: "otp",
          isPhoneVerified: true,
        });
        console.log("✅ Created guest user in DB:", guestUser._id);
      }
      req.user = guestUser;
      return next();
    }

    // Verify token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "your-secret-key",
    );

    // Find user and attach to request
    const user = await User.findById(decoded.userId);

    if (!user) {
      req.user = { _id: decoded.userId, role: "user", name: "Guest User" };
      return next();
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Invalid token",
      });
    }

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token expired",
      });
    }

    res.status(500).json({
      success: false,
      message: "Authentication error",
      error: error.message,
    });
  }
};

// Role-based authorization middleware
export const checkRole = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      // Check if user is authenticated
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      // Check if user has required role
      if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: `Access denied. Required role: ${allowedRoles.join(" or ")}`,
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Authorization error",
        error: error.message,
      });
    }
  };
};
