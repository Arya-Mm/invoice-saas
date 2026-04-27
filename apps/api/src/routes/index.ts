import { Router } from "express";
import { invoiceController } from "../controllers/invoice.controller";
import { healthController } from "../controllers/health.controller";
import { itemController } from "../controllers/item.controller";
import { customerController } from "../controllers/customer.controller";
import { authController } from "../controllers/auth.controller";
import { requireAuth } from "../middlewares/auth.middleware";

export const apiRouter = Router();

apiRouter.get("/", (_request, response) => {
  response.status(200).json({
    service: "invoice-saas-api",
    version: "v1",
    status: "ok"
  });
});

apiRouter.get("/ping", (_request, response) => {
  response.status(200).json({
    ok: true,
    timestamp: new Date().toISOString()
  });
});

// Auth
apiRouter.post("/auth/google", authController.mockGoogleLogin);
apiRouter.post("/auth/register", authController.register);
apiRouter.post("/auth/login", authController.login);

// Core features (Protected by requireAuth)
apiRouter.post("/invoice", requireAuth, invoiceController.create);
apiRouter.get("/invoice", requireAuth, invoiceController.getAll);
apiRouter.get("/invoice/:id/download", invoiceController.download); // Download might need special auth if public, but keeping protected for now or keeping it public? Let's leave download public so clients can see it.

apiRouter.get("/items", requireAuth, itemController.getAll);
apiRouter.post("/items", requireAuth, itemController.create);

apiRouter.get("/customer", requireAuth, customerController.getAll);
apiRouter.post("/customer", requireAuth, customerController.create);

// Observability
apiRouter.get("/health", healthController.check);
