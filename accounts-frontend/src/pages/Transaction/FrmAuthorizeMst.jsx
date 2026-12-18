import { Formik, Form } from "formik";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Swal from "sweetalert2";
import axios from "axios";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/context/AuthContext";

const FrmAuthorizeMst = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const token = user?.token;
  const ulbId = user?.ulbId;
  const userId = user?.userId;

  const BASE_URL = import.meta.env.VITE_BASE_URL;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [details, setDetails] = useState(null);

  const budgetProvisionId =
    location.state?.provisionData?.NUM_BUDGETPROVISION_ID ||
    location.state?.provisionData?.num_budgetprovision_id ||
    null;

  useEffect(() => {
    if (!budgetProvisionId || !token) return;

    const fetchDetails = async () => {
      try {
        Swal.fire({
          title: "Loading...",
          allowOutsideClick: false,
          didOpen: () => Swal.showLoading(),
        });

        const res = await axios.post(
          `${BASE_URL}/api/BudgetProvisionListDMC/budget-provision-auth-details`,
          { budgetProvisionId },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const item = res?.data?.data?.list?.[0] || null;
        setDetails(item);
      } catch (err) {
        console.error("Details fetch error:", err);
        Swal.fire({
          text: "तपशील लोड करता आले नाही",
          confirmButtonColor: "#1e3a8a",
        });
      } finally {
        Swal.close();
      }
    };

    fetchDetails();
  }, [budgetProvisionId, token, BASE_URL]);

  const formatCurrency = (val) => {
    const num = Number(val) || 0;
    return num.toLocaleString("en-IN");
  };

  const parseCurrency = (val) => {
    if (val === null || val === undefined || val === "") return 0;
    const n = Number(String(val).replace(/,/g, ""));
    return Number.isNaN(n) ? 0 : n;
  };

  const initialValues = {
  departmentName: details?.DEPT_NAME || details?.DEPT_MAR_NAME || "",
  workName: details?.VAR_BUDGETPROVISION_WORKNAME || "",
  workType: details?.VAR_WORKTYPE_NAME || "",
  proposalNo: details?.ZONENAMES || "",
  requiredFunds: formatCurrency(details?.NUM_BUDGETPROVISION_REQAMOUNT),
  accountHead: details?.VAR_BUDGETPROVISION_REQACCNO || "",
  isAccountHeadApproved:
    details?.VAR_BUDGETPROVISION_BHD_ELIGIBLE === "Y"
      ? "हो"
      : details?.VAR_BUDGETPROVISION_BHD_ELIGIBLE === "N"
      ? "नाही"
      : "",
  estimatedExpenditure: formatCurrency(details?.ACCOUNT_PROVISION),
  tenderAmount: formatCurrency(details?.AVAILABLE_BALANCE),
  requiredTenderAmount: formatCurrency(details?.NUM_BUDGETPROVISION_REQAMOUNT),
  tenderFeesAmount: formatCurrency(details?.REMAINING_PROVISION),
  proposalAvailableFunds: "",
  isOfficerApproved: "true",
  isFundsAvailable: "true",
  finalDecision: "approved",
  rejectionReason: "",
  aoName:
    details?.VAR_BUDGETPROVISION_AONAME ||
    details?.VAR_BUDGETPROVISION_AUTHBY ||
    user?.userName ||
    "",
  designation:
    details?.VAR_BUDGETPROVISION_AODESIG ||
    "",
};

  const handleSave = async (values) => {
    if (isSubmitting) return;

    if (
      values.finalDecision === "rejected" &&
      (!values.rejectionReason || values.rejectionReason.trim() === "")
    ) {
      Swal.fire({
        text: "प्रस्ताव अमान्य असल्यास कारण प्रविष्ट करणे आवश्यक आहे.",
        confirmButtonColor: "#1e3a8a",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        in_UserId: userId,
        in_ulbid: Number(ulbId),
        in_deptid:
          details?.NUM_BUDGETPROVISION_DEPTID != null
            ? Number(details.NUM_BUDGETPROVISION_DEPTID)
            : null,
        in_workname: values.workName || null,
        in_workid:
          details?.NUM_BUDGETPROVISION_WORKID != null
            ? Number(details.NUM_BUDGETPROVISION_WORKID)
            : null,
        in_reqamount: parseCurrency(values.requiredFunds),
        in_reqaccno: values.accountHead ? String(values.accountHead) : null,
        in_reqglcode: details?.VAR_BUDGETPROVISION_REQGLCODE
          ? String(details.VAR_BUDGETPROVISION_REQGLCODE)
          : null,
        in_ProvAmount: parseCurrency(values.estimatedExpenditure),
        in_RemAmount: parseCurrency(values.tenderAmount),
        in_TotRemAmount: parseCurrency(values.tenderFeesAmount),
        in_bhd_eligible:
          values.isAccountHeadApproved === "हो"
            ? "Y"
            : values.isAccountHeadApproved === "नाही"
            ? "N"
            : null,
        in_mode: 3,
        in_provid:
          budgetProvisionId != null ? Number(budgetProvisionId) : null,
        in_zonestr: details?.ZONENAMES || "",
        in_abhipray: values.proposalAvailableFunds || null,
        in_fisibleflag: values.finalDecision === "approved" ? "A" : "R",
        in_finaloutcome:
          values.finalDecision === "approved" ? "approved" : "rejected",
        in_notfisiblereason:
          values.finalDecision === "rejected"
            ? values.rejectionReason || null
            : null,
        in_aoname: values.aoName || null,
        in_aodesig: values.designation || null,
      };

      Swal.fire({
        title: "Saving...",
        text: "माहिती जतन होत आहे, कृपया प्रतीक्षा करा",
        allowOutsideClick: false,
        showConfirmButton: false,
        didOpen: () => Swal.showLoading(),
      });

      const res = await axios.post(
        `${BASE_URL}/api/BudgetProvisionListDMC/saveBudgetProvision`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const result = res?.data?.data;

      if (!result?.success) {
        Swal.close();
        Swal.fire({
          title: "Error",
          text: result?.message || "माहिती जतन करता आली नाही",
          confirmButtonColor: "#1e3a8a",
        });
        return;
      }

      let latest = details;
      try {
        const detRes = await axios.post(
          `${BASE_URL}/api/BudgetProvisionListDMC/budget-provision-auth-details`,
          { budgetProvisionId: Number(budgetProvisionId) },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        latest = detRes?.data?.data?.list?.[0] || details;
      } catch (e) {
        console.error("Post-save details fetch failed:", e);
      }

      const pdfValues = {
        registerNumber: latest?.VAR_BUDGETPROVISION_BUDGETNO || "",
        currentDate: latest?.DAT_BUDGETPROVISION_INSDATE || "",
        finalDecision: values.finalDecision,
        fisibleFlag: values.finalDecision === "approved" ? "A" : "R",

        departmentName: values.departmentName,
        workName: values.workName,
        workType: values.workType,
        proposalNo: values.proposalNo,
        requiredFunds: values.requiredFunds,
        accountHead: values.accountHead,
        isAccountHeadApproved: values.isAccountHeadApproved,

        savedProvision: latest?.SAVED_PROVISION ?? "",
        savedRemaining: latest?.SAVED_REMAINING ?? "",
        savedTotalRemaining: latest?.SAVED_TOTAL_REMAINING ?? "",
        accountProvision: latest?.ACCOUNT_PROVISION ?? "",
        workProvision: latest?.WORK_PROVISION ?? "",
        availableBalance: latest?.AVAILABLE_BALANCE ?? "",
        remainingProvision: latest?.REMAINING_PROVISION ?? "",

        rejectionReason: values.rejectionReason,
        aoName: values.aoName,
        designation: values.designation,
      };

      try {
        const pdfRes = await axios.post(
          `${BASE_URL}/api/BudgetProvisionListDMC/generateCertificatePdf`,
          { values: pdfValues, ulbId: Number(ulbId) },
          {
            headers: { Authorization: `Bearer ${token}` },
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
            `Authorize_${values.finalDecision}_${(
              pdfValues.registerNumber || "certificate"
            ).replace(/\//g, "_")}.pdf`
          );
          document.body.appendChild(link);
          link.click();
          link.remove();
        }

        setTimeout(() => window.URL.revokeObjectURL(blobUrl), 60000);
      } catch (pdfErr) {
        Swal.close();
        console.error("PDF generate/open error:", pdfErr);
        Swal.fire({
          text: "माहिती साठवली गेली, परंतु PDF तयार करता आले नाही.",
          confirmButtonColor: "#1e3a8a",
        });
      }

      Swal.fire({
        text: result.message || "माहिती यशस्वीरित्या साठवली गेली",
        confirmButtonColor: "#1e3a8a",
      }).then(() => {
        navigate("/Transactions/FrmAuthorizeList");
      });
    } catch (err) {
      console.error("SAVE ERROR:", err);
      Swal.close();
      Swal.fire({
        text:
          err?.response?.data?.message ||
          "सर्व्हर त्रुटी. कृपया नंतर प्रयत्न करा.",
        confirmButtonColor: "#1e3a8a",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!budgetProvisionId) {
    return (
      <Card className="m-4">
        <CardContent className="p-6 text-center text-gray-600">
          कृपया यादीतून एक प्रस्ताव निवडा.
        </CardContent>
      </Card>
    );
  }

  return (
    <Formik
      initialValues={initialValues}
      enableReinitialize
      onSubmit={(values) => handleSave(values)}
    >
      {({ values, handleChange, setFieldValue }) => {
        const isAnyRadioNo =
          values.isOfficerApproved === "false" ||
          values.isFundsAvailable === "false";

        const syncDecision = (field, value) => {
          setFieldValue(field, value);
          const nextOfficer =
            field === "isOfficerApproved" ? value : values.isOfficerApproved;
          const nextFunds =
            field === "isFundsAvailable" ? value : values.isFundsAvailable;
          const shouldReject =
            nextOfficer === "false" || nextFunds === "false";
          setFieldValue("finalDecision", shouldReject ? "rejected" : "approved");
        };

        const handleDecisionChange = (v) => {
          if (isAnyRadioNo && v === "approved") {
            Swal.fire({
              text: "एखादा पर्याय 'नाही' असल्यास प्रस्ताव अमान्य मानला जाईल.",
              confirmButtonColor: "#1e3a8a",
            });
            return;
          }
          setFieldValue("finalDecision", v);
          if (v === "approved") {
            setFieldValue("isOfficerApproved", "true");
            setFieldValue("isFundsAvailable", "true");
          }
        };

        return (
          <Form>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Card className="border shadow-sm bg-white">
                <CardHeader className="border-b pb-4">
                  <CardTitle className="text-xl font-bold text-gray-800">
                    लेखाशीर्ष उपलब्धता प्रमाणपत्र / AO Authorize Form
                  </CardTitle>
                </CardHeader>

                <CardContent className="px-4 sm:px-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4 rounded-lg p-4 sm:p-6">
                     
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-semibold text-gray-800 w-40 shrink-0">
                        विभागाचे नाव :
                      </span>
                      <span className="text-sm font-semibold text-gray-900 truncate">
                        {values.departmentName || "-"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-semibold text-gray-800 w-40 shrink-0">
                        कामाचे नाव :
                      </span>
                      <span className="text-sm font-semibold text-gray-900 truncate">
                        {values.workName || "-"}
                      </span>
                    </div>

                     
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-semibold text-gray-800 w-40 shrink-0">
                        कामाचे स्वरूप :
                      </span>
                      <span className="text-sm font-semibold text-gray-900 truncate">
                        {values.workType || "-"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-semibold text-gray-800 w-40 shrink-0">
                        प्रभाग क्रमांक :
                      </span>
                      <span className="text-sm font-semibold text-gray-900 whitespace-normal">
                        {values.proposalNo || "-"}
                      </span>
                    </div>

                     
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-semibold text-gray-800 w-40 shrink-0">
                        आवश्यक रक्कम/निधी :
                      </span>
                      <span className="text-sm font-semibold text-gray-900">
                        ₹ {values.requiredFunds || "0"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-semibold text-gray-800 w-40 shrink-0">
                        लेखाशीर्ष :
                      </span>
                      <span className="text-sm font-semibold text-gray-900 truncate">
                        {values.accountHead || "-"}
                      </span>
                    </div>

                     
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-semibold text-gray-800 w-40 shrink-0">
                        लेखाशीर्ष अनुज्ञेय आहे का? :
                      </span>
                      <span className="text-sm font-semibold text-gray-900">
                        {values.isAccountHeadApproved || "-"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-semibold text-gray-800 w-40 shrink-0">
                        एकूण तरतूद :
                      </span>
                      <span className="text-sm font-semibold text-gray-900">
                        ₹ {values.estimatedExpenditure || "0"}
                      </span>
                    </div>

                     
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-semibold text-gray-800 w-40 shrink-0">
                        शिल्लक तरतूद :
                      </span>
                      <span className="text-sm font-semibold text-gray-900">
                        ₹ {values.tenderAmount || "0"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-semibold text-gray-800 w-40 shrink-0">
                        आवश्यक तरतूद :
                      </span>
                      <span className="text-sm font-semibold text-gray-900">
                        ₹ {values.requiredTenderAmount || "0"}
                      </span>
                    </div>

                     
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-semibold text-gray-800 w-40 shrink-0">
                        शिल्लक राहणारी तरतूद :
                      </span>
                      <span className="text-sm font-semibold text-gray-900">
                        ₹ {values.tenderFeesAmount || "0"}
                      </span>
                    </div>
                  </div>

                  <div className="pl-6">
                    <Label
                      text="अभिप्राय"
                      className="text-sm font-semibold text-gray-800"
                    />
                    <textarea
                      name="proposalAvailableFunds"
                      value={values.proposalAvailableFunds}
                      onChange={handleChange}
                      rows={2}
                      className="w-full border border-gray-300 rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-900"
                    />
                  </div>

                   
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 rounded-lg p-4 sm:p-6 whitespace-nowrap">
                    <Label
                      text="लेखाशीर्ष प्रस्तावित कामासाठी अनुज्ञेय/योग्य आहे का?"
                      className="text-sm font-semibold text-gray-800"
                    />
                    <div className="flex items-center gap-6">
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <input
                          type="radio"
                          name="isOfficerApproved"
                          value="true"
                          checked={values.isOfficerApproved === "true"}
                          onChange={() => syncDecision("isOfficerApproved", "true")}
                          className="accent-blue-900 w-4 h-4"
                        />
                        हो
                      </label>
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <input
                          type="radio"
                          name="isOfficerApproved"
                          value="false"
                          checked={values.isOfficerApproved === "false"}
                          onChange={() => syncDecision("isOfficerApproved", "false")}
                          className="accent-blue-900 w-4 h-4"
                        />
                        नाही
                      </label>
                    </div>

                    <Label
                      text="प्रस्तावित लेखाशीर्षातून आर्थिक तरतूद उपलब्ध करून देण्यास सहमती आहे का?"
                      className="text-sm font-semibold text-gray-800"
                    />
                    <div className="flex items-center gap-6">
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <input
                          type="radio"
                          name="isFundsAvailable"
                          value="true"
                          checked={values.isFundsAvailable === "true"}
                          onChange={() => syncDecision("isFundsAvailable", "true")}
                          className="accent-blue-900 w-4 h-4"
                        />
                        हो
                      </label>
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <input
                          type="radio"
                          name="isFundsAvailable"
                          value="false"
                          checked={values.isFundsAvailable === "false"}
                          onChange={() => syncDecision("isFundsAvailable", "false")}
                          className="accent-blue-900 w-4 h-4"
                        />
                        नाही
                      </label>
                    </div>
                  </div>

                   
                  <div className="pl-6">
                    <Label
                      text="अंतिम निर्णय"
                      className="text-sm font-semibold text-gray-800"
                    />
                    <Select
                      value={values.finalDecision}
                      onValueChange={handleDecisionChange}
                    >
                      <SelectTrigger className="w-full border border-gray-300 rounded-md">
                        <SelectValue placeholder="-- विकल्प निवडा --" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="approved">प्रस्ताव मान्य</SelectItem>
                        <SelectItem value="rejected">प्रस्ताव अमान्य</SelectItem>
                      </SelectContent>
                    </Select>
                    {isAnyRadioNo && (
                      <p className="text-xs text-red-600 pt-1">
                        एखादा पर्याय 'नाही' निवडल्यामुळे प्रस्ताव आपोआप अमान्य
                        मानला जाईल.
                      </p>
                    )}
                  </div>

                   
                  <div className="pl-6">
                    <Label
                      text={
                        values.finalDecision === "rejected"
                          ? "प्रस्ताव अमान्य करण्याचे कारण (आवश्यक)"
                          : "प्रस्ताव अमान्य करण्याचे कारण"
                      }
                      className="text-sm font-semibold text-gray-800 whitespace-nowrap"
                    />
                    <textarea
                      name="rejectionReason"
                      value={values.rejectionReason}
                      onChange={handleChange}
                      rows={2}
                      className={`w-full border rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 ${
                        values.finalDecision === "rejected"
                          ? "border-red-500"
                          : "border-gray-300"
                      }`}
                    />
                    {values.finalDecision === "rejected" &&
                      (!values.rejectionReason ||
                        values.rejectionReason.trim() === "") && (
                        <p className="text-xs text-red-600 pt-1">
                          कृपया अमान्य करण्याचे कारण प्रविष्ट करा.
                        </p>
                      )}
                  </div>

                   
                  <div className="grid grid-cols-1 md:grid-cols-7 gap-6 rounded-lg sm:pt-2 pl-6 whitespace-nowrap">
                    <Label
                      text="AO चे नाव"
                      className="text-sm font-semibold text-gray-800"
                    />
                    <Input
                      name="aoName"
                      value={values.aoName}
                      onChange={handleChange}
                    />
                  </div>

                  
                  <div className="grid grid-cols-1 md:grid-cols-7 gap-6 rounded-lg sm:pt-2 pl-6 whitespace-nowrap">
                    <Label
                      text="पद"
                      className="text-sm font-semibold text-gray-800"
                    />
                    <Input
                      name="designation"
                      value={values.designation}
                      onChange={handleChange}
                    />
                  </div>

                   
                  <div className="pt-2 flex justify-center gap-3">
                    <Button
                      type="submit"
                      className="bg-blue-900 hover:bg-blue-800 text-white"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Saving..." : "Submit Information"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        navigate("/Transactions/FrmAuthorizeList")
                      }
                    >
                      परत
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </Form>
        );
      }}
    </Formik>
  );
};

export default FrmAuthorizeMst;