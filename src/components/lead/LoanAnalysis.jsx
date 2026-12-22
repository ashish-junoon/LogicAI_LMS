import { useEffect, useMemo, useState } from "react";
import {
  RiFileListLine,
  RiProductHuntLine,
  RiEditLine,
  RiSaveLine,
} from "react-icons/ri";
import { toast } from "react-toastify";

import { useAuthData } from "../../context/authContext";
import DataTable from "react-data-table-component";
import { formatDateStr, formatINR, formatNumber } from "../utils/common";
import { GetRepaymentSchedule, SaveLoanInfo } from "../../api/application";
import { GetAllLoanProducts, GetAllLoanPurposes, GetAllLoanSubPurposes, GetAllLoanTypes } from "../../api/mastersApi";

const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

// Resolve a raw ID to its label from a master list.
const makeResolver =
  (list, idKey, labelKey, fallback = "N/A") =>
    (value) => {
      if (value === null || value === undefined || value === "") return fallback;
      const found = list.find((x) => String(x[idKey]) === String(value));
      return found ? found[labelKey] : fallback;
    };

// Products can be referenced by either product_id (string) or id (number).
const makeProductResolver = (products) => (value) => {
  if (value === null || value === undefined || value === "") return "N/A";
  const found = products.find(
    (p) =>
      String(p.product_id) === String(value) || String(p.id) === String(value),
  );
  return found ? found.product_id : "N/A";
};

// "₹1,00,000 | 12% | 24 Months"
const formatProductLabel = ({
  principle_amount,
  interest_rate,
  tenure_months,
  bc_partner_name,
} = {}) =>
  `₹${Number(principle_amount || 0).toLocaleString("en-IN")} | ${interest_rate ?? "-"
  }% | ${tenure_months ?? "-"} M | ${bc_partner_name.slice(0,4)}`;


/* ---------- Small primitives ---------- */
const StatBox = ({ label, value, accent }) => (
  <div className="bg-ink-50 rounded-lg px-3 py-2">
    <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">
      {label}
    </p>
    <p
      className={`text-xs font-semibold mt-0.5 truncate ${accent || "text-ink-800"
        }`}
    >
      {value}
    </p>
  </div>
);

const EditBox = ({ label, value, error, ...props }) => (
  <div className="bg-ink-50 rounded-lg px-3 py-2">
    <label className="block text-[10px] font-semibold uppercase tracking-wider text-ink-400 mb-1">
      {label}
    </label>
    <input
      type="text"
      value={value ?? ""}
      {...props}
      className="w-full rounded-md border border-ink-200 bg-white px-2 py-1 text-xs font-semibold text-ink-800 focus:outline-none focus:border-primary-500 focus:ring-0 disabled:cursor-not-allowed disabled:bg-ink-100 disabled:text-ink-500"
    />
    {error && <p className="text-red-500 text-xs">{error}</p>}
  </div>

);

const SelectBox = ({ label, value, onChange, options, disabled }) => (
  <div className="bg-ink-50 rounded-lg px-3 py-2">
    <label className="block text-[10px] font-semibold uppercase tracking-wider text-ink-400 mb-1">
      {label}
    </label>
    <select
      value={value ?? ""}
      onChange={onChange}
      disabled={disabled}
      className="w-full rounded-md border border-ink-200 bg-white px-2 py-1 text-xs font-semibold text-ink-800 focus:outline-none focus:border-primary-500 focus:ring-0 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <option value="">Select</option>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  </div>
);


