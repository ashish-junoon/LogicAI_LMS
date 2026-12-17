import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Icon from "../utils/Icon";
import { GetEMIRepaymentList } from "../../api/loan";
import Button from "../utils/Button";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";

const LoanDetails = () => {
  const location = useLocation();
  const { applicationId, loanId } = location.state?.pera || {};

  const [emiList, setEmiList] = useState([]);
  const [emiDetails, setEmiDetails] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    const fetchEMIList = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await GetEMIRepaymentList({
          loan_id: loanId,
          application_id: applicationId,
        });

        if (!res?.status) {
          throw new Error(res?.message || "No EMI data found");
        }

        setEmiList(res?.data?.emi_repayment_list || []);
        setEmiDetails(res?.data?.emi_repayment_detail)
        setCurrentPage(1);
      } catch (err) {
        setError(err.message || "Something went wrong");
        setEmiList([]);
      } finally {
        setLoading(false);
      }
    };

    fetchEMIList();
  }, [loanId, applicationId]);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount || 0);

  const totalPages = Math.ceil(emiList.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = emiList.slice(indexOfFirstItem, indexOfLastItem);
  const pendingEMICount =
    emiList?.filter((emi) => emi?.emi_status?.toUpperCase() === "PENDING")
      .length || 0;

  const getStatusColor = (status) => {
    switch (status) {
      case "PAID":
        return "bg-emerald-100 text-emerald-700";
      case "PENDING":
        return "bg-amber-100 text-amber-700";
      case "OVERDUE":
        return "bg-red-100 text-red-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  const handleDownloadExcel = () => {
    if (!emiList?.length) {
      toast.warning("No EMI records available");
      return;
    }

    const excelData = emiList.map((item) => ({
      "Installment No.": item?.installment_no,
      "Collection ID": item?.collection_id,
      "Loan Id": loanId,
      Principal: item?.principal,
      "EMI Amount": item?.emi_amount,
      Interest: item?.interest,
      "Due Date": item?.due_date,
      "Paid Date": item?.emi_paid_date || "-",
      "EMI Status": item?.emi_status,
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "EMI List");
    XLSX.writeFile(workbook, `EMI_Schedule_${loanId ? loanId : ""}.xlsx`);
  };

  return (
    <>
      <div className="flex justify-end gap-2 mb-3">
        <Button
          onClick={() => toast.info("Update emi is not available yet!")}
          style="bg-green-700 text-white text-sm py-2"
        >
          Update EMI
        </Button>
        <Button
          onClick={() => {
            handleDownloadExcel();
          }}
          style="bg-slate-700 text-white text-sm py-2"
        >
          Download Schedule
        </Button>
      </div>

      <div className="my-2">
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-white rounded-md border border-slate-200 shadow-sm p-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                <Icon name="RiBankLine" size={16} color="#3B82F6" />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-medium uppercase">
                  Total EMI Amount
                </p>
                <p className="text-[14px] font-bold text-slate-700">
                  ₹ {emiDetails?.total_emi_amount || "-"}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-md border border-slate-200 shadow-sm p-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                <Icon
                  name="FaRupeeSign"
                  size={13}
                  color="#10B981"
                />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-medium uppercase">
                  Monthly EMI
                </p>
                <p className="text-[14px] font-bold text-slate-700">
                  ₹ {emiDetails?.emi_amount || "-"}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-md border border-slate-200 shadow-sm p-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
                <Icon name="RiPercentLine" size={16} color="#F59E0B" />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-medium uppercase">
                  Total EMI
                </p>
                <p className="text-[14px] font-bold text-slate-700">
                  {emiDetails?.total_emi_count || "-"}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-md border border-slate-200 shadow-sm p-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                <Icon name="PiClockCounterClockwiseBold" size={16} color="#8B5CF6" />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-medium uppercase">
                  EMI Left
                </p>
                <p className="text-[14px] font-bold text-slate-700">
                  {emiDetails?.pending_emi_count || "-"}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-md border border-slate-200 shadow-sm p-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                <Icon name="FaRupeeSign" size={13} color="#8B5CF6" />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-medium uppercase">
                  Disbursement Amount
                </p>
                <p className="text-[14px] font-bold text-slate-700">
                  {emiDetails?.disbursement_amount || "-"}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-md border border-slate-200 shadow-sm p-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                <Icon name="RiCalendarLine" size={16} color="#8B5CF6" />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-medium uppercase">
                  Disbursement Date
                </p>
                <p className="text-[14px] font-bold text-slate-700">
                  {emiDetails?.disbursement_date || "-"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-800">
              EMI Repayment Schedule
            </h3>
            <p className="text-xs font-medium text-slate-500 mt-0.5">
              Loan ID: {loanId || "-"}
            </p>
          </div>

          <span className="text-xs font-medium text-slate-500">
            Total EMI: {emiList.length}
          </span>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">
                  EMI No.
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">
                  Due Date
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600">
                  Principal
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600">
                  Interest
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600">
                  EMI Amount
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600">
                  Status
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="6"
                    className="py-8 text-center text-sm text-slate-500"
                  >
                    Loading EMI details...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan="6"
                    className="py-8 text-center text-sm text-red-500"
                  >
                    {error}
                  </td>
                </tr>
              ) : currentItems.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="py-8 text-center text-sm text-slate-500"
                  >
                    No EMI records found.
                  </td>
                </tr>
              ) : (
                currentItems.map((emi) => (
                  <tr
                    key={emi.collection_id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-4 py-3 text-sm font-medium text-slate-700">
                      #{emi.installment_no}
                    </td>

                    <td className="px-4 py-3 text-sm text-slate-600">
                      {emi.due_date}
                    </td>

                    <td className="px-4 py-3 text-sm text-right text-slate-700">
                      {formatCurrency(emi.principal)}
                    </td>

                    <td className="px-4 py-3 text-sm text-right text-slate-700">
                      {formatCurrency(emi.interest)}
                    </td>

                    <td className="px-4 py-3 text-sm text-right font-semibold text-slate-800">
                      {formatCurrency(emi.emi_amount)}
                    </td>

                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-semibold ${getStatusColor(emi.emi_status)}`}
                      >
                        {emi.emi_status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && !error && totalPages > 1 && (
          <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between">
            <p className="text-xs text-slate-500">
              Showing {indexOfFirstItem + 1} to{" "}
              {Math.min(indexOfLastItem, emiList.length)} of {emiList.length}
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((prev) => prev - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1.5 text-xs border border-slate-300 rounded hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>

              <span className="text-xs font-semibold text-slate-700">
                {currentPage} / {totalPages}
              </span>

              <button
                onClick={() => setCurrentPage((prev) => prev + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 text-xs border border-slate-300 rounded hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default LoanDetails;
