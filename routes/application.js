import express from "express";
import authenticateToken from "#middleware/auth";
import authorization from "#middleware/authorization";
import applicationController from "#controller/application";

const router = express.Router();

router.post(
  "/add",
  authenticateToken,
  authorization(["ADMIN", "FACULTY", "STUDENT"]),
  applicationController.addApplication,
);

router.get(
  "/list",
  authenticateToken,
  authorization(["ADMIN"]),
  applicationController.showApplication,
);

router.post(
  "/update/:id",
  authenticateToken,
  authorization(["ADMIN"]),
  applicationController.updateApplication,
);

router.delete(
  "/delete/:id",
  authenticateToken,
  authorization(["ADMIN"]),
  applicationController.deleteApplication,
);

export default router;
