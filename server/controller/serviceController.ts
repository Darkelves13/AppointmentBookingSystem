import Service, { IService } from "../model/serviceModel";
import { Request, Response } from "express";

export const createService = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const {
      name,
      description,
      price,
      durationMinutes,
      mode,
      isActive,
      bufferMinutes,
    } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      res
        .status(400)
        .json({ success: false, message: "Name field is required!!" });
      return;
    }

    const serviceAlreadyExist = await Service.findOne({ name: name.trim() });

    if (serviceAlreadyExist) {
      res
        .status(409)
        .json({ success: false, message: "Service already exist!!" });
      return;
    }

    const newService = {
      name: name.trim(),
      description,
      price,
      durationMinutes,
      mode,
      isActive,
      bufferMinutes,
    };
    await Service.create(newService);

    res.status(201).json({
      success: true,
      message: "Service is created!!",
    });
  } catch (error: unknown) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const deleteService = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { serviceId } = req.params;

    const deletedService = await Service.findByIdAndDelete(serviceId);
    if (!deletedService) {
      res.status(404).json({
        success: false,
        message: "Service is not in the database!!",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Service is deleted!!",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const updateService = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;
    const {
      name,
      description,
      price,
      durationMinutes,
      mode,
      isActive,
      bufferMinutes,
    } = req.body;
    const updates: Partial<IService> = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        res.status(400).json({
          success: false,
          message: "name field is required!!",
        });
        return;
      }

      const serviceAlreadyExist = await Service.findOne({
        name: name.trim(),
        _id: { $ne: id },
      });

      if (serviceAlreadyExist) {
        res.status(409).json({
          success: false,
          message: "Another service with this same name already exists!!",
        });
        return;
      }

      updates.name = name.trim();
    }

    if (description !== undefined) updates.description = description;
    if (price !== undefined) updates.price = price;
    if (durationMinutes !== undefined)
      updates.durationMinutes = durationMinutes;
    if (mode !== undefined) updates.mode = mode;
    if (isActive !== undefined) updates.isActive = isActive;
    if (bufferMinutes !== undefined) updates.bufferMinutes = bufferMinutes;

    if (Object.keys(updates).length === 0) {
      res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
      return;
    }

    const updatedService = await Service.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true },
    );

    if (!updatedService) {
      res.status(404).json({
        success: false,
        message: "Service not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Service is updated",
      data: updatedService,
    });
  } catch (error: unknown) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const fetchAllServices = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const allServices = await Service.find();

    if (allServices.length === 0) {
      res.status(200).json({
        success: true,
        message: "No services found",
        data: [],
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "All services have been fetched successfully",
      data: allServices,
    });
  } catch (error: unknown) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const fetchServiceById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;

    const service = await Service.findById(id);
    if (!service) {
      res.status(404).json({
        success: false,
        message: "Service not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Service found",
      data: service,
    });
  } catch (error: unknown) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
