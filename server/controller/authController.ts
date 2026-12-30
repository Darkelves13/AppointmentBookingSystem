import User, { ApprovalStatus, UserRole } from "../model/userModel";
import { Response, Request } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      name,
      email,
      password,
      phoneNumber,
      age,
      role,
      specialization,
      bio,
    } = req.body;
    const assignedRole =
      typeof role === "string" && role.trim() ? role.trim() : "client";
    const approvalStatus: ApprovalStatus =
      assignedRole === "provider" ? "pending" : "approved";

    if (!name || !email || !password || !phoneNumber) {
      res.status(400).json({
        success: false,
        message: "Certain fields are empty",
      });
      return;
    }

    if (typeof password !== "string" || password.trim().length < 8) {
      res.status(400).json({
        success: false,
        message: "Password has to be minimum 8 characters",
      });
      return;
    }

    if (assignedRole !== "client" && assignedRole !== "provider") {
      res.status(400).json({
        success: false,
        message: "The given role is incorrect",
      });
      return;
    }

    const polishedEmail = email.toLowerCase().trim();
    const userAlreadyExists = await User.findOne({ email: polishedEmail });
    if (userAlreadyExists) {
      res.status(409).json({
        success: false,
        message: "User already exists",
      });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = {
      name: name.trim(),
      email: polishedEmail,
      password: hashedPassword,
      phoneNumber,
      age,
      role: assignedRole as UserRole,
      specialization: assignedRole === "provider" ? specialization : undefined,
      bio: assignedRole === "provider" ? bio?.trim() : undefined,
      approvalStatus,
    };

    const userCreated = await User.create(newUser);

    const newUserPayload = {
      _id: userCreated._id,
      name: userCreated.name,
      email: userCreated.email,
      phoneNumber: userCreated.phoneNumber,
      role: userCreated.role,
      approvalStatus: userCreated.approvalStatus,
      isActive: userCreated.isActive,
    };

    if (assignedRole === "provider") {
      res.status(201).json({
        success: true,
        message: "Provider account created and is pending admin approval",
        data: newUserPayload,
      });
      return;
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("JWT SECRET is undefined");
    }

    const token = jwt.sign(
      {
        id: userCreated._id,
        role: userCreated.role,
      },
      secret as string,
      { expiresIn: "7d" },
    );

    res.status(201).json({
      success: true,
      message: "New user is created",
      token,
      data: newUserPayload,
    });
  } catch (error: unknown) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: "Email or password field is required",
      });
      return;
    }

    if (typeof email !== "string" || typeof password !== "string") {
      res.status(400).json({
        success: false,
        message: "email or password type is incorrect",
      });
      return;
    }

    const polishedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: polishedEmail }).select(
      "+password",
    );

    if (!user) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    if (!user.isActive) {
      res.status(403).json({
        success: false,
        message: "Your account has been deactivated! Please contact admin",
      });
      return;
    }

    if (user.approvalStatus === "pending") {
      res.status(403).json({
        success: false,
        message: "Your account is still on pending!!",
      });
      return;
    }

    if (user.approvalStatus === "rejected") {
      res.status(403).json({
        success: false,
        message: "Your account has been rejected by admin",
      });
      return;
    }

    const userPayload = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phoneNumber: user.phoneNumber,
      role: user.role,
      approvalStatus: user.approvalStatus,
      isActive: user.isActive,
    };

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("JWT SECRET is undefined");
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      secret as string,
      { expiresIn: "7d" },
    );

    res.status(200).json({
      success: true,
      message: "User login successful",
      token,
      data: userPayload,
    });
  } catch (error: unknown) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
