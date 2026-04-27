import { Request, Response } from "express";
import { CustomerModel } from "../models/customer.model";

export const customerController = {
  getAll: async (req: Request, res: Response) => {
    try {
      const tenantId = (req as any).user?.tenantId;
      const customers = await CustomerModel.find({ tenantId, isDeleted: false });
      res.status(200).json({ success: true, data: customers });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  create: async (req: Request, res: Response) => {
    try {
      const tenantId = (req as any).user?.tenantId;
      if (!tenantId) return res.status(401).json({ success: false, error: "Unauthorized" });

      const customerData = { ...req.body, tenantId };
      const customer = await CustomerModel.create(customerData);
      res.status(201).json({ success: true, data: customer });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }
};
