import mongoose from "mongoose";

export const SERVICE_MODES = ["online", "in-person"] as const;
export type ServiceMode = (typeof SERVICE_MODES)[number];

export interface IService {
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  mode: ServiceMode;
  isActive: boolean;
  bufferMinutes: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const serviceSchema = new mongoose.Schema<IService>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: 15,
    },
    mode: {
      type: String,
      required: true,
      enum: SERVICE_MODES,
    },
    isActive: {
      type: Boolean,
      required: true,
      default: true,
    },
    bufferMinutes: {
      type: Number,
      required: true,
      min: 0,
      max: 60,
    },
  },
  {
    timestamps: true,
  },
);

const Service = mongoose.model<IService>("Service", serviceSchema);
export default Service;
