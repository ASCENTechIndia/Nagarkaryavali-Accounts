import React, { useState, useEffect } from "react";
import { Formik, Form } from "formik";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ShadCNTable from "@/components/ui/table";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import Swal from "sweetalert2";

const container = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { staggerChildren: 0.08 } },
};

const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0 },
};

// Hardcoded records for direct table binding (matching FrmAuthorizeMst)
const HARDCODED_AUTHORIZATIONS = [
  {
    refno: 2001,
    trnsdate: "2026-12-10",
    deptId: 1,
    deptName: "पंचवटी परिसर",
    workName: "पंचवटी परिसरातील रस्ता दुरुस्तीकरण",
    workNature: "1",
    proposalNo: "3, 4",
    budgetHead: "101",
    budgetHeadName: "लेखाशीर्ष-१ (उदा. स्थावर विकास)",
    requiredAmount: 1500000,
    finalDecision: "approved",
    aoName: "श्री. अ. व. पाटील",
    status: "प्रस्ताव मान्य",
    username: "admin_dmc",
  },
  // {
  //   refno: 2002,
  //   trnsdate: "2026-12-11",
  //   deptId: 2,
  //   deptName: "देवपूर परिसर",
  //   workName: "देवपूर भागातील जलवाहिनी दुरुस्ती",
  //   workNature: "3",
  //   proposalNo: "7, 8",
  //   budgetHead: "102",
  //   budgetHeadName: "लेखाशीर्ष-२ (उदा. पाणीपुरवठा देखभाल)",
  //   requiredAmount: 1250000,
  //   finalDecision: "approved",
  //   aoName: "श्री. अ. व. पाटील",
  //   status: "प्रस्ताव मान्य",
  //   username: "clerk_water",
  // },
  // {
  //   refno: 2003,
  //   trnsdate: "2026-12-12",
  //   deptId: 1,
  //   deptName: "शहर परिसर",
  //   workName: "साक्री रोड मुख्य चौक गटार बांधकाम",
  //   workNature: "1",
  //   proposalNo: "12",
  //   budgetHead: "103",
  //   budgetHeadName: "लेखाशीर्ष-३ (उदा. विद्युत देयक)",
  //   requiredAmount: 3500000,
  //   finalDecision: "rejected",
  //   aoName: "श्री. अ. व. पाटील",
  //   status: "प्रस्ताव अमान्य",
  //   username: "je_civil",
  // },
];

