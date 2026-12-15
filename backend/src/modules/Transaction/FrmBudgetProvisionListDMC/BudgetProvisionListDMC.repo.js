const oracledb = require("oracledb");
const { executeQuery } = require("../../../db/queryExecutor");
const { withTx } = require("../../../db/tx");



// 1. Get Work Types
async function getWorkTypeRepo(ulbId) {
  const sql = `
    SELECT *
    FROM AOAC_WORKTYPE_MAS
    WHERE NUM_WORKTYPE_ULBID = :ulbId
  `;

  const result = await executeQuery(sql, { ulbId });

  if (!result.success) throw new Error(result.error);

  return result.rows;
}


// 2. Get Budget Account List
async function getBudgetAccountRepo(ulbId) {
  const sql = `
    SELECT
      ACCNAME,
      ACCOUNTNO
    FROM VW_BUDGETMAP
    WHERE ULBID = :ulbId
  `;

  const result = await executeQuery(sql, { ulbId });

  if (!result.success) throw new Error(result.error);

  return result.rows;
}


// 3. Get Account Budget Provision
async function getAccountBudgetProvisionRepo({ ulbId, accountNo }) {
  const sql = `
    SELECT
      B.NUM_BUDGETACCMAP_BUDGETPROV AS AMOUNT, B.NUM_BUDGETACCMAP_GLCODE AS GLCODE
    FROM AOAC_BUDGETACCMAP_DET B
    INNER JOIN AOAC_ACCMASTER_DEF A
      ON A.NUM_ACCMASTER_ACCNO = B.NUM_BUDGETACCMAP_ACCOUNTNO
     AND A.NUM_ACCMASTER_GLCODE = B.NUM_BUDGETACCMAP_GLCODE
     AND A.NUM_ACCMASTER_ULBID = B.NUM_BUDGETACCMAP_ULBID
    WHERE A.NUM_ACCMASTER_ULBID = :ulbId
      AND B.NUM_BUDGETACCMAP_BUDGETPROV > 0
      AND B.NUM_BUDGETACCMAP_ACCOUNTNO = :accountNo
  `;

  const result = await executeQuery(sql, { ulbId, accountNo });

  if (!result.success) throw new Error(result.error);

  return result.rows;
}


// 4. Get Work Provision
async function getWorkProvisionRepo({ accountNo, ulbId }) {
  const sql = `
    SELECT WORKPROVISION
    FROM VW_BALANCEAMOUNT
    WHERE ACCNO = :accountNo
      AND ULBID = :ulbId
  `;

  const result = await executeQuery(sql, { accountNo, ulbId });

  if (!result.success) throw new Error(result.error);

  return result.rows;
}


module.exports = {

  getWorkTypeRepo,
  getBudgetAccountRepo,
  getAccountBudgetProvisionRepo,
  getWorkProvisionRepo,
};