
import jwt from "jsonwebtoken";
import env from "../config/env.js";

export const generateAccessToken = (user) => {
  return jwt.sign(
    {
      role: user.role.roleName,
    },
    env.JWT_SECRET,
    {
      subject: user.userId.toString(),
      expiresIn: env.JWT_EXPIRES_IN,
    }
  );
};

export const verifyAccessToken = (token) => {
  return jwt.verify(token, env.JWT_SECRET);
};
