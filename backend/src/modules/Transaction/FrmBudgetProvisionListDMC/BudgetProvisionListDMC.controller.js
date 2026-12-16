const asyncHandler = require("../../../libs/asyncHandler");
const { ok } = require("../../../libs/response");
const service = require("./BudgetProvisionListDMC.service");


exports.getWorkType = asyncHandler(async (req, res) => {
  const { ulbId } = req.query;
  const data = await service.getWorkTypeService(ulbId);
  return ok(res, data, "Work types fetched successfully");
});

exports.getBudgetAccount = asyncHandler(async (req, res) => {
  const { ulbId } = req.query;
  const data = await service.getBudgetAccountService(ulbId);
  return ok(res, data, "Budget account list fetched successfully");
});

exports.getAccountBudgetProvision = asyncHandler(async (req, res) => {
  const { ulbId, accountNo } = req.query;
  const data = await service.getAccountBudgetProvisionService({ ulbId, accountNo });
  return ok(res, data, "Account budget provision fetched successfully");
});

exports.getWorkProvision = asyncHandler(async (req, res) => {
  const { ulbId, accountNo } = req.query;
  const data = await service.getWorkProvisionService({ ulbId, accountNo });
  return ok(res, data, "Work provision fetched successfully");
});

exports.saveBudgetProvision = asyncHandler(async (req, res) => {
  const data = await service.saveBudgetProvisionService(req.body);
  return ok(res, data, data.message);
});

exports.getBudgetProvisionAuthList = asyncHandler(async (req, res) => {
  const data = await service.getBudgetProvisionAuthListService();

  return ok(
    res,
    data,
    "Budget Provision Authorization List fetched successfully"
  );
});

exports.getBudgetProvisionAuthDetails = asyncHandler(async (req, res) => {
  const { budgetProvisionId } = req.body;

  const data =
    await service.getBudgetProvisionAuthDetailsService(
      budgetProvisionId
    );

  return ok(
    res,
    data,
    "Budget Provision Authorization Details fetched successfully"
  );
});