const LoanAnalysis = ({ data, maxLoanAmount, onSave }) => {
  /* Cap for the product dropdown: only products whose principle_amount is
     <= this value will be shown. Falls back to the requested loan amount. */
  const loanAmountCap =
    maxLoanAmount !== undefined && maxLoanAmount !== null
      ? Number(maxLoanAmount)
      : Number(data?.loanDetails?.[0]?.loan_amount ?? 0);

  /* ---------- Loan Product Details ---------- */
  const [loanProduct, setLoanProduct] = useState({
    productType: data?.loanDetails?.[0]?.loan_type_id,
    productName: data?.loanDetails?.[0]?.product_code ?? "N/A",
    loanAmount: data?.loanDetails?.[0]?.loan_amount,
    interestRate: data?.loanDetails?.[0]?.interest_rate,
    tenure: data?.loanDetails?.[0]?.tenure,
    repaymentFrequency: data?.loanDetails?.[0]?.repayment_frequency,
    emiAmount: data?.loanDetails?.[0]?.emi_amount,
    loginFee: data?.loanDetails?.[0]?.login_fee,
    // gstLoginFee: data?.loanDetails?.[0]?.gst_login_fee,
    gstLoginFee: round2(
      (Number(data?.loanDetails?.[0]?.processing_fee) || 0) * 0.18,
    ),
    insuranceFee: data?.loanDetails?.[0]?.insurance_fee,
    processingFee: data?.loanDetails?.[0]?.processing_fee,
    purpose: data?.loanDetails?.[0]?.loan_purpose_id,
    subPurpose: data?.loanDetails?.[0]?.loan_sub_purpose_id,
  });

  /* ---------- Master lists ---------- */
  const [loanTypes, setLoanTypes] = useState([]);
  const [loanPurposes, setLoanPurposes] = useState([]);
  const [loanSubPurposes, setLoanSubPurposes] = useState([]);
  const [loanProducts, setLoanProducts] = useState([]);
  const [repaymentSchedule, setRepaymentSchedule] = useState(null);
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [scheduleError, setScheduleError] = useState("");
  const [amountError, setAmountError] = useState("");

  const { authData } = useAuthData();

  useEffect(() => {
    let cancelled = false;

    const fetchAll = async () => {
      try {
        const [typesRes, purposesRes, subPurposesRes, productsRes] =
          await Promise.all([
            GetAllLoanTypes(),
            GetAllLoanPurposes(),
            GetAllLoanSubPurposes(),
            GetAllLoanProducts(),
          ]);
        if (cancelled) return;

        if (typesRes?.status && Array.isArray(typesRes.data)) {
          setLoanTypes(typesRes.data.filter((x) => x?.is_active === true));
        }
        if (purposesRes?.status && Array.isArray(purposesRes.data)) {
          setLoanPurposes(purposesRes.data.filter((x) => x?.is_active === true));
        }
        if (subPurposesRes?.status && Array.isArray(subPurposesRes.data)) {
          setLoanSubPurposes(
            subPurposesRes.data.filter((x) => x?.is_active === true),
          );
        }
        if (productsRes?.status && Array.isArray(productsRes.data)) {
          setLoanProducts(
            productsRes.data.filter((x) => x?.is_active === true),
          );
        }
      } catch (error) {
        console.error("Error fetching master data:", error);
      }
    };

    fetchAll();
    return () => {
      cancelled = true;
    };
  }, []);

  /* ---------- Edit state ---------- */
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ ...loanProduct });
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  // Load EMI schedule for the initially selected product (once products are available)
  useEffect(() => {
    if (!loanProducts.length) return;
    const product = findProduct(loanProduct.productName);
    if (!product) return;

    fetchRepaymentSchedule(
      product.product_id ?? product.id,
      Number(loanProduct.loanAmount) || Number(product.principle_amount) || 0,
      "display",
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loanProducts.length]);

  const findProduct = (value) =>
    loanProducts.find(
      (p) =>
        String(p.product_id) === String(value) || String(p.id) === String(value),
    );

  const handleEditClick = () => {
    // Normalize productName to product_id so the select can match it.
    const next = { ...loanProduct };
    const found = findProduct(loanProduct.productName);
    if (found) next.productName = found.product_id ?? found.id;
    setSaveError(null);
    setEditForm(next);
    setIsEditing(true);
  };

  const handleEditSave = async () => {
    setSaveError(null);

    const loanRecord = data?.loanDetails?.[0] ?? {};
    const found = findProduct(editForm.productName);

    const payload = {
      id: loanRecord.id ?? 0,
      customer_id: String(
        loanRecord.customer_id ??
        data?.workflowNodes?.[0]?.customer_id ??
        data?.personalKyc?.[0]?.customer_id ??
        "",
      ),
      application_id: String(
        loanRecord.application_id ??
        data?.workflowNodes?.[0]?.application_id ??
        "",
      ),
      loan_type: Number(editForm.productType ?? 0),
      product_code: String(editForm.productName ?? ""),
      loan_amount: Number(editForm.loanAmount ?? 0),
      interest_rate: Number(editForm.interestRate ?? 0),
      tenure: String(editForm.tenure ?? "0"),
      processing_fee: Number(editForm.processingFee ?? 0),
      purpose_of_loan: Number(editForm.purpose ?? 0),
      sub_purpose_loan: Number(editForm.subPurpose ?? 0),
      login_fee: Number(editForm.loginFee ?? 0),
      gst_login_fee: Number(editForm.gstLoginFee ?? 0),
      repayment_frequency: String(editForm.repaymentFrequency ?? ""),
      emi_amount: Number(editForm.emiAmount ?? 0),
      insurance_fee: Number(editForm.insuranceFee ?? 0),
      created_by: authData?.user_id,
      company_id: import.meta.env.VITE_COMPANY_ID,
      product_name: found?.product_name ?? import.meta.env.VITE_PRODUCT_NAME,
      is_loaninfo_verified: true,
    };

    setIsSaving(true);
    try {
      const response = await SaveLoanInfo(payload);
      if (response?.status) {
        setLoanProduct({ ...editForm });
        setIsEditing(false);
        toast.success(response.message || "Loan details saved successfully!");
        //call customer details
        onSave?.();
      } else {
        setSaveError(response?.message || "Unable to save loan details.");
      }
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.title ||
        error?.message ||
        "Something went wrong!";
      setSaveError(message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditCancel = () => {
    setSaveError(null);
    setEditForm({ ...loanProduct });
    setIsEditing(false);
  };

  /* ---------- Field-specific change handlers ---------- */
  const handlePurposeChange = (e) => {
    const newPurpose = e.target.value;
    setEditForm((prev) => {
      const stillValid = loanSubPurposes.some(
        (s) =>
          String(s.loan_purpose_id) === String(newPurpose) &&
          String(s.id) === String(prev.subPurpose),
      );
      return {
        ...prev,
        purpose: newPurpose,
        subPurpose: stillValid ? prev.subPurpose : "",
      };
    });
  };

  const handleProductTypeChange = (e) => {
    const newType = e.target.value;
    setEditForm((prev) => {
      const selected = findProduct(prev.productName);
      const stillValid =
        selected && String(selected.loan_type) === String(newType);
      return {
        ...prev,
        productType: newType,
        productName: stillValid ? prev.productName : "",
      };
    });
  };

  const handleProductChange = (e) => {
    const newProductId = e.target.value;
    const product = findProduct(newProductId);

    if (!product) {
      setEditForm((prev) => ({ ...prev, productName: newProductId }));
      return;
    }

    // lpf is a % → convert to ₹ on the sanctioned principal
    const principal = Number(product.principle_amount) || 0;
    const lpfPercent = Number(product.lpf) || 0;
    const processingFee = round2((principal * lpfPercent) / 100);
    const gstLoginFee = round2(processingFee * 0.18);

    setEditForm((prev) => ({
      ...prev,
      productName: product.product_id ?? product.id,
      loanAmount: product.principle_amount,
      interestRate: product.interest_rate,
      tenure: product.tenure_months,
      processingFee,
      gstLoginFee,
      insuranceFee: product.insurance_fee,
    }));
    // override
    fetchRepaymentSchedule(product.product_id ?? product.id, principal, "edit");
  };

  const handleLoanAmountBlur = (e) => {
    const product = findProduct(editForm.productName);
    if (!product) return;

    fetchRepaymentSchedule(
      product.product_id ?? product.id,
      Number(e.target.value) || 0,
      "edit",
    );
  };

  const fetchRepaymentSchedule = async (productId, loanAmount, target = "display") => {
    if (!productId) return;
    setScheduleLoading(true);
    setScheduleError("");

    if(loanAmount < amountProduct?.min_amount || loanAmount > amountProduct?.max_amount) {
      setAmountError(`amount must be between ${formatNumber(amountProduct?.min_amount)} and ${formatNumber(amountProduct?.max_amount)}`)
    } else {
      setAmountError("")
    }

    try {
      const response = await GetRepaymentSchedule({
        product_id: productId,
        loan_amount: loanAmount,
      });

      if (response?.status && response?.data) {
        setRepaymentSchedule(response.data);

        // Bind lpf, insurance, gst, emi from API response
        const updates = {
          processingFee: response.data.processing_fee_amount,
          gstLoginFee: response.data.gst_amount,
          insuranceFee: response.data.insurance_amount,
          emiAmount: response.data.monthly_emi,
        };

        if (target === "edit") {
          setEditForm((prev) => ({ ...prev, ...updates }));
        } else {
          setLoanProduct((prev) => ({ ...prev, ...updates }));
        }
      } else {
        setRepaymentSchedule(null);
        setScheduleError(response?.message || "Unable to load repayment schedule.");
      }
    } catch (error) {
      setRepaymentSchedule(null);
      setScheduleError(error?.message || "Failed to load repayment schedule.");
    } finally {
      setScheduleLoading(false);
    }
  };


  /* ---------- Derived options ---------- */
  const filteredProducts = useMemo(() => {
    let list = loanProducts;

    if (editForm.productType) {
      list = list.filter(
        (p) => String(p.loan_type) === String(editForm.productType),
      );
    }

    // Only show products whose principle_amount is <= the loan amount cap.
    if (loanAmountCap > 0) {
      list = list.filter(
        (p) => Number(p.principle_amount ?? 0) <= loanAmountCap,
      );
    }

    // Keep the currently selected product visible even if it falls outside
    // the cap (e.g. legacy/sanctioned data), otherwise the select would
    // lose its value.
    if (editForm.productName) {
      const selected = findProduct(editForm.productName);
      if (selected) {
        const key = String(selected.product_id ?? selected.id);
        const alreadyIncluded = list.some(
          (p) => String(p.product_id ?? p.id) === key,
        );
        if (!alreadyIncluded) list = [selected, ...list];
      }
    }

    return list;
  }, [
    editForm.productType,
    editForm.productName,
    loanProducts,
    loanAmountCap,
  ]);

  const filteredSubPurposes = useMemo(() => {
    if (!editForm.purpose) return [];
    return loanSubPurposes.filter(
      (s) => String(s.loan_purpose_id) === String(editForm.purpose),
    );
  }, [editForm.purpose, loanSubPurposes]);

  const amountProduct = findProduct(editForm.productName);
  const loanAmountLabel = amountProduct
    ? `Amount ₹(${formatNumber(amountProduct.min_amount)}-${formatNumber(amountProduct.max_amount)})`
    : "Amount (₹)";

  /* Fields list keeps StatBox / EditBox / SelectBox pairs in sync.
     Only productType, productName, purpose, subPurpose are editable. */
  const productFields = [
    {
      key: "productType",
      label: "Type",
      type: "select",
      options: loanTypes.map((t) => ({ value: t.id, label: t.loan_type })),
      resolve: makeResolver(loanTypes, "id", "loan_type"),
    },
    {
      key: "productName",
      label: "Product",
      type: "select",
      options: filteredProducts.map((p) => ({
        value: p.product_id,
        label: formatProductLabel(p),
      })),
      resolve: makeProductResolver(loanProducts),
      disabled: !editForm.productType,
    },
    {
      key: "loanAmount",
      label: "Amount (₹)",
      accent: "text-primary-700 font-bold",
      // disabled: true,
    },
    { key: "interestRate", label: "Interest (%)", disabled: true },
    { key: "tenure", label: "Tenure (months)", disabled: true },
    { key: "repaymentFrequency", label: "Repayment Frequency", disabled: true },
    { key: "emiAmount", label: "EMI Amount", disabled: true },
    { key: "processingFee", label: "Processing Fee (₹)", disabled: true },
    // { key: "loginFee", label: "Login Fee (₹)", disabled: true },
    { key: "gstLoginFee", label: "GST (18%)", disabled: true },
    { key: "insuranceFee", label: "Insurance Fee (₹)", disabled: true },
    {
      key: "purpose",
      label: "Purpose",
      type: "select",
      options: loanPurposes.map((p) => ({
        value: p.id,
        label: p.loan_purpose,
      })),
      resolve: makeResolver(loanPurposes, "id", "loan_purpose"),
    },
    {
      key: "subPurpose",
      label: "Sub-Purpose",
      type: "select",
      options: filteredSubPurposes.map((s) => ({
        value: s.id,
        label: s.loan_sub_purpose,
      })),
      resolve: makeResolver(loanSubPurposes, "id", "loan_sub_purpose"),
      disabled: !editForm.purpose,
    },
  ];

  const fieldOnChange = (key) => {
    if (key === "purpose") return handlePurposeChange;
    if (key === "productType") return handleProductTypeChange;
    if (key === "productName") return handleProductChange;
    return (e) => setEditForm({ ...editForm, [key]: e.target.value });
  };

  const columns = useMemo(
    () => [
      { name: "Installment", selector: (row) => row.installment_no, sortable: true, width: "120px" },
      { name: "Due Date", selector: (row) => row.due_date, format: (row) => formatDateStr(row?.due_date), sortable: true },
      { name: "Opening Balance", selector: (row) => row.opening_balance, format: (row) => formatINR(row.opening_balance), right: true },
      { name: "Principal", selector: (row) => row.principal, format: (row) => formatINR(row.principal), right: true },
      { name: "Interest", selector: (row) => row.interest, format: (row) => formatINR(row.interest), right: true },
      { name: "EMI", selector: (row) => row.emi_amount, format: (row) => formatINR(row.emi_amount), right: true },
      { name: "Closing Balance", selector: (row) => row.closing_balance, format: (row) => formatINR(row.closing_balance), right: true },
    ],
    [],
  );

  return (
    <>
      <div className="bg-white rounded-xl border border-ink-100 shadow-card">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-ink-100">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="h-9 w-9 rounded-lg bg-primary-50 text-primary-700 flex items-center justify-center shrink-0">
              <RiFileListLine size={18} />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-display font-bold text-ink-900">
                Loan Details
              </h2>
              <p className="text-xs text-ink-400 mt-0.5">
                {isEditing
                  ? "Edit the sanctioned loan details below"
                  : "Verify or edit the sanctioned loan details"}
              </p>
            </div>
          </div>

          {permission && <div className="flex items-center gap-2 shrink-0">
            {isEditing ? (
              <>
                <button
                  type="button"
                  onClick={handleEditCancel}
                  disabled={isSaving}
                  className="text-xs font-semibold text-ink-500 border border-ink-200 px-3 py-1.5 rounded-lg hover:bg-ink-50 transition-colors disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleEditSave}
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 bg-primary-700 hover:bg-primary-800 text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg transition-colors disabled:opacity-60"
                >
                  <RiSaveLine size={13} />
                  {isSaving ? "Saving…" : "Save"}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleEditClick}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-700 hover:text-primary-800 transition-colors"
              >
                <RiEditLine size={14} />
                Edit
              </button>
            )}
          </div>}
        </div>

        {/* Body */}
        <div className="p-5">
          <div className="space-y-5">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-primary-700">
                  <RiProductHuntLine size={16} />
                </span>
                <span className="text-xs font-semibold text-ink-600 uppercase tracking-wider">
                  Loan Product
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {productFields.map(
                  ({ key, label, accent, type, options, resolve, disabled }) => {
                    if (isEditing) {
                      if (type === "select") {
                        return (
                          <SelectBox
                            key={key}
                            label={label}
                            value={editForm[key]}
                            options={options}
                            disabled={disabled || isSaving}
                            onChange={fieldOnChange(key)}
                          />
                        );
                      }
                      return (
                        <EditBox
                          key={key}
                          label={key === "loanAmount" ? loanAmountLabel : label}
                          value={editForm[key]}
                          disabled={disabled || isSaving}
                          onChange={fieldOnChange(key)}
                          onBlur={handleLoanAmountBlur}
                          error={key === "loanAmount" && amountError}
                        />
                      );
                    }
                    return (
                      <StatBox
                        key={key}
                        label={label}
                        value={
                          resolve
                            ? resolve(loanProduct[key])
                            : loanProduct[key]
                        }
                        accent={accent}
                      />
                    );
                  },
                )}
              </div>
            </div>
          </div>

          {saveError && (
            <p className="mt-3 text-xs text-rose-600">{saveError}</p>
          )}
        </div>
      </div>

      {/* ─── EMI Break-down ─────────────────────────────────────────── */}
      <div className="mt-6 bg-white rounded-xl border border-ink-100 shadow-card">
        <div className="flex flex-col gap-3 px-4 py-4 border-b border-ink-100">
          <h3 className="text-lg font-semibold text-ink-900">EMI Break-down</h3>

          {repaymentSchedule && (
            <div className="rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm">
              <div className="flex flex-wrap gap-1">
                <div className="flex-1 min-w-[120px] rounded-lg px-3 py-1.5 transition-colors hover:bg-ink-50/60">
                  <p className="text-[9px] font-medium uppercase tracking-wide text-ink-500">Monthly EMI</p>
                  <p className="text-[13px] font-semibold tabular-nums leading-tight text-ink-900">
                    {formatINR(repaymentSchedule.monthly_emi)}
                  </p>
                </div>

                <div className="flex-1 min-w-[120px] rounded-lg px-3 py-1.5 transition-colors hover:bg-ink-50/60">
                  <p className="text-[9px] font-medium uppercase tracking-wide text-ink-500">Total Interest</p>
                  <p className="text-[13px] font-semibold tabular-nums leading-tight text-ink-900">
                    {formatINR(repaymentSchedule.total_interest)}
                  </p>
                </div>

                <div className="flex-1 min-w-[120px] rounded-lg px-3 py-1.5 transition-colors hover:bg-ink-50/60">
                  <p className="text-[9px] font-medium uppercase tracking-wide text-ink-500">Total Disbursement</p>
                  <p className="text-[13px] font-semibold tabular-nums leading-tight text-ink-900">
                    {formatINR(repaymentSchedule.disbursement_amount)}
                  </p>
                </div>

                <div className="flex-1 min-w-[120px] rounded-lg px-3 py-1.5 transition-colors hover:bg-ink-50/60">
                  <p className="text-[9px] font-medium uppercase tracking-wide text-ink-500">Total Repayment</p>
                  <p className="text-[13px] font-semibold tabular-nums leading-tight text-ink-900">
                    {formatINR(repaymentSchedule.total_repayment)}
                  </p>
                </div>

                <div className="flex-1 min-w-[120px] rounded-lg px-3 py-1.5 transition-colors hover:bg-ink-50/60">
                  <p className="text-[9px] font-medium uppercase tracking-wide text-ink-500">Total Payable</p>
                  <p className="text-[13px] font-semibold tabular-nums leading-tight text-ink-900">
                    {formatINR(repaymentSchedule.total_payable)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <DataTable
          columns={columns}
          data={repaymentSchedule?.schedule || []}
          progressPending={scheduleLoading}
          progressComponent={
            <div className="py-6 text-sm text-ink-500">Loading schedule…</div>
          }
          paginationPerPage={12}
          paginationRowsPerPageOptions={[12, 24, 36, 60]}
          highlightOnHover
          pointerOnHover
          dense
          responsive
          striped
          pagination
          noDataComponent={
            <div className="py-6 text-sm text-ink-500">
              {scheduleError
                ? <span className="text-red-600">{scheduleError}</span>
                : "Select a loan product to view the EMI schedule."}
            </div>
          }
        />
      </div>
    </>
  );
};

export default LoanAnalysis;