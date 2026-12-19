import mongoose, { Types } from "mongoose";

const DATE_REGEX = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export interface IDateOverride {
  specialist: Types.ObjectId;
  reason: string;
  date: string;
  isBlocked: boolean;
  startTime?: string;
  endTime?: string;
  timezone: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const dateOverrideSchema = new mongoose.Schema<IDateOverride>(
  {
    specialist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    date: {
      type: String,
      required: true,
      trim: true,
      match: [DATE_REGEX, "date must be in YYYY-MM-DD format"],
    },
    isBlocked: {
      type: Boolean,
      default: true,
      required: true,
    },
    startTime: {
      type: String,
      trim: true,
      match: [TIME_REGEX, "startTime must be in HH:mm (24-hour) format"],
      required: function (this: IDateOverride) {
        return !this.isBlocked;
      },
    },
    endTime: {
      type: String,
      trim: true,
      match: [TIME_REGEX, "endTime must be in HH:mm (24-hour) format"],
      required: function (this: IDateOverride) {
        return !this.isBlocked;
      },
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

const DateOverride = mongoose.model<IDateOverride>(
  "DateOverride",
  dateOverrideSchema,
);

export default DateOverride;
