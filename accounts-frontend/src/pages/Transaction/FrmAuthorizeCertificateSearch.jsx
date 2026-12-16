import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";

const FrmAuthorizeCertificateSearch = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const token = user?.token || localStorage.getItem("token") || "";
  const ulbId = user?.ulbId || localStorage.getItem("ulbId") || "930";

  const BASE_URL = import.meta.env.VITE_BASE_URL;

  const [registerNo, setRegisterNo] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  // Resolve approved/rejected from whatever the DB returns
  const resolveFinalDecision = (item) => {
    const outcome = String(item.VAR_BUDGETPROVISION_FINALOUTCOME || "")
      .trim()
      .toLowerCase();
    if (outcome === "approved" || outcome === "accept" || outcome === "a")
      return "approved";
    if (outcome === "rejected" || outcome === "reject" || outcome === "r")
      return "rejected";

    const flag = String(
      item.VAR_BUDGETPROVISION_FISIBLEFLAG ||
        item.VAR_BUDGETPROVISION_FISIBLE ||
        ""
    )
      .trim()
      .toUpperCase();
    if (flag === "A") return "approved";
    if (flag === "R") return "rejected";

    const fallback = String(item.VAR_FINAL_DECISION || "")
      .trim()
      .toLowerCase();
    if (fallback === "approved" || fallback === "rejected") return fallback;

    return "approved";
  };

  const handleSearchCertificate = async () => {
    const trimmedNo = registerNo?.trim();
    if (!trimmedNo) {
      Swal.fire({
        text: "कृपया शोधण्यासाठी प्रथम नोंदणी क्रमांक (Register Number) प्रविष्ट करा.",
        confirmButtonColor: "#1e3a8a",
      });
      return;
    }

    setIsSearching(true);

    try {
      Swal.fire({
        text: "माहिती शोधत आहे...",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const currentToken = token || localStorage.getItem("token") || "";
      const currentUlbId = ulbId || localStorage.getItem("ulbId") || 930;

      const reqHeaders = {};
      if (
        currentToken &&
        currentToken !== "undefined" &&
        currentToken !== "null"
      ) {
        reqHeaders.Authorization = `Bearer ${currentToken}`;
      }

      // 1. Search by budget/register number in the same table the procedure writes to
      const res = await axios.post(
        `${BASE_URL}/api/BudgetProvisionListDMC/getByRegisterNo`,
        {
          registerNumber: trimmedNo,
          ulbId: Number(currentUlbId),
        },
        { headers: reqHeaders }
      );

      console.log("📥 API Response getByRegisterNo:", res.data);

      const resPayload = res.data?.data;
      const item = resPayload?.data || resPayload?.list?.[0];

      if (!item) {
        Swal.close();
        Swal.fire({
          text: `नोंदणी क्रमांक "${trimmedNo}" ची माहिती आढळली नाही.`,
          confirmButtonColor: "#1e3a8a",
        });
        return;
      }

      console.log("ROW KEYS:", Object.keys(item));
      console.log("FINAL DECISION RAW:", {
        outcome: item.VAR_BUDGETPROVISION_FINALOUTCOME,
        flag: item.VAR_BUDGETPROVISION_FISIBLEFLAG,
        fallback: item.VAR_FINAL_DECISION,
      });

      // 2. Map real DB columns to the PDF helper's expected field names
      const certificateData = {
        registerNumber:
          item.VAR_BUDGETPROVISION_BUDGETNO ||
          item.VAR_REGISTER_NO ||
          trimmedNo,
        currentDate:
          item.DAT_BUDGETPROVISION_INSDATE || item.DATE_ENTRY || "",
        departmentName:
          item.DEPTNAME ||
          item.DEPT_MARNAME ||
          item.VAR_DEPARTMENT_NAME ||
          "",
        workName:
          item.VAR_BUDGETPROVISION_WORKNAME || item.VAR_WORK_NAME || "",
        workType: item.VAR_WORKTYPE_NAME || item.VAR_WORK_TYPE || "",
        proposalNo: item.ZONENAMES || item.NUM_PROPOSAL_NO || "",
        requiredFunds:
          item.NUM_BUDGETPROVISION_REQAMOUNT ??
          item.NUM_REQUIRED_FUNDS ??
          "",
        accountHead:
          item.VAR_BUDGETPROVISION_REQACCNO || item.VAR_ACCOUNT_HEAD || "",
        isAccountHeadApproved:
          item.VAR_BUDGETPROVISION_BHD_ELIGIBLE === "Y"
            ? "हो"
            : item.VAR_BUDGETPROVISION_BHD_ELIGIBLE === "N"
            ? "नाही"
            : item.VAR_IS_ACCOUNT_HEAD_APPROVED || "",
        estimatedExpenditure:
          item.NUM_BUDGETPROVISION_PROVAMOUNT ??
          item.NUM_ESTIMATED_EXP ??
          "",
        tenderAmount:
          item.NUM_BUDGETPROVISION_REMAMOUNT ??
          item.NUM_TENDER_AMOUNT ??
          "",
        requiredTenderAmount:
          item.NUM_BUDGETPROVISION_REQAMOUNT ??
          item.NUM_REQUIRED_TENDER_AMOUNT ??
          "",
        tenderFeesAmount:
          item.NUM_BUDGETPROVISION_TOTREMAMOUNT ??
          item.NUM_TENDER_FEES_AMOUNT ??
          "",
        rejectionReason:
          item.VAR_BUDGETPROVISION_NOTFISIBLEREASON ||
          item.VAR_REJECTION_REASON ||
          "",
        finalDecision: resolveFinalDecision(item),
        aoName:
          item.VAR_BUDGETPROVISION_AONAME ||
          item.VAR_BUDGETPROVISION_AUTHBY ||
          item.VAR_AO_NAME ||
          "",
        designation:
          item.VAR_BUDGETPROVISION_AODESIG || item.VAR_DESIGNATION || "",
      };

      // 3. Generate PDF from the same helper used on submit
      const pdfRes = await axios.post(
        `${BASE_URL}/api/BudgetProvisionListDMC/generateCertificatePdf`,
        {
          values: certificateData,
          ulbId: Number(currentUlbId),
        },
        {
          headers: reqHeaders,
          responseType: "blob",
        }
      );

      Swal.close();

      const blob = new Blob([pdfRes.data], { type: "application/pdf" });
      const blobUrl = window.URL.createObjectURL(blob);

      const newTab = window.open(blobUrl, "_blank");
      if (!newTab) {
        const link = document.createElement("a");
        link.href = blobUrl;
        link.setAttribute(
          "download",
          `Authorize_${certificateData.finalDecision}_${certificateData.registerNumber.replace(/\//g, "_")}.pdf`
        );
        document.body.appendChild(link);
        link.click();
        link.remove();
      }
    } catch (err) {
      Swal.close();
      console.error("Search/PDF Error:", err);
      Swal.fire({
        text:
          err?.response?.data?.message ||
          "माहिती शोधताना किंवा PDF तयार करताना त्रुटी आली.",
        confirmButtonColor: "#1e3a8a",
      });
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="px-2 sm:px-4 mt-4 sm:mt-6"
    >
      <Card className="border shadow-sm">
        <CardHeader className="border-b">
          <CardTitle className="text-lg font-semibold">
            लेखाशीर्ष उपलब्धता प्रमाणपत्र Search (Register Number)
          </CardTitle>
        </CardHeader>

        <CardContent className="p-4 sm:p-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 items-center">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <Label className="sm:w-52 text-gray-900 font-semibold text-sm shrink-0">
                Register Number :
              </Label>
              <Input
                name="registerNo"
                value={registerNo}
                onChange={(e) => setRegisterNo(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSearchCertificate();
                  }
                }}
                className="w-full sm:flex-1 text-gray-950 font-semibold border-gray-400 bg-white"
              />
            </div>

            <div className="flex gap-3">
              <Button
                type="button"
                onClick={handleSearchCertificate}
                disabled={isSearching}
                className="bg-blue-900 text-white px-6 w-full sm:w-auto"
              >
                {isSearching ? "शोधत आहे..." : "शोधा"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default FrmAuthorizeCertificateSearch;