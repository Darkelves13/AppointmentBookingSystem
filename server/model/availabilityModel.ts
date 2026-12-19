import mongoose, { Types } from "mongoose";

export const days_of_weeks = [0, 1, 2, 3, 4, 5, 6] as const;
export type daysOfWeeks = (typeof days_of_weeks)[number];

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

export interface IBreak {
  startTime: string;
  endTime: string;
  label?: string;
}

export interface IAvailability {
  specialist: Types.ObjectId;
  dayOfWeek: daysOfWeeks;
  isWorkingDay: boolean;
  startTime?: string;
  endTime?: string;
  breaks: IBreak[];
  timezone: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const breakSchema = new mongoose.Schema<IBreak>(
  {
    startTime: {
      type: String,
      required: true,
      match: timeRegex,
      trim: true,
    },
    endTime: {
      type: String,
      required: true,
      match: timeRegex,
      trim: true,
    },
    label: {
      type: String,
      trim: true,
      maxlength: 30,
    },
  },
  { _id: false },
);

const availabilitySchema = new mongoose.Schema<IAvailability>(
  {
    specialist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    dayOfWeek: {
      type: Number,
      required: true,
      enum: [...days_of_weeks],
    },
    isWorkingDay: {
      type: Boolean,
      required: true,
      default: true,
    },
    startTime: {
      type: String,
      required: function (this: IAvailability) {
        return this.isWorkingDay;
      },
      match: timeRegex,
      trim: true,
    },
    endTime: {
      type: String,
      required: function (this: IAvailability) {
        return this.isWorkingDay;
      },
      match: timeRegex,
      trim: true,
    },
    breaks: {
      type: [breakSchema],
      default: [],
    },
    timezone: {
      type: String,
      required: true,
      trim: true,
      validate: {
        validator: (value: string) => {
          try {
            Intl.DateTimeFormat(undefined, { timeZone: value });
            return true;
          } catch {
            return false;
          }
        },
        message: "timezone must be a valid IANA timezone name",
      },
    },
  },
  {
    timestamps: true,
  },
);

const Availability = mongoose.model<IAvailability>(
  "Availability",
  availabilitySchema,
);

export default Availability;
