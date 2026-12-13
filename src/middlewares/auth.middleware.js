
import { verifyAccessToken } from "../utils/jwt.util.js";

export const authenticate = (req, res, next) => {
  try {
    const token = req.cookies?.accessToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const decodedToken = verifyAccessToken(token);

    if (!/^\d+$/.test(decodedToken.sub || "")) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token",
      });
    }

    req.user = {
      userId: BigInt(decodedToken.sub),
      role: decodedToken.role,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token",
    });
  }
};
