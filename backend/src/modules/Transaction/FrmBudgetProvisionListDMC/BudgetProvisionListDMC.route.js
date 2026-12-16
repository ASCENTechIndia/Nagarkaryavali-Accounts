const express = require("express");
const router = express.Router();
const auth = require("../../../middlewares/auth.middleware");
const controller = require("./BudgetProvisionListDMC.controller");

router.get("/getWorkType", auth(), controller.getWorkType);
router.get("/getBudgetAccount", auth(), controller.getBudgetAccount);
router.get("/getAccountBudgetProvision", auth(), controller.getAccountBudgetProvision);
router.get("/getWorkProvision", auth(), controller.getWorkProvision);
router.post("/saveBudgetProvision", auth(), controller.saveBudgetProvision);

module.exports = router;