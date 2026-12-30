import { Request, Response } from "express";
import User from "../model/userModel";
import Service from "../model/serviceModel";

export const updateProviderStatus = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      res.status(400).json({
        success: false,
        message: "isActive must be a boolean value",
      });
    }

    const provider = await User.findOneAndUpdate(
      { _id: id, role: "provider" },
      { $set: { isActive } },
      { new: true, runValidators: true },
    );

    if (!provider) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: isActive
        ? "Provider activated successfully"
        : "Provider deactivated successfully",
      data: provider,
    });
  } catch (error: unknown) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const assignServiceToProvider = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;
    const { serviceIds } = req.body;

    if (!Array.isArray(serviceIds)) {
      res.status(400).json({
        success: false,
        message: "serviceIds must be sent in an array",
      });
      return;
    }

    const uniqueServiceIds = [...new Set(serviceIds)];
    if (uniqueServiceIds.length > 0) {
      const existingServiceCount = await Service.countDocuments({
        _id: { $in: uniqueServiceIds },
      });

      if (existingServiceCount !== uniqueServiceIds.length) {
        res.status(404).json({
          success: false,
          message: "There are services not found",
        });
        return;
      }
    }

    const provider = await User.findOneAndUpdate(
      { _id: id, role: "provider" },
      { $set: { services: uniqueServiceIds } },
      { new: true, runValidators: true },
    );

    if (!provider) {
      res.status(404).json({
        success: false,
        message: "Provider not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Service has been assigned",
      data: provider,
    });
  } catch (error: unknown) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
