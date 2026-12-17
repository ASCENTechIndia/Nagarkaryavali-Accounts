const asyncHandler = require("../../../libs/asyncHandler");
const { ok } = require("../../../libs/response");
const service = require("./BudgetProvisionListDMC.service");

const {AuthorizeCertificatePDFHelper} = require("../../../utils/pdfHelper/AuthorizeCertificatePDFHelper");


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
  const { ulbId } = req.body;
  const data = await service.getBudgetProvisionAuthListService({ulbId});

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

exports.generateCertificatePdf = asyncHandler(async (req, res) => {
  const { values, ulbId } = req.body;

  if (!values) {
    throw new Error("Certificate values are required");
  }

  const ulbInfo = {
    ABC_MUNICIPAL_TEXT: req.user?.ulbName || "धुळे महानगरपालिका",
    ULB_CODE: req.user?.ulbCode || "DMC",
    FIN_YEAR: req.user?.finYear || "2026-27",
  };

  const { fileName, filePath } = await AuthorizeCertificatePDFHelper({
    values,
    ulbInfo,
  });

  res.download(filePath, fileName, (err) => {
    if (err) {
      console.error("PDF download error:", err);
      if (!res.headersSent) {
        res.status(500).json({ message: "Failed to send PDF" });
      }
    }
  });
});

exports.getBudgetProvisionByBudgetNo = asyncHandler(async (req, res) => {
  const { registerNumber } = req.body;

  const data = await service.getBudgetProvisionAuthDetailsService({
    registerNumber,
  });

  return ok(res, data, "Budget Provision fetched by register number");
});