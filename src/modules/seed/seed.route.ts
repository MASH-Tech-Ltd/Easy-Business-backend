import { Router } from "express";
import { SeedController } from "./seed.controller";
import { authMiddleware } from "../../middleware/authMiddleware";

const router = Router();

router.get(
  "/demo-stores-status",
  authMiddleware("super_admin"),
  SeedController.getDemoStoresStatus,
);
router.post(
  "/generate-demo-store",
  authMiddleware("super_admin"),
  SeedController.generateDemoStore,
);
router.post(
  "/generate-all-demo-stores",
  authMiddleware("super_admin"),
  SeedController.generateAllDemoStores,
);
router.post(
  "/generate-all-showcase-stores",
  authMiddleware("super_admin"),
  SeedController.generateAllShowcaseStores,
);
router.patch(
  "/demo-store-settings",
  authMiddleware("super_admin"),
  SeedController.updateDemoStoreSettings,
);
router.delete(
  "/delete-demo-store",
  authMiddleware("super_admin"),
  SeedController.deleteDemoStore,
);
router.delete(
  "/delete-all-demo-stores",
  authMiddleware("super_admin"),
  SeedController.deleteAllDemoStores,
);
router.delete(
  "/delete-all-showcase-stores",
  authMiddleware("super_admin"),
  SeedController.deleteAllShowcaseStores,
);
router.post(
  "/demo",
  authMiddleware("tenant_admin"),
  SeedController.seedDemoData,
);
router.delete(
  "/reset",
  authMiddleware("tenant_admin"),
  SeedController.clearSeedData,
);

export const SeedRoutes = router;
