const asyncHandler = require("../../../libs/asyncHandler");
const { ok } = require("../../../libs/response");
const service = require("./BudgetProvisionListDMC.service");


// 2. Get Work Types
exports.getWorkType = asyncHandler(async (req, res) => {
  const { ulbId } = req.query;

  const data = await service.getWorkTypeService(ulbId);

  return ok(res, data, "Work types fetched successfully");
});

// 3. Get Budget Account List
exports.getBudgetAccount = asyncHandler(async (req, res) => {
  const { ulbId } = req.query;

  const data = await service.getBudgetAccountService(ulbId);

  return ok(res, data, "Budget account list fetched successfully");
});

// 4. Get Account Budget Provision
exports.getAccountBudgetProvision = asyncHandler(async (req, res) => {
  const { ulbId, accountNo } = req.query;

  const data = await service.getAccountBudgetProvisionService({
    ulbId,
    accountNo,
  });

  return ok(res, data, "Account budget provision fetched successfully");
});

// 5. Get Work Provision
exports.getWorkProvision = asyncHandler(async (req, res) => {
  const { ulbId, accountNo } = req.query;

  const data = await service.getWorkProvisionService({
    ulbId,
    accountNo,
  });

  return ok(res, data, "Work provision fetched successfully");
});