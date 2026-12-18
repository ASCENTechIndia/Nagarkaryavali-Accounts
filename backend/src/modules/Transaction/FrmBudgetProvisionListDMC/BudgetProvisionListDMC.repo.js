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
        num_budgetprovision_reqamount AS REQ_AMOUNT,
        var_budgetprovision_reqaccno,
        var_budgetprovision_reqglcode,
        num_budgetprovision_provamount  AS ACCOUNT_PROVISION,
        NVL(num_budgetprovision_provamount, 0)
            - NVL(b.workprovision, 0) AS AVAILABLE_BALANCE,
        NVL(num_budgetprovision_provamount, 0)
            - NVL(b.workprovision, 0)
            - NVL(num_budgetprovision_reqamount , 0) AS TOTAL_AMOUNT,
        var_budgetprovision_bhd_eligible,
        var_budgetprovision_budgetno,
        var_budgetprovision_authflag,
        var_budgetprovision_insby,
        dat_budgetprovision_insdate,
        var_budgetprovision_authby,
        b.workprovision AS WORK_PROVISION
    FROM aoms_budgetprovision_mas
    INNER JOIN VW_BALANCEAMOUNT b ON
    b.accno = var_budgetprovision_reqaccno AND b.ulbid = num_budgetprovision_ulbid
    WHERE UPPER(var_budgetprovision_authflag) = 'P' AND num_budgetprovision_ulbid = :ulbId
    ORDER BY num_budgetprovision_id DESC
  `;

  const result = await executeQuery(sql, { ulbId });

  if (!result.success) throw new Error(result.error);

  return result.rows;
}

// async function getBudgetProvisionAuthDetailsRepo({
//   budgetProvisionId,
//   registerNumber
// }) {
//   const whereClause =
//     budgetProvisionId != null
//       ? "P.NUM_BUDGETPROVISION_ID = :budgetProvisionId"
//       : "P.VAR_BUDGETPROVISION_BUDGETNO = :registerNumber";

//   if (budgetProvisionId == null && !registerNumber) {
//     throw new Error("Budget Provision ID or Register Number is required");
//   }

//   const sql = `
//     SELECT
//         P.NUM_BUDGETPROVISION_ID,
//         P.NUM_BUDGETPROVISION_ULBID,
//         P.NUM_BUDGETPROVISION_DEPTID,
//         P.VAR_BUDGETPROVISION_WORKNAME,
//         P.VAR_BUDGETPROVISION_BUDGETNO,

//         P.NUM_BUDGETPROVISION_REQAMOUNT,
//         P.VAR_BUDGETPROVISION_REQACCNO,
//         P.VAR_BUDGETPROVISION_REQGLCODE,

//         P.NUM_BUDGETPROVISION_PROVAMOUNT AS SAVED_PROVISION,
//         P.NUM_BUDGETPROVISION_REMAMOUNT AS SAVED_REMAINING,
//         P.NUM_BUDGETPROVISION_TOTREMAMOUNT AS SAVED_TOTAL_REMAINING,

//         NVL((
//             SELECT SUM(M.NUM_BUDGETACCMAP_BUDGETPROV)
//             FROM AOAC_BUDGETACCMAP_DET M
//             INNER JOIN AOAC_ACCMASTER_DEF A
//                 ON A.NUM_ACCMASTER_ACCNO = M.NUM_BUDGETACCMAP_ACCOUNTNO
//                AND A.NUM_ACCMASTER_GLCODE = M.NUM_BUDGETACCMAP_GLCODE
//                AND A.NUM_ACCMASTER_ULBID = M.NUM_BUDGETACCMAP_ULBID
//             WHERE M.NUM_BUDGETACCMAP_ULBID = P.NUM_BUDGETPROVISION_ULBID
//               AND M.NUM_BUDGETACCMAP_ACCOUNTNO = P.VAR_BUDGETPROVISION_REQACCNO
//               AND M.NUM_BUDGETACCMAP_GLCODE = P.VAR_BUDGETPROVISION_REQGLCODE
//               AND M.NUM_BUDGETACCMAP_BUDGETPROV > 0
//         ), 0) AS ACCOUNT_PROVISION,