const FrmAuthorizeList = () => {
  const [tableData, setTableData] = useState(HARDCODED_AUTHORIZATIONS);
  const [corporations, setCorporations] = useState([]);
  const [defaultMunicipality, setDefaultMunicipality] = useState("");
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(false);

  const { user } = useAuth();
  const navigate = useNavigate();

  const ulbId = user?.ulbId;
  const token = user?.token;
  const BASE_URL = import.meta.env.VITE_BASE_URL;

  const fetchCorporations = async () => {
    try {
      Swal.fire({
        title: "Loading...",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const res = await axios.post(
        `${BASE_URL}/api/Receipt/corporation`,
        {
          corp_id: ulbId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const corpData = res.data?.data || [];
      setCorporations(corpData);

      if (corpData.length > 0) {
        const defaultCorp = corpData[0].CORPORATIONID.toString();
        setDefaultMunicipality(defaultCorp);
      }
    } catch (err) {
      console.error("Corporation API Error:", err);
    } finally {
      Swal.close();
    }
  };

  useEffect(() => {
    if (ulbId) {
      fetchCorporations();
    }
  }, [ulbId]);

  const handleNewAdd = () => {
    navigate("/Transactions/FrmAuthorizeMst", {
      state: {
        mode: 1,
      },
    });
  };

  const handleSelect = (row) => {
    navigate("/Transactions/FrmAuthorizeMst", {
      state: {
        mode: 2,
        authorizationData: row,
      },
    });
  };

  const headers = [
    "निवडा",
    "संदर्भ क्र.",
    "दिनांक",
    "विभागाचे नाव",
    "कामाचे नाव",
    "प्रभाग क्र.",
    "लेखाशीर्ष",
    "आवश्यक रक्कम (₹)",
    "AO नाव",
    "स्थिती",
  ];

  const keyMapping = {
    निवडा: "select",
    "संदर्भ क्र.": "refno",
    दिनांक: "trnsdate",
    "विभागाचे नाव": "deptName",
    "कामाचे नाव": "workName",
    "प्रभाग क्र.": "proposalNo",
    लेखाशीर्ष: "budgetHeadName",
    "आवश्यक रक्कम (₹)": "requiredAmount",
    "AO नाव": "aoName",
    स्थिती: "status",
  };

  const initialValues = {
    municipality: defaultMunicipality,
  };

  const filteredData = tableData.filter((row) => {
    if (!searchText.trim()) return true;
    const q = searchText.toLowerCase();
    return (
      row.refno?.toString().toLowerCase().includes(q) ||
      row.deptName?.toLowerCase().includes(q) ||
      row.workName?.toLowerCase().includes(q) ||
      row.budgetHeadName?.toLowerCase().includes(q) ||
      row.aoName?.toLowerCase().includes(q) ||
      row.status?.toLowerCase().includes(q)
    );
  });

  return (
    <Formik enableReinitialize initialValues={initialValues} onSubmit={() => {}}>
      {({ values, setFieldValue }) => {
        const tableRows = filteredData.map((row) => ({
          select: (
            <Button
              type="button"
              variant="link"
              size="sm"
              className="text-blue-700 px-0 cursor-pointer hover:text-blue-900"
              onClick={() => handleSelect(row)}
            >
              निवडा
            </Button>
          ),
          refno: row.refno,
          trnsdate: row.trnsdate
            ? new Date(row.trnsdate).toLocaleDateString("en-GB")
            : "-",
          deptName: row.deptName || "-",
          workName: row.workName || "-",
          proposalNo: row.proposalNo || "-",
          budgetHeadName: row.budgetHeadName || "-",
          requiredAmount: row.requiredAmount?.toLocaleString("en-IN") || "0",
          aoName: row.aoName || "-",
          status: (
            <span
              className={`font-medium ${
                row.status?.includes("अमान्य")
                  ? "text-red-600"
                  : "text-green-700"
              }`}
            >
              {row.status}
            </span>
          ),
        }));

        return (
          <Form>
            <motion.div variants={container} initial="hidden" animate="show">
              <Card className="shadow-sm border">
                <CardHeader className="border-b flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                  <CardTitle className="text-lg font-semibold">
                    लेखाशीर्ष उपलब्धता प्रमाणपत्र / AO Authorize List
                  </CardTitle>

                  <Button
                    type="button"
                    className="bg-blue-900 hover:bg-blue-800 text-white w-full sm:w-auto"
                    onClick={handleNewAdd}
                  >
                    नवीन जोडा
                  </Button>
                </CardHeader>

                <CardContent className="p-3 sm:p-4 md:p-6 space-y-4">
                  <motion.div
                    variants={item}
                    className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-sm"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <span className="sm:w-32 font-medium">शोधा</span>
                      <div className="flex items-center gap-2 flex-1">
                        <span className="hidden sm:block">:</span>
                        <Input
                          type="text"
                          placeholder="विभाग, काम किंवा संदर्भ क्र. शोधा..."
                          className="w-full h-9"
                          value={searchText}
                          onChange={(e) => setSearchText(e.target.value)}
                        />
                      </div>
                    </div>
                  </motion.div>

                  {loading && (
                    <div className="flex justify-center items-center py-10">
                      <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-900 border-t-transparent" />
                    </div>
                  )}

                  {!loading && tableRows.length > 0 && (
                    <div className="w-full overflow-x-auto rounded-md border mt-4">
                      <ShadCNTable
                        headers={headers}
                        data={tableRows}
                        keyMapping={keyMapping}
                        pagination={false}
                        className="min-w-[1000px]"
                      />
                    </div>
                  )}

                  {!loading && tableRows.length === 0 && (
                    <p className="text-center text-gray-500 mt-4">
                      डेटा उपलब्ध नाही
                    </p>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </Form>
        );
      }}
    </Formik>
  );
};

export default FrmAuthorizeList;