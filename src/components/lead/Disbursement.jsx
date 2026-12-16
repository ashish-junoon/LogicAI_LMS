import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useFormik } from "formik";
import * as Yup from "yup";
import Icon from "../utils/Icon";
import Modal from "../utils/Modal";
import { useAuthData } from "../../context/authContext";
import {
  UpdateDisbursement,
  GenerateLoanDocuments,
} from "../../api/application";
import { showValidationError } from "../utils/common";
import MaskedValue from "../utils/MaskedValue";
import { GetAllCompanyBankName, GetAllPaymentMode } from "../../api/mastersApi";
import { GetPreDisbursmentDetails } from "../../api/loan";

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

const openUrlInNewTab = (url) => {
  if (!url) {
    toast.error("Document not available. Try regenerating.");
    return;
  }
  window.open(url, "_blank", "noopener,noreferrer");
};

/* -------------------------------------------------------------------------- */
/*  Compact document row                                                      */
/* -------------------------------------------------------------------------- */

const DocumentRow = ({ label, icon, url, loading }) => {
  const disabled = loading || !url;

  return (
    <div className="flex items-center justify-between gap-2 bg-slate-50 rounded-md px-2 py-1.5">
      <div className="flex items-center gap-1.5 min-w-0">
        <Icon name={icon} size={12} color="#64748B" />
        <p className="text-[11px] font-medium text-slate-700 truncate">
          {label}
        </p>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={() => openUrlInNewTab(url)}
        className={`text-[10px] font-medium px-2 py-1 rounded border transition-colors ${disabled
          ? "border-slate-200 text-slate-400 cursor-not-allowed"
          : "border-primary text-primary hover:bg-primary hover:text-white cursor-pointer"
          }`}
      >
        {loading ? "..." : "View"}
      </button>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  Small formik field helper (keeps JSX compact)                             */
/* -------------------------------------------------------------------------- */

const FieldError = ({ touched, error }) =>
  touched && error ? (
    <p className="text-[10px] text-red-500 mt-0.5">{error}</p>
  ) : null;

/* -------------------------------------------------------------------------- */
/*  Main component                                                            */
/* -------------------------------------------------------------------------- */

const Disbursement = ({ data }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [disbursementStatus, setDisbursementStatus] = useState(null);
  const [banks, setBanks] = useState([]);
  const [paymentModes, setPaymentModes] = useState([]);
  const [masterLoading, setMasterLoading] = useState(false);

  // Generated loan documents (URLs keyed by document type).
  const [loanDocuments, setLoanDocuments] = useState([]);
  const [disbursementData2, setDisbursementData2] = useState({});
  const [isGeneratingDocs, setIsGeneratingDocs] = useState(false);
  const hasGeneratedRef = useRef(false);

  const navigate = useNavigate();

  const loanData = data?.loanDetails?.[0];
  const bankData = data?.bankDetails?.[0];

  const { authData } = useAuthData();

  const location = useLocation();
  const routeLead = location.state?.lead;
  const { customerId, applicationId } = location.state?.pera || {};

  const disbursementData = {
    // loanAmount: `₹${loanData?.loan_amount || "-"}`,
    loanAmount: `₹${disbursementData2?.getDisbursmentDetails?.sanction_amount || "-"}`, //
    disbursementAmount: `₹${disbursementData2?.getDisbursmentDetails?.disbursement_amount || "-"}`, //
    broken_period_amount: `₹${disbursementData2?.getDisbursmentDetails?.broken_period_amount || "0"}`, //
    // approvedBy: "Rajesh Khanna",
    bankName: bankData?.bank_name || "-",
    accountNumber: bankData?.account_number || "-",
    // ifscCode: bankData?.ifsc_code || "-",
    // accountHolderName: bankData?.account_holder_name || "-",
    // modeOfPayment: "Bank Transfer",
    date: new Date().toISOString().split("T")[0],

    // EMI Details
    emiAmount: `₹${loanData?.emi_amount || "-"}`,
    emiTenure: `${loanData?.tenure || "-"} Months`,
    // interestRate: `${loanData?.interest_rate || "-"}%`,
    interestRate: `₹${disbursementData2?.getDisbursmentDetails?.interest_amount || "-"}`, //
    insurance_amount: `₹${disbursementData2?.getDisbursmentDetails?.insurance_amount || "-"}`, //
    processing_fee_amount: `₹${disbursementData2?.getDisbursmentDetails?.processing_fee_amount || "-"}`, //
    loan_type: `${loanData?.loan_type || "-"}`,
    // insurance_fee: `₹${loanData?.insurance_fee ?? "-"}`,
    insurance_fee: `₹${loanData?.insurinsurance_amountance_fee ?? "-"}`,
    login_fee: `₹${loanData?.login_fee ?? "-"}`,
    repayment_frequency: `${loanData?.repayment_frequency?.toUpperCase() || "-"}`,
  };

  const SelectedVendor = data?.vendorMappings?.[0];
  const vendorId = SelectedVendor?.bc_partner_id;

  // useEffect(() => {
  //   const fetchMasters = async () => {
  //     setMasterLoading(true);
  //     try {
  //       const [banksRes, modesRes] = await Promise.all([
  //         GetAllCompanyBankName(),
  //         GetAllPaymentMode(),
  //       ]);

  //       if (banksRes?.status) {
  //         setBanks(
  //           (banksRes.data || [])
  //             .filter((b) => b.is_active)
  //           // .sort((a, b) => a.display_index - b.display_index)
  //         );
  //       } else {
  //         toast.info(banksRes?.message || "Unable to load banks.");
  //       }

  //       if (modesRes?.status) {
  //         setPaymentModes(
  //           (modesRes.data || [])
  //             .filter((p) => p.is_active)
  //             .filter((p) => p.id !== 5)
  //         );
  //       } else {
  //         toast.info(modesRes?.message || "Unable to load payment modes.");
  //       }
  //     } catch (err) {
  //       console.error("Master fetch error:", err);
  //       showValidationError(err);
  //     } finally {
  //       setMasterLoading(false);
  //     }
  //   };

  //   fetchMasters();
  // }, []);

  /* ---------- Generate loan documents (once, when ids are available) ------ */
  useEffect(() => {
    if (hasGeneratedRef.current) return;
    if (!customerId || !applicationId) return;

    hasGeneratedRef.current = true;

    const generateDocuments = async () => {
      setIsGeneratingDocs(true);
      try {
        const response = await GenerateLoanDocuments({
          application_id: applicationId,
          customer_id: customerId,
          vender_name: SelectedVendor?.vendor_name || "VIRIDIAN",
          created_by: authData?.user_id,
          document_type: "",
          document_url: "",
        });

        if (response?.status && response?.data?.document_data) {
          setLoanDocuments(response.data.document_data);
        } else {
          toast.info(response?.message || "Unable to generate loan documents.");
        }
      } catch (err) {
        console.error("Generate loan documents error:", err);
        showValidationError(err);
      } finally {
        setIsGeneratingDocs(false);
      }
    };

    generateDocuments();

  }, [customerId, applicationId, vendorId, authData?.user_id]);

  /* ---------- Get Disbursement Details ------ */
  useEffect(() => {
    if (!customerId || !applicationId) return;

    const getDisbursementDetails = async () => {
      // loading?
      try {
        const req = {
          application_id: applicationId,
          customer_id: customerId,
        }
        const response = await GetPreDisbursmentDetails(req);
        // const response = {
        //   "status": true,
        //   "message": "Disbursement details fetched successfully.",
        //   "loan_id_": "LN_100245",
        //   "getDisbursmentDetails": {
        //     "sanction_amount": 500000.00,
        //     "disbursement_amount": 475000.00,
        //     "broken_period_amount": 1250.50,
        //     "interest_amount": 8500.00,
        //     "processing_fee_amount": 10000.00,
        //     "insurance_amount": 5250.00
        //   }
        // };

        if (response?.status) {
          setDisbursementData2(response?.data)
        } else {
          toast.info(response?.message || "Unable to get disbursement details");
        }
      } catch (err) {
        console.error("Disbursement details error:", err);
        showValidationError(err);
      } finally {
        // loading?
      }
    };

    getDisbursementDetails();

  }, [customerId, applicationId]);

  /* ---------- Formik: disbursement + UTR form ---------- */

  const formik = useFormik({
    initialValues: {
      utr_number: "",
      bank_name: "",
      payment_mode: "",
      disbursement_date: "",
      disbursement_amount: disbursementData2?.getDisbursmentDetails?.disbursement_amount || 0,
      broken_period_amount: "",
      confirmed: false,
      // remarks: "",
    },
    validationSchema: Yup.object({
      utr_number: Yup.string()
        .trim()
        .required("UTR number is required")
        .min(6, "UTR number looks too short"),

      bank_name: Yup.string().required("Please select bank"),

      payment_mode: Yup.string().required("Please select payment mode"),

      disbursement_amount: Yup.number()
        .typeError("Please enter a valid disbursement amount")
        .required("Disbursement amount is required")
        .positive("Amount must be greater than 0")
        .max(loanData?.loan_amount, "Disbursment amount must be less than loan amount"),

      disbursement_date: Yup.date()
        .typeError("Please select a valid disbursement date")
        .required("Disbursement date is required")
        .max(new Date(), "Cannot be a future date"),

      // remarks: Yup.string().max(500, "Remarks cannot exceed 500 characters"),

      confirmed: Yup.boolean().oneOf(
        [true],
        "Please confirm before proceeding",
      ),
    }),
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        setIsProcessing(true);

        const req = {
          customer_id: customerId,
          application_id: applicationId,
          payment_mode: values.payment_mode,
          reference_no: values.utr_number,
          disbursement_amount: Number(values.disbursement_amount),
          disbursement_date: values.disbursement_date,
          broken_period_amount: 0, // to be bound
          bank_name: values.bank_name,

          loan_id: "", // to be bound
          updated_by: authData?.user_id,
          vendor_id: String(SelectedVendor?.bc_partner_id),
          company_id: import.meta.env.VITE_COMPANY_ID,
          product_name: import.meta.env.VITE_PRODUCT_NAME,
        };

        const response = await UpdateDisbursement(req);
        if (!response.status) {
          toast.info(response.message || "Unable to update disbursement!");
          return;
        }

        setDisbursementStatus({
          success: true,
          message: "Disbursement completed successfully!",
          reference: `UTR: ${values.utr_number} | DISB-${Date.now()
            .toString()
            .slice(-6)}`,
        });
        setIsProcessing(false);
        setIsModalOpen(false);
        resetForm();
        navigate("/lead-management/leads-disbursement");
      } catch (err) {
        console.error("Disbursement error:", err);
        showValidationError(err);
        setIsProcessing(false);
      } finally {
        setSubmitting(false);
        setIsProcessing(false);
      }
    },
  });
  

  const handleDisburse = () => 
  {
    const fetchMasters = async () => {
      setMasterLoading(true);
      try {
        const [banksRes, modesRes] = await Promise.all([
          GetAllCompanyBankName(),
          GetAllPaymentMode(),
        ]);

        if (banksRes?.status) {
          setBanks(
            (banksRes.data || [])
              .filter((b) => b.is_active)
            // .sort((a, b) => a.display_index - b.display_index)
          );
        } else {
          toast.info(banksRes?.message || "Unable to load banks.");
        }

        if (modesRes?.status) {
          setPaymentModes(
            (modesRes.data || [])
              .filter((p) => p.is_active)
              .filter((p) => p.id !== 5)
          );
        } else {
          toast.info(modesRes?.message || "Unable to load payment modes.");
        }
      } catch (err) {
        console.error("Master fetch error:", err);
        showValidationError(err);
      } finally {
        setMasterLoading(false);
      }
    };

    fetchMasters();
    setIsModalOpen(true);
  }
    

  const handleCloseModal = () => {
    if (!isProcessing) {
      setIsModalOpen(false);
      formik.resetForm();
    }
  };

  /* ---------- Render ---------- */

  return (
    <>
      {/* Compact Disbursement Card */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200">
        {/* Compact Header */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 bg-linear-to-r from-slate-50 to-white">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-primary/10 rounded-md">
              <Icon name="RiMoneyDollarCircleLine" size={16} color="#5050b8" />
            </div>
            <div>
              <h2 className="text-xs font-semibold text-slate-800">
                Update Disbursement
              </h2>
              <p className="text-[10px] text-slate-500">
                Process loan disbursement
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          {disbursementStatus ? (
            <div
              className={`rounded-md px-3 py-2 flex items-center gap-2 ${disbursementStatus.success
                ? "bg-emerald-50 border border-primary/10"
                : "bg-red-50 border border-red-200"
                }`}
            >
              <Icon
                name={
                  disbursementStatus.success
                    ? "RiCheckboxCircleLine"
                    : "RiErrorWarningLine"
                }
                size={18}
                color={disbursementStatus.success ? "#059669" : "#DC2626"}
              />
              <div className="flex-1">
                <p
                  className={`text-xs font-semibold ${disbursementStatus.success
                    ? "text-emerald-700"
                    : "text-red-700"
                    }`}
                >
                  {disbursementStatus.message}
                </p>
                {disbursementStatus.reference && (
                  <p className="text-[10px] text-slate-500">
                    Ref: {disbursementStatus.reference}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div>
              {/* Compact Summary Grid - 4 columns */}
              <div className="grid grid-cols-4 gap-1.5 mb-3">
                <div className="bg-linear-to-br from-primary/5 to-primary/10 rounded-md px-2 py-1.5 text-center">
                  <p className="text-[8px] text-slate-500 font-medium uppercase tracking-wider">
                    Loan Amount
                  </p>
                  <p className="text-xs font-bold text-slate-800">
                    {disbursementData?.loanAmount}
                  </p>
                </div>
                <div className="bg-linear-to-br from-primary/5 to-primary/10 rounded-md px-2 py-1.5 text-center">
                  <p className="text-[8px] text-slate-500 font-medium uppercase tracking-wider">
                    Bank
                  </p>
                  <p className="text-xs font-semibold text-slate-800 truncate">
                    {disbursementData.bankName}
                  </p>
                </div>
                <div className="bg-linear-to-br from-primary/5 to-primary/10 rounded-md px-2 py-1.5 text-center">
                  <p className="text-[8px] text-slate-500 font-medium uppercase tracking-wider">
                    Account
                  </p>
                  {/* <p className="text-xs font-semibold text-slate-800">
                    {disbursementData.accountNumber}
                  </p> */}
                  <MaskedValue value={disbursementData?.accountNumber} showEye />
                </div>
                {/* <div className="bg-linear-to-br from-primary/5 to-primary/10 rounded-md px-2 py-1.5 text-center">
                  <p className="text-[8px] text-slate-500 font-medium uppercase tracking-wider">
                    IFSC
                  </p>
                  <p className="text-xs font-semibold text-slate-800">
                    {disbursementData.ifscCode}
                  </p>
                </div> */}
              </div>

              {/* EMI Details Section */}
              <div className="mb-3">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Icon name="RiBankCardLine" size={12} color="#64748B" />
                  <span className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
                    EMI Details
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  <div className="bg-linear-to-br from-primary/5 to-primary/10 rounded-md px-2 py-1.5 text-center border border-primary/10">
                    <p className="text-[8px] text-slate-500 font-medium uppercase tracking-wider">
                      EMI Amount
                    </p>
                    <p className="text-xs font-bold text-primary">
                      {disbursementData.emiAmount}
                    </p>
                  </div>
                  <div className="bg-linear-to-br from-primary/5 to-primary/10 rounded-md px-2 py-1.5 text-center">
                    <p className="text-[8px] text-slate-500 font-medium uppercase tracking-wider">
                      Tenure
                    </p>
                    <p className="text-xs font-semibold text-slate-800">
                      {disbursementData.emiTenure}
                    </p>
                  </div>
                  {/* <div className="bg-linear-to-br from-primary/5 to-primary/10 rounded-md px-2 py-1.5 text-center">
                    <p className="text-[8px] text-slate-500 font-medium uppercase tracking-wider">
                      Interest
                    </p>
                    <p className="text-xs font-semibold text-slate-800">
                      {disbursementData.interestRate}
                    </p>
                  </div> */}
                  <div className="bg-linear-to-br from-primary/5 to-primary/10 rounded-md px-2 py-1.5 text-center">
                    <p className="text-[8px] text-slate-500 font-medium uppercase tracking-wider">
                      Insurance Amount
                    </p>
                    <p className="text-xs font-semibold text-slate-800">
                      {disbursementData.insurance_amount}
                    </p>
                  </div>
                  <div className="bg-linear-to-br from-primary/5 to-primary/10 rounded-md px-2 py-1.5 text-center">
                    <p className="text-[8px] text-slate-500 font-medium uppercase tracking-wider">
                      Loan Type
                    </p>
                    <p className="text-xs font-semibold text-slate-800">
                      {disbursementData.loan_type}
                    </p>
                  </div>
                  <div className="bg-linear-to-br from-primary/5 to-primary/10 rounded-md px-2 py-1.5 text-center">
                    <p className="text-[8px] text-slate-500 font-medium uppercase tracking-wider">
                      Frequency
                    </p>
                    <p className="text-xs font-semibold text-slate-800">
                      {disbursementData.repayment_frequency}
                    </p>
                  </div>
                  <div className="bg-linear-to-br from-primary/5 to-primary/10 rounded-md px-2 py-1.5 text-center">
                    <p className="text-[8px] text-slate-500 font-medium uppercase tracking-wider">
                      Processing Fee
                    </p>
                    <p className="text-xs font-semibold text-slate-800">
                      {disbursementData.processing_fee_amount}
                    </p>
                  </div>
                  <div className="bg-linear-to-br from-primary/5 to-primary/10 rounded-md px-2 py-1.5 text-center">
                    <p className="text-[8px] text-slate-500 font-medium uppercase tracking-wider">
                      Broken Period Amount
                    </p>
                    <p className="text-xs font-semibold text-slate-800">
                      {disbursementData.broken_period_amount}
                    </p>
                  </div>
                </div>
              </div>

              {/* Generated Loan Documents (view only) */}
              <div className="mb-3 pt-2.5 border-t border-slate-200">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <Icon name="RiFileTextLine" size={12} color="#64748B" />
                    <span className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
                      Loan Documents
                    </span>
                  </div>
                  {isGeneratingDocs && (
                    <span className="flex items-center gap-1 text-[9px] text-slate-500">
                      <span className="animate-spin">
                        <Icon name="RiRefreshLine" size={10} color="#64748B" />
                      </span>
                      Generating...
                    </span>
                  )}
                </div>

                {loanDocuments?.length > 0 ? (
                  <div className="grid grid-cols-2 gap-1.5">
                    {loanDocuments?.map((document, idx) => (
                      <DocumentRow
                        key={idx}
                        label={document?.document_name}
                        icon="RiFileList3Line"
                        url={document?.document_url}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-6 text-center">
                    <p className="text-sm font-medium text-gray-600">No documents found</p>
                    <p className="text-xs text-gray-400 mt-1">
                      Loan documents will appear here once generated.
                    </p>
                  </div>
                )}
              </div>

              {/* Compact Button */}
              <div className="flex justify-end">
                <button
                  onClick={handleDisburse}
                  className="w-fit bg-primary text-white px-4 py-3 rounded-md font-semibold hover:bg-primary/80 transition-all flex items-center justify-center gap-1.5 text-xs shadow-xl cursor-pointer"
                >
                  <Icon name="RiSendPlane2Line" size={14} color="#FFFFFF" />
                  <span>Mark as Disbursed</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal — Formik-managed with UTR fields */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title="Update Disbursement"
        size="sm"
      >
        <form onSubmit={formik.handleSubmit} noValidate className="space-y-3">
          {/* ── UTR Details ─────────────────────────────────────────── */}
          <div className="pt-2 border-t border-slate-200 space-y-2">
            <div className="flex items-center gap-1.5">
              <Icon name="RiFileList3Line" size={12} color="#64748B" />
              <span className="text-[10px] font-semibold text-slate-600">
                UTR / Disbursement Details
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">

              {/* Bank Name */}
              <div>
                <label className="block text-[10px] font-medium text-slate-600 mb-1">
                  Bank Name <span className="text-red-500">*</span>
                </label>

                <select
                  name="bank_name"
                  value={formik.values.bank_name}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  disabled={masterLoading}
                  className={`w-full rounded-md border bg-white px-3 py-1.5 text-xs text-slate-700 focus:outline-none focus:ring-2 ${formik.touched.bank_name && formik.errors.bank_name
                    ? "border-red-400 focus:border-red-500"
                    : "border-slate-200 focus:border-primary"
                    } disabled:opacity-60 disabled:cursor-not-allowed`}
                >
                  <option value="">
                    {masterLoading ? "Loading banks…" : "Select Bank"}
                  </option>
                  {banks.map((b) => (
                    <option key={b.id} value={b.bank_name}>
                      {b.bank_name}
                    </option>
                  ))}
                </select>

                <FieldError
                  touched={formik.touched.bank_name}
                  error={formik.errors.bank_name}
                />
              </div>


              {/* Disbursement Date */}
              <div>
                <label
                  htmlFor="disbursement_date"
                  className="block text-[10px] font-medium text-slate-600 mb-1"
                >
                  Disbursement Date <span className="text-red-500">*</span>
                </label>
                <input
                  id="disbursement_date"
                  name="disbursement_date"
                  type="date"
                  value={formik.values.disbursement_date}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  max={new Date().toISOString().split("T")[0]}
                  className={`w-full rounded-md border bg-white px-3 py-1.5 text-xs text-slate-700 focus:outline-none focus:ring-2 transition-all ${formik.touched.disbursement_date &&
                    formik.errors.disbursement_date
                    ? "border-red-400 focus:border-red-500 focus:ring-red-500/20"
                    : "border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20"
                    }`}
                />
                <FieldError
                  touched={formik.touched.disbursement_date}
                  error={formik.errors.disbursement_date}
                />
              </div>

              <div>
                <label className="block text-[10px] font-medium text-slate-600 mb-1">
                  Disbursement Amount
                </label>
                <input
                  type="number"
                  name="disbursement_amount"
                  value={formik.values.disbursement_amount}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="Enter disbursement amount"
                  className={`w-full rounded-md border bg-white px-3 py-1.5 text-xs text-slate-700 focus:outline-none focus:ring-2 transition-all ${formik.touched.disbursement_amount &&
                    formik.errors.disbursement_amount
                    ? "border-red-400 focus:border-red-500 focus:ring-red-500/20"
                    : "border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20"
                    }`}
                />
                <FieldError
                  touched={formik.touched.disbursement_amount}
                  error={formik.errors.disbursement_amount}
                />
              </div>

              {/* <div>
                <label className="block text-[10px] font-medium text-slate-600 mb-1">
                  Broken Period Amount
                </label>
                <input
                  type="number"
                  name="broken_period_amount"
                  value={formik.values.broken_period_amount}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="Enter disbursement amount"
                  className={`w-full rounded-md border bg-white px-3 py-1.5 text-xs text-slate-700 focus:outline-none focus:ring-2 transition-all ${formik.touched.broken_period_amount &&
                    formik.errors.broken_period_amount
                    ? "border-red-400 focus:border-red-500 focus:ring-red-500/20"
                    : "border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20"
                    }`}
                />
                <FieldError
                  touched={formik.touched.broken_period_amount}
                  error={formik.errors.broken_period_amount}
                />
              </div> */}

              {/* Payment Mode */}
              <div>
                <label className="block text-[10px] font-medium text-slate-600 mb-1">
                  Payment Mode <span className="text-red-500">*</span>
                </label>

                <select
                  name="payment_mode"
                  value={formik.values.payment_mode}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  disabled={masterLoading}
                  className={`w-full rounded-md border bg-white px-3 py-1.5 text-xs text-slate-700 focus:outline-none focus:ring-2 ${formik.touched.payment_mode && formik.errors.payment_mode
                    ? "border-red-400 focus:border-red-500"
                    : "border-slate-200 focus:border-primary"
                    } disabled:opacity-60 disabled:cursor-not-allowed`}
                >
                  <option value="">
                    {masterLoading ? "Loading payment modes…" : "Select Payment Mode"}
                  </option>
                  {paymentModes.map((p) => (
                    <option key={p.id} value={p.payment_mode}>
                      {p.payment_mode}
                    </option>
                  ))}
                </select>

                <FieldError
                  touched={formik.touched.payment_mode}
                  error={formik.errors.payment_mode}
                />
              </div>

              {/* UTR Number */}
              <div>
                <label
                  htmlFor="utr_number"
                  className="block text-[10px] font-medium text-slate-600 mb-1"
                >
                  UTR Number <span className="text-red-500">*</span>
                </label>
                <input
                  id="utr_number"
                  name="utr_number"
                  type="text"
                  autoComplete="off"
                  value={formik.values.utr_number}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="e.g. HDFC1234567890123"
                  className={`w-full rounded-md border bg-white px-3 py-1.5 text-xs text-slate-700 focus:outline-none focus:ring-2 transition-all ${formik.touched.utr_number && formik.errors.utr_number
                    ? "border-red-400 focus:border-red-500 focus:ring-red-500/20"
                    : "border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20"
                    }`}
                />
                <FieldError
                  touched={formik.touched.utr_number}
                  error={formik.errors.utr_number}
                />
              </div>

            </div>
          </div>

          {/* Remarks */}
          {/* <div>
            <label
              htmlFor="remarks"
              className="block text-[10px] font-medium text-slate-600 mb-1"
            >
              Remarks
            </label>
            <textarea
              id="remarks"
              name="remarks"
              value={formik.values.remarks}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              rows="2"
              placeholder="Add remarks..."
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all resize-none"
            />
            <FieldError
              touched={formik.touched.remarks}
              error={formik.errors.remarks}
            />
          </div> */}

          {/* Confirmation */}
          {formik.values.disbursement_amount > 0 && (
            <div>
              <div className="flex items-start gap-1.5">
                <input
                  type="checkbox"
                  id="confirmDisbursement"
                  name="confirmed"
                  checked={formik.values.confirmed}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className="mt-0.5 w-3.5 h-3.5 text-primary border-slate-300 rounded focus:ring-emerald-500"
                />
                <label
                  htmlFor="confirmDisbursement"
                  className="text-[12px] text-slate-600 leading-relaxed"
                >
                  I confirm all details are verified and authorize disbursement
                  of
                  <span className="font-semibold text-primary">
                    {" "}
                    ₹{formik.values.disbursement_amount}
                  </span>
                </label>
              </div>
              <FieldError
                touched={formik.touched.confirmed}
                error={formik.errors.confirmed}
              />
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={handleCloseModal}
              disabled={isProcessing}
              className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-800 bg-slate-200 hover:bg-slate-100 rounded-md transition-all disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isProcessing || formik.isSubmitting}
              className="bg-primary text-white px-4 py-2 rounded-md font-semibold hover:bg-primary/80 cursor-pointer transition-all flex items-center gap-1.5 text-xs shadow-sm hover:shadow disabled:opacity-50"
            >
              {isProcessing || formik.isSubmitting ? (
                <>
                  <span className="animate-spin">
                    <Icon name="RiRefreshLine" size={14} color="#FFFFFF" />
                  </span>
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Icon name="RiCheckLine" size={14} color="#FFFFFF" />
                  <span>Confirm</span>
                </>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
};

export default Disbursement;