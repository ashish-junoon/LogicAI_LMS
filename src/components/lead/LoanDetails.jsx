import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Icon from "../utils/Icon";
import { GetEMIRepaymentList } from "../../api/loan";
import Button from "../utils/Button";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";

import { useFormik } from "formik";
import * as Yup from "yup";
import Modal from "../utils/Modal";
import TextInput from "../fields/TextInput";
import SelectInput from "../fields/SelectInput";
import { GetAllPaymentMode } from "../../api/mastersApi";
import { showValidationError } from "../utils/common";
import { useAuthData } from "../../context/authContext";
import { ManualEmiCollection } from "../../api/emiApi";

const LoanDetails = () => {
  const location = useLocation();
  const { applicationId, loanId } = location.state?.pera || {};

  const [emiList, setEmiList] = useState([]);
  const [pendingEmiList, setPendingEmiList] = useState([]);
  const [emiDetails, setEmiDetails] = useState({});
  const [paymentModes, setpaymentModes] = useState([]);
  const [showEmiModal, setShowEmiModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { authData } = useAuthData();

  const currentEmi = pendingEmiList?.[0];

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
      const pendingEmi = res?.data?.emi_repayment_list?.filter(
        (emi) =>
          emi?.emi_status?.toUpperCase() === "PENDING" ||
          emi?.emi_status?.toUpperCase() === "PARTIAL",
      );
      setPendingEmiList(pendingEmi || []);
      setEmiDetails(res?.data?.emi_repayment_detail);
    } catch (err) {
      setError(err.message || "Something went wrong");
      setEmiList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!applicationId || !loanId) return;

    fetchEMIList();
  }, [loanId, applicationId]);

  const fetchPaymentModes = async () => {
    try {
      const response = await GetAllPaymentMode();
      if (response.status) {
        const transformedData =
          response?.data
            ?.filter((item) => item?.is_active)
            .map((item) => ({
              label: item.payment_mode,
              value: item.payment_mode,
            })) ?? [];

        setpaymentModes(transformedData);
      } else {
      }
    } catch (error) {
      showValidationError(error);
    }
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount || 0);

  const getStatusColor = (status) => {
    const styles = {
      "FULLY PAID": "bg-emerald-50 text-emerald-700 border-emerald-200",
      FORECLOSURE: "bg-blue-50 text-blue-700 border-blue-200",
      PENDING: "bg-yellow-50 text-yellow-700 border-yellow-200",
      SETTLED: "bg-purple-50 text-purple-700 border-purple-200",
      PARTIAL: "bg-orange-50 text-orange-700 border-orange-200",
      "WAIVE OFF": "bg-rose-50 text-rose-700 border-rose-200",
    };

    return styles[status];
  };

  const validationSchema = Yup.object({
    collection_status: Yup.number().required("Collection status is required"),

    paid_amount: Yup.number()
      .typeError("Enter valid paid amount")
      .min(0, "Amount cannot be negative")
      .required("Paid amount is required"),

    paid_date: Yup.date()
      .typeError("Select valid paid date")
      .required("Paid date is required"),

    settlement_amount: Yup.number()
      .typeError("Enter valid settlement amount")
      .min(0, "Amount cannot be negative")
      .required("Settlement amount is required"),

    collection_payment_mode: Yup.string()
      .trim()
      .required("Payment mode is required"),

    collection_utr_number: Yup.string()
      .trim()
      .required("UTR number is required"),
  });

  const formik = useFormik({
    initialValues: {
      collection_status: "",
      paid_amount: "",
      paid_date: "",
      settlement_amount: "",
      collection_payment_mode: "",
      collection_utr_number: "",
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        setSaving(true);

        const payload = {
          loan_id: loanId,
          application_id: applicationId,
          collection_status: Number(values.collection_status),
          paid_amount: Number(values.paid_amount),
          paid_date: values.paid_date,
          settlement_amount: Number(values.settlement_amount),
          collection_payment_mode: values.collection_payment_mode,
          collection_utr_number: values.collection_utr_number,
          created_by: authData?.user_id,
        };

        const res = await ManualEmiCollection(payload);

        if (!res?.status) {
          throw new Error(res?.message || "Unable to update EMI");
        }

        toast.success(res?.message || "EMI updated successfully");

        setShowEmiModal(false);
        formik.resetForm();

        await fetchEMIList();
      } catch (err) {
        toast.error(err?.message || "Something went wrong");
      } finally {
        setSaving(false);
      }
    },
  });

  const handleEmi = () => {
    fetchPaymentModes();
    setShowEmiModal(true);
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

  useEffect(() => {
    if (formik.values.collection_status == 12) {
      formik.setFieldValue("paid_amount", currentEmi?.emi_amount);
    }
  }, [formik.values.collection_status]);

  return (
    <>
      <div className="flex justify-end gap-2 mb-3">
        <Button
          onClick={() => handleEmi()}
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
                <Icon name="FaRupeeSign" size={13} color="#10B981" />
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
                <Icon
                  name="PiClockCounterClockwiseBold"
                  size={16}
                  color="#8B5CF6"
                />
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
              ) : emiList.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="py-8 text-center text-sm text-slate-500"
                  >
                    No EMI records found.
                  </td>
                </tr>
              ) : (
                emiList.map((emi) => (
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
      </div>

      <Modal
        isOpen={showEmiModal}
        onClose={() => {
          setShowEmiModal(false);
          formik.resetForm();
        }}
        title="Update EMI Collection"
        size="lg"
      >
        <form onSubmit={formik.handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 py-5">
            <SelectInput
              label="Collection Status"
              name="collection_status"
              placeholder={"select status"}
              value={formik.values.collection_status}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              options={[
                { label: "Partial", value: "11" },
                { label: "Fully Paid", value: "12" },
                { label: "Fourclosure", value: "13" },
                { label: "Settled", value: "14" },
                { label: "Waive Off", value: "15" },
              ]}
              error={
                formik.touched.collection_status &&
                formik.errors.collection_status
              }
              required
            />

            <TextInput
              label="Paid Amount"
              name="paid_amount"
              // type="number"
              value={formik.values.paid_amount}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.paid_amount && formik.errors.paid_amount}
              required
            />

            <TextInput
              label="Paid Date"
              name="paid_date"
              type="date"
              value={formik.values.paid_date}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.paid_date && formik.errors.paid_date}
              required
            />

            <TextInput
              label="Settlement Amount"
              name="settlement_amount"
              type="number"
              value={formik.values.settlement_amount}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.settlement_amount &&
                formik.errors.settlement_amount
              }
            />

            <SelectInput
              label="Payment Mode"
              name="collection_payment_mode"
              placeholder={"select payment mode"}
              value={formik.values.collection_payment_mode}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              options={paymentModes}
              error={
                formik.touched.collection_payment_mode &&
                formik.errors.collection_payment_mode
              }
              required
            />

            <TextInput
              label="UTR Number"
              name="collection_utr_number"
              value={formik.values.collection_utr_number}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.collection_utr_number &&
                formik.errors.collection_utr_number
              }
            />
          </div>

          <div className="flex justify-end gap-2 border-t pt-4">
            <button
              type="button"
              onClick={() => {
                setShowEmiModal(false);
                formik.resetForm();
              }}
              className="rounded-md border px-4 py-2 text-sm"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-green-700 px-5 py-2 text-sm text-white disabled:opacity-50 cursor-pointer"
            >
              {saving ? "Saving..." : "Update EMI"}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
};

export default LoanDetails;
