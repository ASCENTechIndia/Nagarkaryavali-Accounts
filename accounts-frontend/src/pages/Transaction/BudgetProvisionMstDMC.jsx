import React, { useEffect, useState } from "react";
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

const WORK_NATURES = [
  { value: "1", label: "प्रशासकीय विकास काम" },
  { value: "2", label: "मूलभूत सुविधा व देखभाल दुरुस्ती" },
  { value: "3", label: "पाणीपुरवठा व स्वच्छता काम" },
  { value: "4", label: "विद्युत व दिवाबत्ती काम" },
];

const BUDGET_HEADS = [
  {
    value: "101",
    label: "लेखाशीर्ष-१ (उदा. रस्ते व गटारे बांधकाम)",
    totalProvision: 25000000,
    availableBalance: 8500000,
  },
  {
    value: "102",
    label: "लेखाशीर्ष-२ (उदा. पाणीपुरवठा देखभाल)",
    totalProvision: 18000000,
    availableBalance: 4200000,
  },
  {
    value: "103",
    label: "लेखाशीर्ष-३ (उदा. विद्युत देयक)",
    totalProvision: 15000000,
    availableBalance: 900000,
  },
];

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
  isPermissible: "yes",
};

const BudgetProvisionMstDMC = () => {
  const location = useLocation();
  const { mode, provisionData } = location.state || {};
  const navigate = useNavigate();

  const { user } = useAuth();
  const token = user?.token;
  const ulbId = user?.ulbId;

  const [departments, setDepartments] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const BASE_URL = import.meta.env.VITE_BASE_URL;

  const fetchDepartments = async () => {
    try {
      const res = await axios.post(
        `${BASE_URL}/api/Receipt/departments`,
        {
          ulbid: Number(ulbId),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res?.data?.data) {
        setDepartments(res.data.data);
      }
    } catch (err) {
      console.error("Error fetching departments:", err);
    }
  };

  useEffect(() => {
    if (ulbId) {
      fetchDepartments();
    }
  }, [ulbId]);

  const formatCurrency = (num) => {
    const val = Number(num) || 0;
    const isNegative = val < 0;
    const absFormatted = Math.abs(val).toLocaleString("en-IN");
    return `${isNegative ? "-" : ""}₹ ${absFormatted}`;
  };

  const handleSubmit = async (values, { setSubmitting }) => {
    if (!values.vibhag) {
      Swal.fire({
        text: "कृपया विभागाचे नाव निवडा",
        confirmButtonColor: "#1e3a8a",
      });
      setSubmitting(false);
      return;
    }
    if (!values.workName || values.workName.trim() === "") {
      Swal.fire({
        text: "कामाचे नाव रिक्त असू शकत नाही",
        confirmButtonColor: "#1e3a8a",
      });
      setSubmitting(false);
      return;
    }
    if (!values.workNature) {
      Swal.fire({
        text: "कृपया कामाचे स्वरूप निवडा",
        confirmButtonColor: "#1e3a8a",
      });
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
      const selectedHead = BUDGET_HEADS.find((h) => h.value === values.budgetHead);
      const availableBalance = selectedHead?.availableBalance || 0;
      const requiredAmt = parseFloat(values.requiredAmount) || 0;
      const remainingAfter = availableBalance - requiredAmt;

      Swal.fire({
        title: "Saving...",
        text: "माहिती जतन होत आहे, कृपया प्रतीक्षा करा",
        allowOutsideClick: false,
        showConfirmButton: false,
        didOpen: () => Swal.showLoading(),
      });

      await new Promise((resolve) => setTimeout(resolve, 600));
      Swal.close();

      if (remainingAfter < 0 || values.isPermissible === "no") {
        Swal.fire({
          title: "प्रस्ताव अमान्य",
          text:
            remainingAfter < 0
              ? "तरतूद अपुरी आहे — हा प्रस्ताव आपोआप अमान्य होईल."
              : "लेखाशीर्ष प्रस्तावित कामासाठी अनुज्ञेय नसल्याने प्रस्ताव अमान्य झाला आहे.",
          confirmButtonColor: "#1e3a8a",
        }).then(() => {
          navigate("/Transactions/BudgetProvisionListDMC");
        });
      } else {
        Swal.fire({
          text: "लेखाशीर्ष उपलब्धता प्रमाणपत्र माहिती यशस्वीरित्या जतन झाली!",
          confirmButtonColor: "#1e3a8a",
        }).then(() => {
          navigate("/Transactions/BudgetProvisionListDMC");
        });
      }
    } catch (error) {
      console.error("Submission error:", error);
      Swal.fire({
        text: "सर्व्हर त्रुटी. कृपया नंतर प्रयत्न करा.",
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
        mode === 2 && provisionData
          ? {
              ...initialValues,
              vibhag: provisionData.deptId?.toString() || "",
              workName: provisionData.workName || "",
              workNature: provisionData.workNature || "1",
              selectedPrabhags: provisionData.prabhags || ["3", "4"],
              isOtherAdminWork: provisionData.isOtherAdminWork || false,
              requiredAmount: provisionData.requiredAmount?.toString() || "",
              budgetHead: provisionData.budgetHead || "103",
              isPermissible: provisionData.isPermissible || "yes",
            }
          : initialValues
      }
      enableReinitialize
      onSubmit={handleSubmit}
    >
      {({ values, handleChange, setFieldValue }) => {
        const selectedHead = BUDGET_HEADS.find(
          (h) => h.value === values.budgetHead
        );
        const totalProvision = selectedHead?.totalProvision || 0;
        const availableBalance = selectedHead?.availableBalance || 0;
        const requiredAmt = parseFloat(values.requiredAmount) || 0;
        const remainingProvision = availableBalance - requiredAmt;
        const isInsufficient = Boolean(values.budgetHead) && remainingProvision < 0;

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
                                    {WORK_NATURES.map((item) => (
                                    <SelectItem key={item.value} value={item.value}>
                                        {item.label}
                                    </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="flex flex-col gap-2">
                        <div className="sm:w-36 shrink-0 flex justify-start sm:justify-between items-center">
                                <Label text="प्रभाग क्रमांक (एक किंवा अधिक) :" className="w-auto sm:whitespace-nowrap" />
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
                                <Label text="प्रस्तावित कामासाठी आवश्यक रक्कम/निधी (₹, फक्त अंक) :" className="w-auto sm:whitespace-nowrap" />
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
                                <Label text="प्रस्तावित कामासाठी लेखाशीर्ष :" className="w-auto sm:whitespace-nowrap" />
                            </div>
                            <SearchableSelect
                                options={BUDGET_HEADS.map((h) => ({
                                    label: h.label,
                                    value: h.value,
                                }))}
                                value={values.budgetHead}
                                onChange={(option) =>
                                    setFieldValue("budgetHead", option?.value || "")
                                }
                                className="w-full h-9"
                            />
                        </div>
                    </div>

                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 divide-y divide-dashed divide-gray-300 text-sm">
                    <div className="flex justify-between items-center py-2">
                      <span className="text-gray-700">लेखाशीर्षातील एकूण तरतूद</span>
                      <span className="font-semibold text-gray-900">
                        {formatCurrency(totalProvision)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                      <span className="text-gray-700">लेखाशीर्षात शिल्लक तरतूद</span>
                      <span className="font-semibold text-gray-900">
                        {formatCurrency(availableBalance)}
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
                        <Label text="लेखाशीर्ष प्रस्तावित कामासाठी अनुज्ञेय आहे का?" className="w-auto sm:whitespace-nowrap" />
                    </div>
                    <div className="flex items-center gap-6 pt-1">
                      <label className="flex items-center gap-2 text-sm text-gray-800 cursor-pointer">
                        <Input
                          type="radio"
                          name="isPermissible"
                          value="yes"
                          checked={values.isPermissible === "yes"}
                          onChange={handleChange}
                        />
                        <span>हो</span>
                      </label>
                      <label className="flex items-center gap-2 text-sm text-gray-800 cursor-pointer">
                        <Input
                          type="radio"
                          name="isPermissible"
                          value="no"
                          checked={values.isPermissible === "no"}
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
                      disabled={isSubmitting}
                    >
                      Submit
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