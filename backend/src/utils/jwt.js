import jwt from "jsonwebtoken";
const { JWT_SECRET } = process.env;

export const signToken = (userId) =>
  jwt.sign({ uid: userId }, JWT_SECRET, { expiresIn: "7d" });

export const verifyToken = (token) =>
  jwt.verify(token, JWT_SECRET);
