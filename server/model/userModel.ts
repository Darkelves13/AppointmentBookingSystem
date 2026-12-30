import mongoose, { Types } from "mongoose";

export const USER_ROLES = ["client", "provider", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const APPROVAL_STATUS = ["pending", "approved", "rejected"] as const;
export type ApprovalStatus = (typeof APPROVAL_STATUS)[number];

export interface IUser {
  name: string;
  email: string;
  password: string;
  phoneNumber: string;
  age?: number;
  role: UserRole;
  approvalStatus: ApprovalStatus;
  isActive: boolean;
  specialization?: string;
  bio?: string;
  services?: Types.ObjectId[];
  createdAt?: Date;
  updatedAt?: Date;
}

const userSchema = new mongoose.Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    phoneNumber: {
      type: String,
      required: true,
      trim: true,
    },
    age: {
      type: Number,
      max: 120,
      min: 0,
    },
    role: {
      type: String,
      trim: true,
      required: true,
      default: "client",
      enum: USER_ROLES,
    },
    approvalStatus: {
      type: String,
      enum: APPROVAL_STATUS,
      default: "approved",
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    specialization: {
      type: String,
      trim: true,
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 300,
    },
    services: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Service",
        },
      ],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

const User = mongoose.model<IUser>("User", userSchema);
export default User;
