import React, { useEffect, useState, useCallback, useRef } from "react";
import { Formik, Form } from "formik";
import { motion } from "framer-motion";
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
import SearchableSelect from "@/components/SearchableSelect";
import { useAuth } from "@/context/AuthContext";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";

const PRABHAG_NUMBERS = Array.from({ length: 19 }, (_, i) => (i + 1).toString());

const container = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { staggerChildren: 0.08 } },
};

const initialValues = {
  vibhag: "",
  workName: "",
  workNature: "",
  selectedPrabhags: [],
  isOtherAdminWork: false,
  requiredAmount: "",
  budgetHead: "",
  isPermissible: "Y",
};

const BudgetProvisionMstDMC = () => {
  const location = useLocation();
  const { mode, provisionData } = location.state || {};
  const navigate = useNavigate();

  const { user } = useAuth();
  const token = user?.token;
  const ulbId = user?.ulbId;
  const userId = user?.userId;
  console.log("User: ", user);

  const [departments, setDepartments] = useState([]);
  const [workTypes, setWorkTypes] = useState([]);
  const [budgetAccounts, setBudgetAccounts] = useState([]);
  const [accountProvision, setAccountProvision] = useState(0);
  const [workProvision, setWorkProvision] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingProvision, setLoadingProvision] = useState(false);
  const [accountProvisionGlCode, setAccountProvisionGlCode] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [details, setDetails] = useState(null);

  //
  const [provisionLoaded, setProvisionLoaded] = useState(false);
  const insufficientAlertShown = useRef(false);

  const budgetProvisionId = provisionData?.NUM_BUDGETPROVISION_ID ??
    provisionData?.num_budgetprovision_id ?? null;

  const BASE_URL = import.meta.env.VITE_BASE_URL;

  const authHeaders = useCallback(
    () => ({ headers: { Authorization: `Bearer ${token}` } }),
    [token]
  );

  const fetchDepartments = useCallback(async () => {
    try {
      const res = await axios.post(
        `${BASE_URL}/api/Receipt/departments`,
        { ulbid: Number(ulbId) },
        authHeaders()
      );
      if (res?.data?.data) setDepartments(res.data.data);
    } catch (err) {
      console.error("Error fetching departments:", err);
    }
  }, [BASE_URL, ulbId, authHeaders]);

  const fetchWorkTypes = useCallback(async () => {
    try {
      const res = await axios.get(
        `${BASE_URL}/api/BudgetProvisionListDMC/getWorkType`,
        { params: { ulbId }, ...authHeaders() }
      );
      const list = res?.data?.data?.list || [];
      setWorkTypes(list);
    } catch (err) {
      console.error("Error fetching work types:", err);
    }
  }, [BASE_URL, ulbId, authHeaders]);

  const fetchBudgetAccounts = useCallback(async () => {
    try {
      const res = await axios.get(
        `${BASE_URL}/api/BudgetProvisionListDMC/getBudgetAccount`,
        { params: { ulbId }, ...authHeaders() }
      );
      const list = res?.data?.data?.list || [];
      setBudgetAccounts(list);
    } catch (err) {
      console.error("Error fetching budget accounts:", err);
    }
  }, [BASE_URL, ulbId, authHeaders]);

  const fetchAccountProvision = useCallback(
    async (accountNo) => {
      if (!accountNo) {
        setAccountProvision(0);
        setAccountProvisionGlCode(null);
        return;
      }
      setLoadingProvision(true);
      try {
        const res = await axios.get(
          `${BASE_URL}/api/BudgetProvisionListDMC/getAccountBudgetProvision`,
          { params: { ulbId, accountNo }, ...authHeaders() }
        );
        const list = res?.data?.data?.list || [];

        const total = list.reduce(
          (sum, row) => sum + (Number(row.AMOUNT) || 0),
          0
        );
        setAccountProvision(total);

        const glCode = list.length > 0 ? list[0].GLCODE : null;
        setAccountProvisionGlCode(glCode != null ? String(glCode) : null);
      } catch (err) {
        console.error("Error fetching account provision:", err);
        setAccountProvision(0);
        setAccountProvisionGlCode(null);
      } finally {
        setLoadingProvision(false);
      }
    },
    [BASE_URL, ulbId, authHeaders]
  );

  const fetchWorkProvision = useCallback(
    async (accountNo) => {
      if (!accountNo) {
        setWorkProvision(0);
        return;
      }
      try {
        const res = await axios.get(
          `${BASE_URL}/api/BudgetProvisionListDMC/getWorkProvision`,
          { params: { ulbId, accountNo }, ...authHeaders() }
        );
        const list = res?.data?.data?.list || [];
        const total = list.reduce(
          (sum, row) => sum + (Number(row.WORKPROVISION) || 0),
          0
        );
        setWorkProvision(total);
      } catch (err) {
        console.error("Error fetching work provision:", err);
        setWorkProvision(0);
      }
    },
    [BASE_URL, ulbId, authHeaders]
  );

  useEffect(() => {
    if (!ulbId) return;
    fetchDepartments();
    fetchWorkTypes();
    fetchBudgetAccounts();
  }, [ulbId, fetchDepartments, fetchWorkTypes, fetchBudgetAccounts]);

  useEffect(() => {
    if (mode !== 2 || !budgetProvisionId || !token) return;

    const fetchDetails = async () => {
      setDetailsLoading(true);
      try {
        Swal.fire({
          title: "Loading...",
          allowOutsideClick: false,
          didOpen: () => Swal.showLoading(),
        });

        const res = await axios.post(
          `${BASE_URL}/api/BudgetProvisionListDMC/budget-provision-auth-details`,
          { budgetProvisionId: Number(budgetProvisionId) },
          authHeaders()
        );

        const item = res?.data?.data?.list?.[0] || null;
        setDetails(item);

        if (item?.VAR_BUDGETPROVISION_REQACCNO) {
          const accountNo = String(item.VAR_BUDGETPROVISION_REQACCNO);
          await Promise.all([
            fetchAccountProvision(accountNo),
            fetchWorkProvision(accountNo),
          ]);
          //
          setProvisionLoaded(true);
        }
      } catch (err) {
        console.error("Details fetch error:", err);
        Swal.fire({
          text: "तपशील लोड करता आले नाही",
          confirmButtonColor: "#1e3a8a",
        });
      } finally {
        Swal.close();
        setDetailsLoading(false);
      }
    };

    fetchDetails();
  }, [mode, budgetProvisionId, token, BASE_URL, authHeaders, fetchAccountProvision, fetchWorkProvision]);

  const parseZoneNames = (zoneNames) => {
    if (!zoneNames) return { prabhags: [], isOtherAdminWork: false };

    const parts = String(zoneNames)
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const prabhags = [];
    let isOtherAdminWork = false;

    parts.forEach((p) => {
      if (/^\d+$/.test(p)) {
        if (Number(p) === 99) {
          isOtherAdminWork = true;
        } else {
          prabhags.push(p);
        }
      } else {
        isOtherAdminWork = true;
      }
    });

    return { prabhags, isOtherAdminWork };
  };
  
  const formatCurrency = (num) => {
    const val = Number(num) || 0;
    const isNegative = val < 0;
    const absFormatted = Math.abs(val).toLocaleString("en-IN");
    return `${isNegative ? "-" : ""}₹ ${absFormatted}`;
  };

  const handleSubmit = async (values, { setSubmitting }) => {
    if (!values.vibhag) {
      Swal.fire({ text: "कृपया विभागाचे नाव निवडा", confirmButtonColor: "#1e3a8a" });
      setSubmitting(false);
      return;
    }
    if (!values.workName || values.workName.trim() === "") {
      Swal.fire({ text: "कामाचे नाव रिक्त असू शकत नाही", confirmButtonColor: "#1e3a8a" });
      setSubmitting(false);
      return;
    }
    if (!values.workNature) {
      Swal.fire({ text: "कृपया कामाचे स्वरूप निवडा", confirmButtonColor: "#1e3a8a" });
      setSubmitting(false);
      return;
    }
    if (values.selectedPrabhags.length === 0 && !values.isOtherAdminWork) {
      Swal.fire({
        text: "कृपया किमान एक प्रभाग क्रमांक किंवा इतर प्रशासकीय काम निवडा",
        confirmButtonColor: "#1e3a8a",
      });
      setSubmitting(false);
      return;
    }
    if (!values.requiredAmount || Number(values.requiredAmount) <= 0) {
      Swal.fire({
        text: "कृपया प्रस्तावित कामासाठी आवश्यक रक्कम प्रविष्ट करा",
        confirmButtonColor: "#1e3a8a",
      });
      setSubmitting(false);
      return;
    }
    if (!values.budgetHead) {
      Swal.fire({
        text: "कृपया प्रस्तावित कामासाठी लेखाशीर्ष निवडा",
        confirmButtonColor: "#1e3a8a",
      });
      setSubmitting(false);
      return;
    }

    

    setIsSubmitting(true);

    try {
      const zoneParts = [];

      values.selectedPrabhags.forEach((prabhagNum) => {
        zoneParts.push(`${prabhagNum}$${prabhagNum}`);
      });

      if (values.isOtherAdminWork) {
        zoneParts.push("99$प्रभागाव्यतिरिक्त इतर प्रशासकीय काम");
      }

      const in_zonestr = zoneParts.join("#");

      const in_reqglcode = accountProvisionGlCode || null;

      const totalProvision = accountProvision || 0;
      const requiredAmt = parseFloat(values.requiredAmount) || 0;
      const remainingProvision = (workProvision || 0) - requiredAmt;

      const isEdit = mode === 2;

      const payload = {
        in_UserId: userId,
        in_ulbid: Number(ulbId),
        in_deptid: Number(values.vibhag),
        in_workname: values.workName.trim(),
        in_workid: Number(values.workNature),
        in_reqamount: requiredAmt,
        in_reqaccno: String(values.budgetHead),
        in_reqglcode: in_reqglcode,
        in_ProvAmount: totalProvision,
        in_RemAmount: requiredAmt,
        in_TotRemAmount: remainingProvision,
        in_bhd_eligible: values.isPermissible,
        in_mode: isEdit ? 2 : 1, 
        in_provid: isEdit ? Number(budgetProvisionId) : null,
        in_zonestr: in_zonestr,
        in_abhipray: null,
        in_fisibleflag: null,
        in_finaloutcome: null,
        in_notfisiblereason: null,
        in_aoname: null,
        in_aodesig: null,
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
        authHeaders()
      );

      Swal.close();

      const result = res?.data?.data;
      console.log("Result: ", result);
      console.log("res: ", res);

      if (result?.success) {
        Swal.fire({
          text: res?.data?.data.message,
          confirmButtonColor: "#1e3a8a",
        }).then(() => navigate("/Transactions/BudgetProvisionListDMC"));
      } else {
        Swal.fire({
          title: "Error",
          text: result?.message || "माहिती जतन करता आली नाही",
          confirmButtonColor: "#1e3a8a",
        });
      }
    } catch (error) {
      console.error("Submission error:", error);
      Swal.close();
      Swal.fire({
        text:
          error?.response?.data?.message ||
          "सर्व्हर त्रुटी. कृपया नंतर प्रयत्न करा.",
        confirmButtonColor: "#1e3a8a",
      });
    } finally {
      setIsSubmitting(false);
      setSubmitting(false);
    }
  };

  return (
    <Formik
      initialValues={
        mode === 2 && details
          ? (() => {
              const { prabhags, isOtherAdminWork } = parseZoneNames(
                details.ZONENAMES
              );
              return {
                ...initialValues,
                vibhag:
                  details.NUM_BUDGETPROVISION_DEPTID?.toString() || "",
                workName: details.VAR_BUDGETPROVISION_WORKNAME || "",
                workNature:
                  details.NUM_BUDGETPROVISION_WORKID?.toString() || "",
                selectedPrabhags: prabhags,
                isOtherAdminWork: isOtherAdminWork,
                requiredAmount:
                  details.NUM_BUDGETPROVISION_REQAMOUNT?.toString() || "",
                budgetHead: details.VAR_BUDGETPROVISION_REQACCNO
                ? String(details.VAR_BUDGETPROVISION_REQACCNO)
                : "",
                isPermissible:
                  details.VAR_BUDGETPROVISION_BHD_ELIGIBLE === "N" ? "N" : "Y",
              };
            })()
          : mode === 2 && provisionData
          ? {
              ...initialValues,
              vibhag:
                provisionData.num_budgetprovision_deptid?.toString() ||
                provisionData.NUM_BUDGETPROVISION_DEPTID?.toString() ||
                "",
              workName:
                provisionData.var_budgetprovision_workname ||
                provisionData.VAR_BUDGETPROVISION_WORKNAME ||
                "",
              workNature:
                provisionData.num_budgetprovision_workid?.toString() ||
                provisionData.NUM_BUDGETPROVISION_WORKID?.toString() ||
                "",
              requiredAmount:
                provisionData.num_budgetprovision_reqamount?.toString() ||
                provisionData.NUM_BUDGETPROVISION_REQAMOUNT?.toString() ||
                "",
              budgetHead:
                provisionData.var_budgetprovision_reqaccno ||
                provisionData.VAR_BUDGETPROVISION_REQACCNO
                  ? String(
                      provisionData.var_budgetprovision_reqaccno ||
                        provisionData.VAR_BUDGETPROVISION_REQACCNO
                    )
                  : "",
              isPermissible:
                provisionData.var_budgetprovision_bhd_eligible === "N" ||
                provisionData.VAR_BUDGETPROVISION_BHD_ELIGIBLE === "N"
                  ? "N"
                  : "Y",
            }
          : initialValues
      }
      enableReinitialize
      onSubmit={handleSubmit}
    >
      {({ values, handleChange, setFieldValue }) => {

        const totalProvision = accountProvision || 0;
        const availableBalance = (accountProvision - workProvision) || 0;
        const requiredAmt = parseFloat(values.requiredAmount) || 0;
        const remainingProvision = availableBalance - requiredAmt;
        // const isInsufficient = Boolean(values.budgetHead) && remainingProvision < 0;
        const isInsufficient = provisionLoaded && Boolean(values.budgetHead) && remainingProvision < 0;

        //
        if (isInsufficient && !insufficientAlertShown.current) {
          insufficientAlertShown.current = true;
          setTimeout(() => {
            Swal.fire({
              text: "तरतूद अपुरी आहे — हा प्रस्ताव आपोआप अमान्य होईल",
              confirmButtonColor: "#1e3a8a",
            });
          }, 0);
        }
        if (!isInsufficient) {
          insufficientAlertShown.current = false;
        }

        const handleBudgetHeadChange = async (option) => {
          const accountNo = option?.value || "";
          setFieldValue("budgetHead", accountNo);

          // 
          setProvisionLoaded(false);
          insufficientAlertShown.current = false;

          if (accountNo) {
            await Promise.all([
            fetchAccountProvision(accountNo),
            fetchWorkProvision(accountNo),
            ]);
            setProvisionLoaded(true);
          } else {
            setAccountProvision(0);
            setAccountProvisionGlCode(null);
            setWorkProvision(0);
          }
        };

        const handlePrabhagToggle = (prabhagNum) => {
          const exists = values.selectedPrabhags.includes(prabhagNum);
          if (exists) {
            setFieldValue(
              "selectedPrabhags",
              values.selectedPrabhags.filter((item) => item !== prabhagNum)
            );
          } else {
            setFieldValue("selectedPrabhags", [
              ...values.selectedPrabhags,
              prabhagNum,
            ]);
          }
        };

        console.log("budgetHead:", values.budgetHead);
        console.log("budgetAccounts length:", budgetAccounts.length);
        console.log(
          "match found:",
          budgetAccounts.some(
            (a) => String(a.ACCOUNTNO) === String(values.budgetHead)
          )
        );

        return (
          <Form>
            <motion.div variants={container} initial="hidden" animate="show">
              <Card className="shadow-sm border">
                <CardHeader className="border-b flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                  <CardTitle className="text-lg font-semibold">
                    लेखाशीर्ष उपलब्धता प्रमाणपत्र
                  </CardTitle>
                </CardHeader>

                <CardContent className="p-4 sm:p-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <div className="sm:w-36 shrink-0 flex justify-start sm:justify-between items-center">
                        <Label text="विभागाचे नाव" />
                        <span>:</span>
                      </div>
                      <Select
                        value={values.vibhag}
                        onValueChange={(v) => setFieldValue("vibhag", v)}
                      >
                        <SelectTrigger className="w-full h-9">
                          <SelectValue placeholder="-- विभाग निवडा --" />
                        </SelectTrigger>
                        <SelectContent>
                          {departments.map((d) => (
                            <SelectItem key={d.DEPTID} value={d.DEPTID.toString()}>
                              {d.DEPTNAME}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <div className="sm:w-36 shrink-0 flex justify-start sm:justify-between items-center">
                        <Label text="कामाचे नाव" />
                        <span>:</span>
                      </div>
                      <Input
                        name="workName"
                        type="text"
                        value={values.workName}
                        onChange={handleChange}
                        className="w-full h-9"
                      />
                    </div>

                    
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <div className="sm:w-36 shrink-0 flex justify-start sm:justify-between items-center">
                        <Label text="कामाचे स्वरूप" />
                        <span>:</span>
                      </div>
                      <Select
                        value={values.workNature}
                        onValueChange={(v) => setFieldValue("workNature", v)}
                      >
                        <SelectTrigger className="w-full h-9">
                          <SelectValue placeholder="-- कामाचे स्वरूप निवडा --" />
                        </SelectTrigger>
                        <SelectContent>
                          {workTypes.map((item) => (
                            <SelectItem
                              key={String(item.NUM_WORKTYPE_ID)}
                              value={String(item.NUM_WORKTYPE_ID)}
                            >
                              {item.VAR_WORKTYPE_NAME}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  
                  <div className="flex flex-col gap-2">
                    <div className="sm:w-36 shrink-0 flex justify-start sm:justify-between items-center">
                      <Label
                        text="प्रभाग क्रमांक (एक किंवा अधिक) :"
                        className="w-auto sm:whitespace-nowrap"
                      />
                    </div>
                    <div className="grid grid-cols-5 sm:grid-cols-10 gap-3 pt-1">
                      {PRABHAG_NUMBERS.map((num) => (
                        <label
                          key={num}
                          className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer select-none"
                        >
                          <Input
                            type="checkbox"
                            checked={values.selectedPrabhags.includes(num)}
                            onChange={() => handlePrabhagToggle(num)}
                          />
                          <span>{num}</span>
                        </label>
                      ))}
                    </div>

                    <div className="pt-1">
                      <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer select-none">
                        <Input
                          type="checkbox"
                          checked={values.isOtherAdminWork}
                          onChange={(e) =>
                            setFieldValue("isOtherAdminWork", e.target.checked)
                          }
                        />
                        <span>प्रभागाव्यतिरिक्त इतर प्रशासकीय काम</span>
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    <div className="flex flex-col gap-2">
                      <div className="sm:w-36 shrink-0 flex justify-start sm:justify-between items-center">
                        <Label
                          text="प्रस्तावित कामासाठी आवश्यक रक्कम/निधी (₹, फक्त अंक) :"
                          className="w-auto sm:whitespace-nowrap"
                        />
                      </div>
                      <Input
                        name="requiredAmount"
                        type="number"
                        value={values.requiredAmount}
                        onChange={handleChange}
                        className="w-full h-9"
                      />
                    </div>

                    
                    <div className="flex flex-col gap-2">
                      <div className="sm:w-36 shrink-0 flex justify-start sm:justify-between items-center">
                        <Label
                          text="प्रस्तावित कामासाठी लेखाशीर्ष :"
                          className="w-auto sm:whitespace-nowrap"
                        />
                      </div>
                      <SearchableSelect
                        options={budgetAccounts.map((acc) => ({
                          label: `${acc.ACCOUNTNO} - ${acc.ACCNAME}`,
                          value: String(acc.ACCOUNTNO),
                        }))}
                        value={budgetAccounts.length > 0 ? String(values.budgetHead || "") : ""}
                        onChange={handleBudgetHeadChange}
                        className="w-full h-9"
                      />
                    </div>
                  </div>

                  
                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 divide-y divide-dashed divide-gray-300 text-sm">
                    <div className="flex justify-between items-center py-2">
                      <span className="text-gray-700">लेखाशीर्षातील एकूण तरतूद</span>
                      <span className="font-semibold text-gray-900">
                        {loadingProvision ? "..." : formatCurrency(totalProvision)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                      <span className="text-gray-700">लेखाशीर्षात शिल्लक तरतूद</span>
                      <span className="font-semibold text-gray-900">
                        {loadingProvision ? "..." : formatCurrency(availableBalance)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                      <span className="text-gray-700">या कामासाठी आवश्यक तरतूद</span>
                      <span className="font-semibold text-gray-900">
                        {formatCurrency(requiredAmt)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-gray-700">
                        निधी उपलब्ध करून दिल्यानंतर शिल्लक राहणारी तरतूद
                      </span>
                      <span
                        className={`font-bold ${
                          isInsufficient ? "text-red-600" : "text-gray-900"
                        }`}
                      >
                        {formatCurrency(remainingProvision)}
                      </span>
                    </div>
                  </div>

                  {isInsufficient && (
                    <p className="text-sm font-semibold text-red-600">
                      तरतूद अपुरी आहे — हा प्रस्ताव आपोआप अमान्य होईल.
                    </p>
                  )}

                  
                  <div className="flex flex-col gap-2">
                    <div className="sm:w-36 shrink-0 flex justify-start sm:justify-between items-center">
                      <Label
                        text="लेखाशीर्ष प्रस्तावित कामासाठी अनुज्ञेय आहे का?"
                        className="w-auto sm:whitespace-nowrap"
                      />
                    </div>
                    <div className="flex items-center gap-6 pt-1">
                      <label className="flex items-center gap-2 text-sm text-gray-800 cursor-pointer">
                        <Input
                          type="radio"
                          name="isPermissible"
                          value="Y"
                          checked={values.isPermissible === "Y"}
                          onChange={handleChange}
                        />
                        <span>हो</span>
                      </label>
                      <label className="flex items-center gap-2 text-sm text-gray-800 cursor-pointer">
                        <Input
                          type="radio"
                          name="isPermissible"
                          value="N"
                          checked={values.isPermissible === "N"}
                          onChange={handleChange}
                        />
                        <span>नाही</span>
                      </label>
                    </div>
                  </div>

                  <hr />

                  <div className="flex flex-col sm:flex-row items-center justify-center flex-wrap gap-3 pt-4">
                    <Button
                      type="submit"
                      className="bg-blue-900 hover:bg-blue-800 text-white"
                      // disabled={isSubmitting}
                      disabled={isSubmitting || isInsufficient}
                    >
                      सादर करा
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        navigate("/Transactions/BudgetProvisionListDMC")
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

export default BudgetProvisionMstDMC;