const repo = require("./BudgetProvisionListDMC.repo");
const { AppError } = require("../../../libs/errors");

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

async function getAccountBudgetProvisionService({ ulbId, accountNo }) {
  if (!ulbId) {
    throw new AppError("ULB ID is required", 400);
  }

  if (!accountNo) {
    throw new AppError("Account Number is required", 400);
  }
  const data = await repo.getAccountBudgetProvisionRepo({ ulbId, accountNo });

  return {
    success: true,
    count: data.length,
    list: data,
  };
}

async function getWorkProvisionService({ accountNo, ulbId }) {
  if (!accountNo) {
    throw new AppError("Account Number is required", 400);
  }

  if (!ulbId) {
    throw new AppError("ULB ID is required", 400);
  }

  const data = await repo.getWorkProvisionRepo({ accountNo, ulbId });
  return {
    success: true,
    count: data.length,
    list: data,
  };
}

async function saveBudgetProvisionService(data) {
  const { in_UserId, in_ulbid, in_mode, in_zonestr, in_provid } = data;

  if (!in_UserId) throw new AppError("User ID is required", 400);
  if (in_ulbid == null) throw new AppError("ULB ID is required", 400);
  if (!in_zonestr) throw new AppError("Zone string is required", 400);
  if (![1, 2, 3].includes(Number(in_mode))) {
    throw new AppError("Invalid mode of access", 400);
  }
  if ([2, 3].includes(Number(in_mode)) && in_provid == null) {
    throw new AppError("Provision ID is required", 400);
  }

  const result = await repo.saveBudgetProvisionRepo(data);

  return {
    success: result.out_ErrorCode === 9999,
    errorCode: result.out_ErrorCode,
    message: result.out_ErrorMsg,
  };
}

async function getBudgetProvisionAuthListService({ulbId}) {
  const data =
    await repo.getBudgetProvisionAuthListRepo({ulbId});

  return {
    success: true,
    count: data.length,
    list: data,
  };
}

// async function getBudgetProvisionAuthDetailsService(
//   budgetProvisionId
// ) {
//   if (!budgetProvisionId) {
//     throw new AppError(
//       "Budget Provision ID is required",
//       400
//     );
//   }

//   const data =
//     await repo.getBudgetProvisionAuthDetailsRepo(
//       budgetProvisionId
//     );

//   return {
//     success: true,
//     count: data.length,
//     list: data,
//   };
// }

async function getBudgetProvisionAuthDetailsService(params) {
  const data = await repo.getBudgetProvisionAuthDetailsRepo(
    typeof params === "object" ? params : { budgetProvisionId: params }
  );
  return { success: true, count: data.length, list: data };
}


module.exports = {
  getWorkTypeService,
  getBudgetAccountService,
  getAccountBudgetProvisionService,
  getWorkProvisionService,
  saveBudgetProvisionService,
  getBudgetProvisionAuthListService,
  getBudgetProvisionAuthDetailsService
};