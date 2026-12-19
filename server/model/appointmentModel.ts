import mongoose, { Types } from "mongoose";

export const APPOINTMENT_STATUSES = [
  "confirmed",
  "completed",
  "cancelled",
  "no-show",
] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export interface IAppointment {
  client: Types.ObjectId;
  specialist: Types.ObjectId;
  service: Types.ObjectId;
  startTime: Date;
  endTime: Date;
  status: AppointmentStatus;
  brief: string;
  cancelledReason?: string;
  cancelledBy?: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const appointmentSchema = new mongoose.Schema<IAppointment>(
  {
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    specialist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      default: "confirmed",
      enum: APPOINTMENT_STATUSES,
      trim: true,
      required: true,
    },
    brief: {
      type: String,
      trim: true,
      required: true,
    },
    cancelledReason: {
      type: String,
      trim: true,
    },
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  },
);

const Appointment = mongoose.model<IAppointment>(
  "Appointment",
  appointmentSchema,
);
export default Appointment;
