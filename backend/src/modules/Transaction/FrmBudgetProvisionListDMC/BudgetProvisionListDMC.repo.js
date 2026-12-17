const oracledb = require("oracledb");
const { executeQuery } = require("../../../db/queryExecutor");
const { executeProcedure } = require("../../../db/procedureExecutor");

async function getWorkTypeRepo(ulbId) {
  const sql = `SELECT * FROM AOAC_WORKTYPE_MAS WHERE NUM_WORKTYPE_ULBID = :ulbId`;
  const result = await executeQuery(sql, { ulbId });

  if (!result.success) throw new Error(result.error);
  return result.rows;
}

async function getBudgetAccountRepo(ulbId) {
  const sql = `SELECT ACCNAME, ACCOUNTNO FROM VW_BUDGETMAP WHERE ULBID = :ulbId`;
  const result = await executeQuery(sql, { ulbId });

  if (!result.success) throw new Error(result.error);
  return result.rows;
}

async function getAccountBudgetProvisionRepo({ ulbId, accountNo }) {
  const sql = `
    SELECT B.NUM_BUDGETACCMAP_BUDGETPROV AS AMOUNT, B.NUM_BUDGETACCMAP_GLCODE AS GLCODE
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

async function getWorkProvisionRepo({ accountNo, ulbId }) {
  const sql = `SELECT WORKPROVISION FROM VW_BALANCEAMOUNT WHERE ACCNO = :accountNo AND ULBID = :ulbId`;
  const result = await executeQuery(sql, { accountNo, ulbId });

  if (!result.success) throw new Error(result.error);
  return result.rows;
}

async function saveBudgetProvisionRepo(data) {
  const sql = `
  BEGIN aoac_budgetprovision_ins(
      :in_UserId,
      :in_ulbid,
      :in_deptid,
      :in_workname,
      :in_workid,
      :in_reqamount,
      :in_reqaccno,
      :in_reqglcode,
      :in_ProvAmount,
      :in_RemAmount,
      :in_TotRemAmount,
      :in_bhd_eligible,
      :in_mode,
      :in_provid,
      :in_zonestr,
      :in_abhipray,
      :in_fisibleflag,
      :in_finaloutcome,
      :in_notfisiblereason,
      :in_aoname,
      :in_aodesig,
      :out_ErrorCode,
      :out_ErrorMsg
    );
  END;`;

  const binds = {
    in_UserId: { val: data.in_UserId, type: oracledb.STRING, maxSize: 100 },
    in_ulbid: { val: data.in_ulbid, type: oracledb.NUMBER },
    in_deptid: { val: data.in_deptid ?? null, type: oracledb.NUMBER },
    in_workname: {
      val: data.in_workname ?? null,
      type: oracledb.STRING,
      maxSize: 4000,
    },
    in_workid: { val: data.in_workid ?? null, type: oracledb.NUMBER },
    in_reqamount: { val: data.in_reqamount ?? null, type: oracledb.NUMBER },
    in_reqaccno: {
      val: data.in_reqaccno ?? null,
      type: oracledb.STRING,
      maxSize: 100,
    },
    in_reqglcode: {
      val: data.in_reqglcode ?? null,
      type: oracledb.STRING,
      maxSize: 100,
    },
    in_ProvAmount: { val: data.in_ProvAmount ?? null, type: oracledb.NUMBER },
    in_RemAmount: { val: data.in_RemAmount ?? null, type: oracledb.NUMBER },
    in_TotRemAmount: {
      val: data.in_TotRemAmount ?? null,
      type: oracledb.NUMBER,
    },
    in_bhd_eligible: {
      val: data.in_bhd_eligible ?? null,
      type: oracledb.STRING,
      maxSize: 10,
    },
    in_mode: { val: data.in_mode, type: oracledb.NUMBER },
    in_provid: { val: data.in_provid ?? null, type: oracledb.NUMBER },
    in_zonestr: { val: data.in_zonestr, type: oracledb.STRING, maxSize: 4000 },
    in_abhipray: {
      val: data.in_abhipray ?? null,
      type: oracledb.STRING,
      maxSize: 4000,
    },
    in_fisibleflag: {
      val: data.in_fisibleflag ?? null,
      type: oracledb.STRING,
      maxSize: 10,
    },
    in_finaloutcome: {
      val: data.in_finaloutcome ?? null,
      type: oracledb.STRING,
      maxSize: 4000,
    },
    in_notfisiblereason: {
      val: data.in_notfisiblereason ?? null,
      type: oracledb.STRING,
      maxSize: 4000,
    },
    in_aoname: {
      val: data.in_aoname ?? null,
      type: oracledb.STRING,
      maxSize: 200,
    },
    in_aodesig: {
      val: data.in_aodesig ?? null,
      type: oracledb.STRING,
      maxSize: 200,
    },
    out_ErrorCode: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
    out_ErrorMsg: {
      type: oracledb.STRING,
      dir: oracledb.BIND_OUT,
      maxSize: 4000,
    },
  };

  console.log("saveBudgetProvisionRepo binds:", binds);
  const result = await executeProcedure({ sql, binds });

  console.log("saveBudgetProvisionRepo result:", result);

  if (!result.success) throw new Error(result.error);
  return result.outBinds;


}

async function getBudgetProvisionAuthListRepo({ulbId}) {
  const sql = `
    SELECT
        num_budgetprovision_id,
        num_budgetprovision_ulbid,
        num_budgetprovision_deptid,
        var_budgetprovision_workname,
        num_budgetprovision_workid,
        num_budgetprovision_reqamount,
        var_budgetprovision_reqaccno,
        var_budgetprovision_reqglcode,
        num_budgetprovision_provamount,
        num_budgetprovision_remamount,
        num_budgetprovision_totremamount,
        var_budgetprovision_bhd_eligible,
        var_budgetprovision_budgetno,
        var_budgetprovision_authflag,
        var_budgetprovision_insby,
        dat_budgetprovision_insdate,
        var_budgetprovision_authby
    FROM aoms_budgetprovision_mas
    WHERE UPPER(var_budgetprovision_authflag) = 'P' AND num_budgetprovision_ulbid = :ulbId
    ORDER BY num_budgetprovision_id DESC
  `;

  const result = await executeQuery(sql, { ulbId });

  if (!result.success) throw new Error(result.error);

  return result.rows;
}

async function getBudgetProvisionAuthDetailsRepo({ budgetProvisionId, registerNumber }) {

  const whereClause = budgetProvisionId
    ? "num_budgetprovision_id = :budgetProvisionId"
    : "var_budgetprovision_budgetno = :registerNumber";

  const sql = `
   select num_budgetprovision_id,
            num_budgetprovision_ulbid,
            num_budgetprovision_deptid,
            var_dept_marname dept_marname,
            var_dept_engname deptname,
            var_budgetprovision_workname,
            var_worktype_name,
            num_budgetprovision_workid,
            num_budgetprovision_reqamount,
            var_budgetprovision_reqaccno,
            var_budgetprovision_reqglcode,
            num_budgetprovision_ProvAmount,
            num_budgetprovision_RemAmount,
            num_budgetprovision_TotRemAmount,
            var_budgetprovision_bhd_eligible,
            var_budgetprovision_budgetno,
            var_budgetprovision_insby,
            dat_budgetprovision_insdate,
            var_budgetprovision_Authby ,
            var_budgetprovision_aoname,
            var_budgetprovision_aodesig,
            var_budgetprovision_fisibleflag,
            var_budgetprovision_finaloutcome,
            var_budgetprovision_notfisiblereason,
            var_budgetprovision_abhipray,
            zonenames
   from aoms_budgetprovision_mas 
   inner join admins.aoms_dept_mas on num_dept_id = num_budgetprovision_deptid
   inner join AOAC_WORKTYPE_MAS on num_worktype_id = num_budgetprovision_workid
   left join (
   SELECT num_budgetprovzone_provid,
       var_budgetprovzone_budgetno,
       LISTAGG(var_budgetprovzone_zonename, ', ')
           WITHIN GROUP (ORDER BY num_budgetprovzone_zoneid) AS zonenames
FROM aoms_budgetprovisionzone_det
GROUP BY num_budgetprovzone_provid,
         var_budgetprovzone_budgetno 
   ) on  num_budgetprovision_id=num_budgetprovzone_provid 
    and var_budgetprovision_budgetno=var_budgetprovzone_budgetno
   where ${whereClause}
   --num_budgetprovision_id = :budgetProvisionId
  `;

  const binds = budgetProvisionId
    ? { budgetProvisionId }
    : { registerNumber };

  // const result = await executeQuery(sql, {
  //   budgetProvisionId
  // });

  const result = await executeQuery(sql, binds);

  if (!result.success) throw new Error(result.error);

  return result.rows;
}

module.exports = {
  getWorkTypeRepo,
  getBudgetAccountRepo,
  getAccountBudgetProvisionRepo,
  getWorkProvisionRepo,
  saveBudgetProvisionRepo,
  getBudgetProvisionAuthListRepo,
  getBudgetProvisionAuthDetailsRepo,
};
