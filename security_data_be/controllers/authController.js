import {
  registerService,
  loginService,
  refreshTokenService,
  logoutService
} from "../services/authService.js";
import auditService from "../services/auditService.js";

export const registerController = async (req, res) => {
  try {
    const user = await registerService(req.body);
    res.status(201).json({
      success: true,
      message: "User registered",
      user
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

export const loginController = async (req, res) => {
  try {
    const { user, accessToken, refreshToken } = await loginService(req.body);

    const isProd = process.env.NODE_ENV === "production";

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      maxAge: 4 * 60 * 60 * 1000
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.json({
      success: true,
      user: {
        id: user._id,
        fullName: user.fullName,
        roles: user.roles,
        permissions: user.permissions
      },
      accessToken
    });

    await auditService.logAction({
      action: "LOGIN_SUCCESS",
      modifyBy: user._id,
      description: `User ${user.fullName} logged in successfully`
    });
  } catch (err) {
    console.error("Login error:", err.message);
    res.status(401).json({
      success: false,
      message: err.message
    });
  }
};

export const refreshTokenController = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) throw new Error("No refresh token");

    const newAccessToken = await refreshTokenService(token);
    const isProd = process.env.NODE_ENV === "production";

    res.cookie("accessToken", newAccessToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      maxAge: 15 * 60 * 1000
    });


    res.json({
      success: true,
      accessToken: newAccessToken
    });
  } catch (err) {
    res.status(403).json({
      success: false,
      message: err.message
    });
  }
};

export const logoutController = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    await logoutService(token);

    res.clearCookie("refreshToken");
    res.clearCookie("accessToken");
    res.json({
      success: true,
      message: "Logged out"
    });

    await auditService.logAction({
      action: "LOGOUT",
      modifyBy: req.user.id,
      description: `User ${req.user.id} logged out`
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};