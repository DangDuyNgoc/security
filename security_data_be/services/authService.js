import jwt from "jsonwebtoken";
import userModel from "../model/userModel.js";
import { comparePassword, hashedPassword } from "../helpers/auth.js";
import { resolvePermissionsFromRoles } from "../config/rolePermissions.js";

export const registerService = async (data) => {
  const { fullName, email, roles, password, phone } = data;

  if (!fullName || !email || !password || !roles || !phone) {
    throw new Error("All fields are required");
  }

  const exist = await userModel.findOne({ email });
  if (exist) throw new Error("User already exists");

  const hashed = await hashedPassword(password);
  if (!hashed) throw new Error("Error hashing password");

  const user = await userModel.create({
    fullName,
    email,
    roles,
    password: hashed,
    phone
  });

  return user;
};

export const loginService = async ({ email, password }) => {
  const user = await userModel.findOne({ email }).select("+password");
  if (!user) throw new Error("User not found");

  if (user.status !== "active") throw new Error("Account not active");

  const valid = await comparePassword(password, user.password);
  if (!valid) throw new Error("Invalid password");

  const permissions = resolvePermissionsFromRoles(user.roles);

  const accessToken = jwt.sign(
    { userId: user._id, permissions },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: "4h" }
  );

  const refreshToken = jwt.sign(
    { userId: user._id },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: "7d" }
  );

  await user.save();

  return { user, accessToken, refreshToken };
};

export const refreshTokenService = async (refreshToken) => {
  const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);

  const user = await userModel.findById(decoded.userId);

  if (!user || user.status !== "active") {
    throw new Error("User invalid");
  }

  const permissions = resolvePermissionsFromRoles(user.roles);

  const newAccessToken = jwt.sign(
    { userId: user._id, permissions },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: "15m" }
  );

  return newAccessToken;
};

export const logoutService = async (refreshToken) => {
  const user = await userModel.findOne({ refreshToken });
  if (user) {
    user.refreshToken = null;
    await user.save();
  }
};