//         NVL((
//             SELECT MAX(B.WORKPROVISION)
//             FROM VW_BALANCEAMOUNT B
//             WHERE B.ACCNO = P.VAR_BUDGETPROVISION_REQACCNO
//               AND B.ULBID = P.NUM_BUDGETPROVISION_ULBID
//         ), 0) AS WORK_PROVISION,

//         NVL((
//             SELECT SUM(M.NUM_BUDGETACCMAP_BUDGETPROV)
//             FROM AOAC_BUDGETACCMAP_DET M
//             WHERE M.NUM_BUDGETACCMAP_ULBID = P.NUM_BUDGETPROVISION_ULBID
//               AND M.NUM_BUDGETACCMAP_ACCOUNTNO = P.VAR_BUDGETPROVISION_REQACCNO
//               AND M.NUM_BUDGETACCMAP_GLCODE = P.VAR_BUDGETPROVISION_REQGLCODE
//               AND M.NUM_BUDGETACCMAP_BUDGETPROV > 0
//         ), 0)
//         -
//         NVL((
//             SELECT MAX(B.WORKPROVISION)
//             FROM VW_BALANCEAMOUNT B
//             WHERE B.ACCNO = P.VAR_BUDGETPROVISION_REQACCNO
//               AND B.ULBID = P.NUM_BUDGETPROVISION_ULBID
//         ), 0) AS AVAILABLE_BALANCE,

//         NVL((
//             SELECT SUM(M.NUM_BUDGETACCMAP_BUDGETPROV)
//             FROM AOAC_BUDGETACCMAP_DET M
//             WHERE M.NUM_BUDGETACCMAP_ULBID = P.NUM_BUDGETPROVISION_ULBID
//               AND M.NUM_BUDGETACCMAP_ACCOUNTNO = P.VAR_BUDGETPROVISION_REQACCNO
//               AND M.NUM_BUDGETACCMAP_GLCODE = P.VAR_BUDGETPROVISION_REQGLCODE
//               AND M.NUM_BUDGETACCMAP_BUDGETPROV > 0
//         ), 0)
//         -
//         NVL((
//             SELECT MAX(B.WORKPROVISION)
//             FROM VW_BALANCEAMOUNT B
//             WHERE B.ACCNO = P.VAR_BUDGETPROVISION_REQACCNO
//               AND B.ULBID = P.NUM_BUDGETPROVISION_ULBID
//         ), 0)
//         -
//         NVL(P.NUM_BUDGETPROVISION_REQAMOUNT, 0)
//         AS REMAINING_PROVISION

//     FROM AOMS_BUDGETPROVISION_MAS P
//     WHERE ${whereClause}
//   `;

//   const binds =
//     budgetProvisionId != null
//       ? { budgetProvisionId }
//       : { registerNumber };
//   const binds =
//     budgetProvisionId != null
//       ? { budgetProvisionId }
//       : { registerNumber };

//   const result = await executeQuery(sql, binds);

//   if (!result.success) {
//     throw new Error(result.error);
//   }
//   if (!result.success) {
//     throw new Error(result.error);
//   }

//   return result.rows;
// }

