const express = require("express");
const router = express.Router();
const auth = require("../../../middlewares/auth.middleware");
const controller = require("./BudgetProvisionListDMC.controller");

router.get("/getWorkType", auth(), controller.getWorkType);
router.get("/getBudgetAccount", auth(), controller.getBudgetAccount);
router.get(
  "/getAccountBudgetProvision",
  auth(),
  controller.getAccountBudgetProvision,
);
router.get("/getWorkProvision", auth(), controller.getWorkProvision);
router.post("/saveBudgetProvision", auth(), controller.saveBudgetProvision);

router.post(
  "/budget-provision-auth-list",
  auth(),
  controller.getBudgetProvisionAuthList
);

router.post(
  "/budget-provision-auth-details",
  auth(),
  controller.getBudgetProvisionAuthDetails
);

router.post(
  "/generateCertificatePdf",
  auth(),
  controller.generateCertificatePdf
);

router.post(
  "/getByRegisterNo",
  auth(),
  controller.getBudgetProvisionByBudgetNo
);

module.exports = router;
