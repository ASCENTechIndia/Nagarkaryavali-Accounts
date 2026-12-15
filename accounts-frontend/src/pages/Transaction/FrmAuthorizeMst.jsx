import { Formik, Form } from "formik";
import { motion } from "framer-motion";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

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

  const [isSubmitting, setIsSubmitting] = useState(false);

  const initialValues = {
    departmentName: "पंचवटी परिसरतील रस्ता दुरुस्तीकरण",
    workName: "पंचवटी परिसरतील रस्ता दुरुस्तीकरण",
    workType: "प्रशासकीय विकास काम",
    proposalNo: "3",
    requiredFunds: "15,00,000",
    accountHead: "लेखाशीर्ष-1 (उदा. स्थावर विकास)",
    isAccountHeadApproved: "हो",
    estimatedExpenditure: "5,00,000",
    tenderAmount: "3,20,000",
    requiredTenderAmount: "15,00,000",
    tenderFeesAmount: "3,05,000",
    proposalAvailableFunds: "प्रस्ताव योग्य असून तरतुद उपलब्ध आहे.",
    isOfficerApproved: "true",
    isFundsAvailable: "true",
    finalDecision: "approved",
    rejectionReason: "",
    aoName: "श्री. अ. व. पाटील",
    designation: "लेखा अधिकारी, धुळे महानगरपालिका",
  };

  const handleSave = async (values) => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      console.log("Submitting Authorization Master:", values);

      Swal.fire({
        text: "माहिती यशस्वीरित्या साठवली गेली",
        confirmButtonColor: "#1e3a8a",
      }).then(() => {
        navigate("/Transactions/FrmAuthorizeList");
      });
    } catch (err) {
      console.error("SAVE ERROR:", err);
      Swal.fire({
        text: "Error while saving",
        confirmButtonColor: "#1e3a8a",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Formik
      initialValues={initialValues}
      onSubmit={(values) => {
        handleSave(values);
      }}
    >
      {({ values, handleChange, setFieldValue }) => {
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
                  {/* Top Form Grid - Editable Summary Fields */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 rounded-lg p-4 sm:p-6 whitespace-nowrap">
                    <div>
                      <Label text="विभागाचे नाव" />
                      <Input
                        name="departmentName"
                        value={values.departmentName}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <Label text="कामाचे नाव" />
                      <Input
                        name="workName"
                        value={values.workName}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <Label text="कामाचे स्वरूप" />
                      <Input
                        name="workType"
                        value={values.workType}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <Label text="प्रभाग क्रमांक" />
                      <Input
                        name="proposalNo"
                        value={values.proposalNo}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <Label text="आवश्यक रक्कम/निधी" />
                      <Input
                        name="requiredFunds"
                        value={values.requiredFunds}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <Label text="लेखाशीर्ष" />
                      <Input
                        name="accountHead"
                        value={values.accountHead}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <Label text="लेखाशीर्ष अनुज्ञेय आहे का?" />
                      <Select
                        value={values.isAccountHeadApproved}
                        onValueChange={(v) => setFieldValue("isAccountHeadApproved", v)}
                      >
                        <SelectTrigger className="w-full border rounded-md">
                          <SelectValue placeholder="-- विकल्प निवडा --" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="हो">हो</SelectItem>
                          <SelectItem value="नाही">नाही</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label text="एकूण तरतूद" />
                      <Input
                        name="estimatedExpenditure"
                        value={values.estimatedExpenditure}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <Label text="शिल्लक तरतूद" />
                      <Input
                        name="tenderAmount"
                        value={values.tenderAmount}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <Label text="आवश्यक तरतूद" />
                      <Input
                        name="requiredTenderAmount"
                        value={values.requiredTenderAmount}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <Label text="शिल्लक राहणारी तरतूद" />
                      <Input
                        name="tenderFeesAmount"
                        value={values.tenderFeesAmount}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  {/* अनिर्णय Section */}
                  <div className=" pl-6">
                    <Label text="अभिप्राय" className="text-sm font-semibold text-gray-800" />
                    <textarea
                      name="proposalAvailableFunds"
                      value={values.proposalAvailableFunds}
                      onChange={handleChange}
                      rows={2}
                      className="w-full border border-gray-300 rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-900"
                    />
                  </div>

                  {/* Radio 1 and Radio 2 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 rounded-lg p-4 sm:p-6 whitespace-nowrap">
                    <Label
                      text="लेखाशीर्ष प्रस्तावित कामासाठी अनुज्ञेय/योग्य आहे का?"
                      className="text-sm font-semibold text-gray-800 "
                    />
                    <div className="flex items-center gap-6">
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <input
                          type="radio"
                          name="isOfficerApproved"
                          value="true"
                          checked={values.isOfficerApproved === "true"}
                          onChange={handleChange}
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
                          onChange={handleChange}
                          className="accent-blue-900 w-4 h-4"
                        />
                        नाही
                      </label>
                    </div>

                    <Label
                      text="प्रस्तावित लेखाशीर्षातून आर्थिक तरतूद उपलब्ध करून देण्यास सहमती आहे का?"
                      className="text-sm font-semibold text-gray-800 "
                    />
                    <div className="flex items-center gap-6">
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <input
                          type="radio"
                          name="isFundsAvailable"
                          value="true"
                          checked={values.isFundsAvailable === "true"}
                          onChange={handleChange}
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
                          onChange={handleChange}
                          className="accent-blue-900 w-4 h-4"
                        />
                        नाही
                      </label>
                    </div>
                  </div>

                  {/* अंतिम निर्णय */}
                  <div className="pl-6">
                    <Label text="अंतिम निर्णय" className="text-sm font-semibold text-gray-800" />
                    <Select
                      value={values.finalDecision}
                      onValueChange={(v) => setFieldValue("finalDecision", v)}
                    >
                      <SelectTrigger className="w-full border border-gray-300 rounded-md">
                        <SelectValue placeholder="-- विकल्प निवडा --" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="approved">प्रस्ताव मान्य</SelectItem>
                        <SelectItem value="rejected">प्रस्ताव अमान्य</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Reason */}
                  <div className="pl-6">
                    <Label
                      text="प्रस्ताव अमान्य करण्याचे कारण (अमान्य असल्यास आवश्यक)"
                      className="text-sm font-semibold text-gray-800 whitespace-nowrap"
                    />
                    <textarea
                      name="rejectionReason"
                      value={values.rejectionReason}
                      onChange={handleChange}
                      rows={2}
                      className="w-full border border-gray-300 rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-900"
                    />
                  </div>

                  {/* AO Name and Designation*/}
                  <div className="grid grid-cols-1 md:grid-cols-7 gap-6 rounded-lg sm:pt-2 pl-6 whitespace-nowrap">
                    <Label text="AO चे नाव" className="text-sm font-semibold text-gray-800" />
                    <Input
                      name="aoName"
                      value={values.aoName}
                      onChange={handleChange}
                      className="border-gray-800 focus-visible:ring-blue-900"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-7 gap-6 rounded-lg sm:pt-2 pl-6 whitespace-nowrap">
                    <Label text="पद" className="text-sm font-semibold text-gray-800" />
                    <Input
                      name="designation"
                      value={values.designation}
                      onChange={handleChange}
                      className="bg-gray-50 text-gray-700"
                    />
                  </div>

                  {/* Submit / Back */}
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
                      onClick={() => navigate("/Transactions/FrmAuthorizeList")}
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