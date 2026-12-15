const repo = require("./BudgetProvisionListDMC.repo");
const { AppError } = require("../../../libs/errors");



// 2. Get Work Types
async function getWorkTypeService(ulbId) {
  if (!ulbId) {
    throw new AppError("ULB ID is required", 400);
  }

  const data = await repo.getWorkTypeRepo(ulbId);

  return {
    success: true,
    count: data.length,
    list: data,
  };
}

// 3. Get Budget Account List
async function getBudgetAccountService(ulbId) {
  if (!ulbId) {
    throw new AppError("ULB ID is required", 400);
  }

  const data = await repo.getBudgetAccountRepo(ulbId);

  return {
    success: true,
    count: data.length,
    list: data,
  };
}

// 4. Get Account Budget Provision
async function getAccountBudgetProvisionService({ ulbId, accountNo }) {
  if (!ulbId) {
    throw new AppError("ULB ID is required", 400);
  }

  if (!accountNo) {
    throw new AppError("Account Number is required", 400);
  }

  const data = await repo.getAccountBudgetProvisionRepo({
    ulbId,
    accountNo,
  });

  return {
    success: true,
    count: data.length,
    list: data,
  };
}

// 5. Get Work Provision
async function getWorkProvisionService({ accountNo, ulbId }) {
  if (!accountNo) {
    throw new AppError("Account Number is required", 400);
  }

  if (!ulbId) {
    throw new AppError("ULB ID is required", 400);
  }

  const data = await repo.getWorkProvisionRepo({
    accountNo,
    ulbId,
  });

  return {
    success: true,
    count: data.length,
    list: data,
  };
}

module.exports = {
  
  getWorkTypeService,
  getBudgetAccountService,
  getAccountBudgetProvisionService,
  getWorkProvisionService,
};