async function getBudgetProvisionAuthDetailsRepo({
  budgetProvisionId,
  registerNumber
}) {
  const whereClause =
    budgetProvisionId != null
      ? "P.NUM_BUDGETPROVISION_ID = :budgetProvisionId"
      : "P.VAR_BUDGETPROVISION_BUDGETNO = :registerNumber";

  if (budgetProvisionId == null && !registerNumber) {
    throw new Error("Budget Provision ID or Register Number is required");
  }

  const sql = `
    SELECT
        P.NUM_BUDGETPROVISION_ID,
        P.NUM_BUDGETPROVISION_ULBID,
        P.NUM_BUDGETPROVISION_DEPTID,

        D.VAR_DEPT_MARNAME AS DEPT_MAR_NAME,
        D.VAR_DEPT_ENGNAME AS DEPT_NAME,

        P.VAR_BUDGETPROVISION_WORKNAME,
        W.VAR_WORKTYPE_NAME,
        P.NUM_BUDGETPROVISION_WORKID,

        P.NUM_BUDGETPROVISION_REQAMOUNT,
        P.VAR_BUDGETPROVISION_REQACCNO,
        P.VAR_BUDGETPROVISION_REQGLCODE,

        P.NUM_BUDGETPROVISION_PROVAMOUNT AS SAVED_PROVISION,
        P.NUM_BUDGETPROVISION_REMAMOUNT AS SAVED_REMAINING,
        P.NUM_BUDGETPROVISION_TOTREMAMOUNT AS SAVED_TOTAL_REMAINING,

        /* Account Provision */
        NVL((
            SELECT SUM(M.NUM_BUDGETACCMAP_BUDGETPROV)
            FROM AOAC_BUDGETACCMAP_DET M
            INNER JOIN AOAC_ACCMASTER_DEF A
                ON A.NUM_ACCMASTER_ACCNO = M.NUM_BUDGETACCMAP_ACCOUNTNO
               AND A.NUM_ACCMASTER_GLCODE = M.NUM_BUDGETACCMAP_GLCODE
               AND A.NUM_ACCMASTER_ULBID = M.NUM_BUDGETACCMAP_ULBID
            WHERE M.NUM_BUDGETACCMAP_ULBID = P.NUM_BUDGETPROVISION_ULBID
              AND M.NUM_BUDGETACCMAP_ACCOUNTNO = P.VAR_BUDGETPROVISION_REQACCNO
              AND M.NUM_BUDGETACCMAP_GLCODE = P.VAR_BUDGETPROVISION_REQGLCODE
              AND M.NUM_BUDGETACCMAP_BUDGETPROV > 0
        ), 0) AS ACCOUNT_PROVISION,

        /* Work Provision */
        NVL((
            SELECT MAX(B.WORKPROVISION)
            FROM VW_BALANCEAMOUNT B
            WHERE B.ACCNO = P.VAR_BUDGETPROVISION_REQACCNO
              AND B.ULBID = P.NUM_BUDGETPROVISION_ULBID
        ), 0) AS WORK_PROVISION,

        /* Available Balance */
        (
            NVL((
                SELECT SUM(M.NUM_BUDGETACCMAP_BUDGETPROV)
                FROM AOAC_BUDGETACCMAP_DET M
                INNER JOIN AOAC_ACCMASTER_DEF A
                    ON A.NUM_ACCMASTER_ACCNO = M.NUM_BUDGETACCMAP_ACCOUNTNO
                   AND A.NUM_ACCMASTER_GLCODE = M.NUM_BUDGETACCMAP_GLCODE
                   AND A.NUM_ACCMASTER_ULBID = M.NUM_BUDGETACCMAP_ULBID
                WHERE M.NUM_BUDGETACCMAP_ULBID = P.NUM_BUDGETPROVISION_ULBID
                  AND M.NUM_BUDGETACCMAP_ACCOUNTNO = P.VAR_BUDGETPROVISION_REQACCNO
                  AND M.NUM_BUDGETACCMAP_GLCODE = P.VAR_BUDGETPROVISION_REQGLCODE
                  AND M.NUM_BUDGETACCMAP_BUDGETPROV > 0
            ), 0)
            -
            NVL((
                SELECT MAX(B.WORKPROVISION)
                FROM VW_BALANCEAMOUNT B
                WHERE B.ACCNO = P.VAR_BUDGETPROVISION_REQACCNO
                  AND B.ULBID = P.NUM_BUDGETPROVISION_ULBID
            ), 0)
        ) AS AVAILABLE_BALANCE,

        /* Remaining Provision */
        (
            NVL((
                SELECT SUM(M.NUM_BUDGETACCMAP_BUDGETPROV)
                FROM AOAC_BUDGETACCMAP_DET M
                INNER JOIN AOAC_ACCMASTER_DEF A
                    ON A.NUM_ACCMASTER_ACCNO = M.NUM_BUDGETACCMAP_ACCOUNTNO
                   AND A.NUM_ACCMASTER_GLCODE = M.NUM_BUDGETACCMAP_GLCODE
                   AND A.NUM_ACCMASTER_ULBID = M.NUM_BUDGETACCMAP_ULBID
                WHERE M.NUM_BUDGETACCMAP_ULBID = P.NUM_BUDGETPROVISION_ULBID
                  AND M.NUM_BUDGETACCMAP_ACCOUNTNO = P.VAR_BUDGETPROVISION_REQACCNO
                  AND M.NUM_BUDGETACCMAP_GLCODE = P.VAR_BUDGETPROVISION_REQGLCODE
                  AND M.NUM_BUDGETACCMAP_BUDGETPROV > 0
            ), 0)
            -
            NVL((
                SELECT MAX(B.WORKPROVISION)
                FROM VW_BALANCEAMOUNT B
                WHERE B.ACCNO = P.VAR_BUDGETPROVISION_REQACCNO
                  AND B.ULBID = P.NUM_BUDGETPROVISION_ULBID
            ), 0)
            -
            NVL(P.NUM_BUDGETPROVISION_REQAMOUNT, 0)
        ) AS REMAINING_PROVISION,

        P.VAR_BUDGETPROVISION_BHD_ELIGIBLE,
        P.VAR_BUDGETPROVISION_BUDGETNO,
        P.VAR_BUDGETPROVISION_INSBY,
        P.DAT_BUDGETPROVISION_INSDATE,
        P.VAR_BUDGETPROVISION_AUTHBY,
        P.VAR_BUDGETPROVISION_AONAME,
        P.VAR_BUDGETPROVISION_AODESIG,
        P.VAR_BUDGETPROVISION_FISIBLEFLAG,
        P.VAR_BUDGETPROVISION_FINALOUTCOME,
        P.VAR_BUDGETPROVISION_NOTFISIBLEREASON,
        P.VAR_BUDGETPROVISION_ABHIPRAY,

        /* Multiple Zone Names */
        Z.ZONENAMES

    FROM AOMS_BUDGETPROVISION_MAS P

    INNER JOIN ADMINS.AOMS_DEPT_MAS D
        ON D.NUM_DEPT_ID = P.NUM_BUDGETPROVISION_DEPTID

    INNER JOIN AOAC_WORKTYPE_MAS W
        ON W.NUM_WORKTYPE_ID = P.NUM_BUDGETPROVISION_WORKID

    LEFT JOIN (
        SELECT
            NUM_BUDGETPROVZONE_PROVID,
            VAR_BUDGETPROVZONE_BUDGETNO,
            LISTAGG(VAR_BUDGETPROVZONE_ZONENAME, ', ')
                WITHIN GROUP (
                    ORDER BY NUM_BUDGETPROVZONE_ZONEID
                ) AS ZONENAMES
        FROM AOMS_BUDGETPROVISIONZONE_DET
        GROUP BY
            NUM_BUDGETPROVZONE_PROVID,
            VAR_BUDGETPROVZONE_BUDGETNO
    ) Z
        ON P.NUM_BUDGETPROVISION_ID = Z.NUM_BUDGETPROVZONE_PROVID
       AND P.VAR_BUDGETPROVISION_BUDGETNO = Z.VAR_BUDGETPROVZONE_BUDGETNO

    WHERE ${whereClause}
  `;

  const binds =
    budgetProvisionId != null
      ? { budgetProvisionId }
      : { registerNumber };

  const result = await executeQuery(sql, binds);

  if (!result.success) {
    throw new Error(result.error);
  }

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
