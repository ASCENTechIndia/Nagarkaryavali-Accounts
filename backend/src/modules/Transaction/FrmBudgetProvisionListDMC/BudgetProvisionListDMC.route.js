const express = require("express");
const router = express.Router();
const auth = require("../../../middlewares/auth.middleware");

const controller = require("./BudgetProvisionListDMC.controller");



// Work Type List
router.get(
  "/getWorkType",
  auth(),
  controller.getWorkType
);

// Budget Account List
router.get(
  "/getBudgetAccount",
 auth(),
  controller.getBudgetAccount
);

// Account Budget Provision
router.get(
  "/getAccountBudgetProvision",
 auth(),
  controller.getAccountBudgetProvision
);

// Work Provision
router.get(
  "/getWorkProvision",
 auth(),
  controller.getWorkProvision
);

module.exports = router;