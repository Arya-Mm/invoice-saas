import { Request, Response } from "express";
import { ItemModel } from "../models/item.model";

export const itemController = {
  getAll: async (req: Request, res: Response) => {
    try {
      const tenantId = (req as any).user?.tenantId;
      const items = await ItemModel.find({ tenantId, isDeleted: false });
      res.status(200).json({ success: true, data: items });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  create: async (req: Request, res: Response) => {
    try {
      const tenantId = (req as any).user?.tenantId;
      if (!tenantId) return res.status(401).json({ success: false, error: "Unauthorized" });

      const itemData = { ...req.body, tenantId };
      const item = await ItemModel.create(itemData);
      res.status(201).json({ success: true, data: item });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }
};
