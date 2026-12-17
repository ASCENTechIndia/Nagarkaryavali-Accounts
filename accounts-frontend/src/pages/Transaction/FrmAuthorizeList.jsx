import React, { useState, useEffect } from "react";
import { Formik, Form } from "formik";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ShadCNTable from "@/components/ui/table";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import Swal from "sweetalert2";

const FrmAuthorizeList = () => {
  const [tableData, setTableData] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(false);

  const { user } = useAuth();
  const navigate = useNavigate();

  const ulbId = user?.ulbId;
  const token = user?.token;
  const BASE_URL = import.meta.env.VITE_BASE_URL;

  const fetchBudgetProvisionAuthList = async () => {
    try {
      setLoading(true);
      Swal.fire({
        title: "Loading...",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const res = await axios.post(
        `${BASE_URL}/api/BudgetProvisionListDMC/budget-provision-auth-list`,
        { ulbId: Number(ulbId) },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const list = res?.data?.data?.list || [];
      setTableData(list);
    } catch (err) {
      console.error("Budget Provision List API Error:", err);
      Swal.fire({
        text: "माहिती लोड करता आली नाही",
        confirmButtonColor: "#1e3a8a",
      });
    } finally {
      Swal.close();
      setLoading(false);
    }
  };

  useEffect(() => {
    if (ulbId && token) {
      fetchBudgetProvisionAuthList();
    }
  }, [ulbId, token]);

  const handleNewAdd = () => {
    navigate("/Transactions/BudgetProvisionMstDMC", {
      state: { mode: 1 },
    });
  };

  const handleSelect = (row) => {
    navigate("/Transactions/FrmAuthorizeMst", {
      state: {
        mode: 2,
        provisionData: row
      },
    });
  };

  const headers = [
    "Select",
    "कामाचे नाव",
    "Budget Number",
    "आवश्यक रक्कम (₹)",
    "तरतूद रक्कम (₹)",
    "वापरलेली रक्कम (₹)",
    "शिल्लक रक्कम (₹)",
    "Status",
  ];

  const keyMapping = {
    Select: "select",
    "कामाचे नाव": "workName",
    "Budget Number": "budgetNumber",
    "आवश्यक रक्कम (₹)": "reqAmount",
    "तरतूद रक्कम (₹)": "provAmount",
    "वापरलेली रक्कम (₹)": "remAmount",
    "शिल्लक रक्कम (₹)": "totRemAmount",
    "Status": "status",
  };

  const initialValues = {};

  const filteredData = tableData.filter((row) => {
    if (!searchText.trim()) return true;
    const q = searchText.toLowerCase();
    return (
      row.VAR_BUDGETPROVISION_WORKNAME?.toLowerCase().includes(q) ||
      row.VAR_BUDGETPROVISION_BUDGETNO?.toLowerCase().includes(q) ||
      row.NUM_BUDGETPROVISION_ID?.toString().includes(q) ||
      row.VAR_BUDGETPROVISION_REQACCNO?.toLowerCase().includes(q)
    );
  });

  const formatCurrency = (num) => {
    const val = Number(num) || 0;
    return val.toLocaleString("en-IN");
  };

  return (
    <Formik enableReinitialize initialValues={initialValues} onSubmit={() => {}}>
      {() => {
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
          workName: row.VAR_BUDGETPROVISION_WORKNAME || "",
          budgetNumber: row.VAR_BUDGETPROVISION_BUDGETNO || "",
          reqAmount: formatCurrency(row.NUM_BUDGETPROVISION_REQAMOUNT),
          provAmount: formatCurrency(row.NUM_BUDGETPROVISION_PROVAMOUNT),
          remAmount: formatCurrency(row.NUM_BUDGETPROVISION_REMAMOUNT),
          totRemAmount: formatCurrency(row.NUM_BUDGETPROVISION_TOTREMAMOUNT),
          status: (
            <span className={`${row.NUM_BUDGETPROVISION_TOTREMAMOUNT > 0 ? "text-yellow-500 sm:bg-yellow-100"
            : "text-red-500 sm:bg-red-100"} sm:px-5 sm:py-1 sm:rounded-md`}>
              {row.NUM_BUDGETPROVISION_TOTREMAMOUNT > 0 ? "Pending" : "Rejected"}
            </span>
          )
        }));

        return (
          <Form>
            <div initial="hidden" animate="show">
              <Card className="shadow-sm border">
                <CardHeader className="border-b flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                  <CardTitle className="text-lg font-semibold">
                    लेखाशीर्ष उपलब्धता प्रमाणपत्र यादी
                  </CardTitle>

                  {/* <Button
                    type="button"
                    className="bg-blue-900 hover:bg-blue-800 text-white w-full sm:w-auto"
                    onClick={handleNewAdd}
                  >
                    नवीन जोडा
                  </Button> */}
                </CardHeader>

                <CardContent className="p-3 sm:p-4 md:p-6 space-y-4">
                  <div
                    className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-sm"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <span className="sm:w-32 font-medium">शोधा</span>
                      <div className="flex items-center gap-2 flex-1">
                        <span className="hidden sm:block">:</span>
                        <Input
                          type="text"
                          className="w-full h-9"
                          value={searchText}
                          onChange={(e) => setSearchText(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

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
                        className="min-w-[900px]"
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
            </div>
          </Form>
        );
      }}
    </Formik>
  );
};

export default FrmAuthorizeList;