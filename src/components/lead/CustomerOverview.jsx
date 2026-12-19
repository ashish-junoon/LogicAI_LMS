import { RiCheckLine } from "react-icons/ri";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import MaskedValue from "../../components/utils/MaskedValue";
import { formatCurrency, formatDate } from "../utils/common";
import Button from "../utils/Button";
import { GrClose } from "react-icons/gr";
import Icon from "../utils/Icon";

const Field = ({ label, value }) => (
  <div>
    <p className="text-[10px] uppercase tracking-wide font-semibold text-ink-400">
      {label}
    </p>
    <p className="text-xs sm:text-sm font-semibold text-ink-800 mt-0.5">
      {value || "—"}
    </p>
  </div>
);

const Section = ({ title, children }) => (
  <div className="border border-ink-100 rounded-lg overflow-hidden bg-white">
    <div className="px-3 py-2 bg-ink-50/70 border-b border-ink-100">
      <h3 className="text-xs font-bold text-ink-800">{title}</h3>
    </div>

    <div className="p-3">{children}</div>
  </div>
);

const CashFlowAnalysis = ({ data = {} }) => {
  let cashflow = data?.cashflow_json ?? data;

  // API response may contain cashflow as an array.
  if (Array.isArray(data?.cashflow)) {
    cashflow = data.cashflow[0]?.cashflow_json ?? {};
  }

  // Parse JSON string safely.
  if (typeof cashflow === "string") {
    try {
      cashflow = JSON.parse(cashflow);
    } catch {
      cashflow = {};
    }
  }

  const income = cashflow?.income ?? {};
  const expenses = cashflow?.expenses ?? {};
  const existingEmis = cashflow?.existingEmis ?? {};
  const loan = cashflow?.loan ?? {};
  const assessment = cashflow?.assessment ?? {};

  const viewData = {
    result: assessment.result,
    loanAmount: loan.amount,
    interestRate: loan.ratePerYear,
    tenureMonths: loan.tenureMonths,
    newEmi: loan.newEmi,
    totalIncome: income.total,
    livingExpenses: expenses.total,
    totalExistingEmis: existingEmis.total,
    surplusBeforeNewEmi: assessment.surplusBefore,
    surplusAfterNewEmi: assessment.surplusAfter,
    foir: assessment.foirPercent,
    foirLimit: assessment.foirLimitPercent,
    debtServiceCover: assessment.debtServiceCover,
    largestSupportedLoan: assessment.maxLoan,
    largestSupportedEmi: assessment.maxEmi,
    existingEmis: existingEmis.items ?? [],
    checks: (assessment.checks ?? []).map((check) => check.text),
  };

  // Use viewData instead of data in your existing JSX.
  return (
    <Section title={`Cash Flow Analysis — ${viewData.result || "Result"}`}>
      <div className="space-y-4">
        {/* Loan + Income */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-3">
          <Field
            label="Loan Requested"
            value={`₹${Number(viewData.loanAmount || 0).toLocaleString("en-IN")}`}
          />

          <Field
            label="Interest Rate"
            value={`${viewData.interestRate || 0}%`}
          />

          <Field
            label="Tenure"
            value={`${viewData.tenureMonths || 0} Months`}
          />

          <Field
            label="New EMI"
            value={`₹${Number(viewData.newEmi || 0).toLocaleString("en-IN")}`}
          />

          <Field
            label="Monthly Income"
            value={`₹${Number(viewData.totalIncome || 0).toLocaleString("en-IN")}`}
          />

          <Field
            label="Living Expenses"
            value={`₹${Number(viewData.livingExpenses || 0).toLocaleString("en-IN")}`}
          />

          <Field
            label="Existing EMIs"
            value={`₹${Number(viewData.totalExistingEmis || 0).toLocaleString(
              "en-IN",
            )}`}
          />

          <Field
            label="Surplus Before New EMI"
            value={`₹${Number(viewData.surplusBeforeNewEmi || 0).toLocaleString(
              "en-IN",
            )}`}
          />
        </div>

        {/* Existing EMI */}
        {viewData.existingEmis?.length > 0 && (
          <div>
            <p className="text-[10px] uppercase tracking-wide font-semibold text-ink-400 mb-2">
              Existing EMI Breakdown
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {viewData.existingEmis.map((emi, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between rounded-md bg-ink-50 px-3 py-2"
                >
                  <span className="text-xs text-ink-600">{emi.name}</span>

                  <span className="text-xs font-semibold text-ink-800">
                    ₹{Number(emi.amount || 0).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Cash Flow Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-3 border-t border-ink-100 pt-3">
          <Field
            label="Surplus After New EMI"
            value={`₹${Number(viewData.surplusAfterNewEmi || 0).toLocaleString(
              "en-IN",
            )}`}
          />

          <Field
            label="FOIR"
            value={`${viewData.foir || 0}% / ${viewData.foirLimit || 0}% Limit`}
          />

          <Field
            label="Debt Service Cover"
            value={`${viewData.debtServiceCover || 0}x`}
          />

          <Field
            label="Largest Supported Loan"
            value={`₹${Number(
              viewData.largestSupportedLoan || 0,
            ).toLocaleString("en-IN")}`}
          />

          <Field
            label="Maximum Supported EMI"
            value={`₹${Number(viewData.largestSupportedEmi || 0).toLocaleString(
              "en-IN",
            )}`}
          />
        </div>

        {/* Checks */}
        {viewData.checks?.length > 0 && (
          <div className="border-t border-ink-100 pt-3">
            <p className="text-[10px] uppercase tracking-wide font-semibold text-ink-400 mb-2">
              Checks
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {viewData.checks.map((check, index) => (
                <div
                  key={index}
                  className="flex items-start gap-2 rounded-md bg-emerald-50/70 border border-emerald-100 px-3 py-2"
                >
                  <RiCheckLine
                    size={15}
                    className="text-emerald-600 mt-0.5 shrink-0"
                  />

                  <span className="text-[11px] text-emerald-800 leading-4">
                    {check}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Section>
  );
};

/* -------------------------------------------------------
   Compact Preview Components
------------------------------------------------------- */

const PreviewField = ({ label, value, span = "" }) => (
  <div className={`${span}`}>
    <div className="text-[10px] uppercase tracking-wide font-semibold text-ink-400 mb-0.5">
      {label}
    </div>

    <div className="text-xs sm:text-sm font-medium text-ink-800">
      {value !== undefined && value !== null && value !== "" ? value : "—"}
    </div>
  </div>
);

const PreviewSection = ({ title, children }) => (
  <section className="border border-ink-200 rounded-lg overflow-hidden bg-white">
    <div className="px-3 py-2 bg-ink-200/60 border-b border-ink-100">
      <h3 className="text-xs font-bold text-ink-800">{title}</h3>
    </div>

    <div className="p-3">{children}</div>
  </section>
);

const PreviewGrid = ({ children }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-3">
    {children}
  </div>
);

const ImageThumb = ({ label, src }) => (
  <div className="shrink-0">
    <div className="text-[10px] uppercase tracking-wide font-semibold text-ink-400 mb-0.5">
      {label}
    </div>
    <div className="flex h-14 w-20 items-center justify-center overflow-hidden rounded-md border border-ink-100 bg-ink-50">
      {src ? (
        <img src={src} alt={label} className="h-full w-full object-cover" />
      ) : (
        <span className="text-[10px] text-ink-300">No image</span>
      )}
    </div>
  </div>
);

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
        onClick={() => window.open(url)}
        className={`text-[10px] font-medium px-2 py-1 rounded border transition-colors ${
          disabled
            ? "border-slate-200 text-slate-400 cursor-not-allowed"
            : "border-primary text-primary hover:bg-primary hover:text-white cursor-pointer"
        }`}
      >
        {loading ? "..." : "View"}
      </button>
    </div>
  );
};

/* -------------------------------------------------------
   Component
------------------------------------------------------- */

const CustomerOverview = ({ data: apiResponse, onClose }) => {
  // console.log("data", apiResponse)
  const [submitted, setSubmitted] = useState(false);
  const [referenceId, setReferenceId] = useState("");
  const navigate = useNavigate();

  const responseData = apiResponse ?? {};

  const nodes = responseData?.workflowNodes?.[0] ?? {};
  const applicant = responseData?.personalKyc?.[0] ?? {};
  const marketSurvey = responseData?.marketSurvey?.[0] ?? {};
  const businessDetails = responseData?.businessDetails?.[0] ?? {};
  const address = responseData?.addressDetails?.[0] ?? {};
  const bank = responseData?.bankDetails?.[0] ?? {};
  const coBorrower = responseData?.coBorrowerGuarantor?.[0] ?? {};
  const loan = responseData?.loanDetails?.[0] ?? {};
  const cashflow = responseData?.cashflow?.[0] ?? {};
  const documents = responseData?.documents ?? [];

  // Doc URL lookup by document_type (first hit wins — API is newest-first)
  const getDocUrl = (type) =>
    documents.find((d) => d.document_type === type)?.document_path || "";

  // --- inside PostLeadDetails, near the other derivations ---

  // Unpack referenceDetails (object or array of objects) into typed refs.
  const buildReferences = (src) => {
    if (!src) return [];
    const rows = Array.isArray(src) ? src : [src];

    return rows.flatMap((r) => {
      const out = [];

      if (r.buyer_name || r.buyer_mobile || r.buyer_address) {
        out.push({
          type: "Buyer",
          name: r.buyer_name,
          mobile: r.buyer_mobile,
          address: r.buyer_address,
        });
      }
      if (r.supplier_name || r.supplier_mobile || r.supplier_address) {
        out.push({
          type: "Supplier",
          name: r.supplier_name,
          mobile: r.supplier_mobile,
          address: r.supplier_address,
        });
      }
      if (r.relative_name || r.relative_mobile || r.relative_address) {
        out.push({
          type: r.relation ? `Relation - ${r.relation}` : "Relative",
          name: r.relative_name,
          mobile: r.relative_mobile,
          address: r.relative_address,
        });
      }

      return out;
    });
  };

  const references = buildReferences(responseData?.referenceDetails);

  const data = {
    // Applicant
    fullName: applicant.full_name,
    fatherName: applicant.father_name,
    dob: formatDate(applicant.dob),
    gender: applicant.gender,
    maritalStatus: applicant.marital_status,
    mobile: <MaskedValue value={marketSurvey.business_owner_mobile_no} />,
    email: applicant.email_id,
    pan: <MaskedValue value={applicant.pan_number} />,
    aadhaar: <MaskedValue value={applicant.uid_number} />,
    alternate_mobile: <MaskedValue value={applicant.alternate_mobile} />,
    whatsapp_no: <MaskedValue value={applicant.whatsapp_no} />,

    // KYC
    kycDocumentType: applicant.primary_document_type,
    kycAadhaar: <MaskedValue value={applicant.uid_number} />,
    kycPan: <MaskedValue value={applicant.pan_number} />,
    isPanVerified: nodes.is_pan_verified,
    isAadhaarVerified: nodes.is_aadhaar_verified,

    // Address
    addressLine: address.current_address,
    city: address.current_city,
    state: address.current_state,
    pincode: address.current_pin_code,

    addressLinePermanent: address.permanent_address,
    cityPermanent: address.permanent_city,
    statePermanent: address.permanent_state,
    pincodePermanent: address.permanent_pin_code,

    // Bank
    bankName: bank.bank_name,
    accountNumber: <MaskedValue value={bank.account_number} />,
    ifsc: bank.ifsc_code,
    accountHolderName: bank.account_holder_name,

    // Co-borrower
    coBorrowerName: coBorrower.co_borrower_name,
    coBorrowerMobile: <MaskedValue value={coBorrower.co_borrower_mobile} />,
    coBorrowerRelation: coBorrower.co_borrower_relation,
    coBorrowerPan: <MaskedValue value={coBorrower.co_borrower_pan} />,
    coBorrowerAadhaar: (
      <MaskedValue value={coBorrower.co_borrower_aahaar_number} />
    ),
    coBorrowerAddress: coBorrower.co_borrower_address,

    // Guarantor
    guarantorName: coBorrower.guarantor_name,
    guarantorMobile: <MaskedValue value={coBorrower.guarantor_mobile} />,
    guarantorRelation: coBorrower.guarantor_relation,
    guarantorPan: <MaskedValue value={coBorrower.guarantor_pan} />,
    guarantorAadhaar: (
      <MaskedValue value={coBorrower.guarantor_aahaar_number} />
    ),
    guarantorAddress: coBorrower.guarantor_address,

    // Business
    businessName: marketSurvey.business_name,
    businessType: marketSurvey.business_type,
    businessTrade: marketSurvey.business_trade,
    leadSource: marketSurvey.lead_source,
    marketLocality: marketSurvey.market_locality,
    ownerName: marketSurvey.business_owner_name,
    ownerMobile: marketSurvey.business_owner_mobile_no,
    contactEmail: marketSurvey.contact_person_email,
    contactMobile: marketSurvey.contact_person_mobile_no,
    businessAddress: marketSurvey.address,
    businessPincode: marketSurvey.pin_code,
    businessState: marketSurvey.state,
    interestedLoanAmount: marketSurvey.loan_amount,
    ownerPan: <MaskedValue value={applicant.pan_number} />,
    nextMeetingDate: marketSurvey.next_meeting_date,
    remark: marketSurvey.market_survey_observations,

    // Cash flow
    cashflow: responseData,
  };

  const handleSubmit = () => {
    setReferenceId(`LOS-24${Math.floor(Math.random() * 900 + 100)}`);
    setSubmitted(true);
  };

  // Keep your existing submitted screen and JSX below.

  if (submitted) {
    return (
      <div className="max-w-xl mx-auto h-full text-center bg-white rounded-2xl border border-ink-100 shadow-card p-8 mt-6">
        <div className="h-14 w-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
          <RiCheckLine size={28} />
        </div>

        <h2 className="text-lg font-bold text-ink-900">Application verified</h2>

        <p className="text-sm text-ink-500 mt-2">
          Loan ID{" "}
          <span className="font-semibold text-ink-800">{referenceId}</span> has
          been verified and sent for Post-PD scheduling. The applicant will get
          an SMS with the tracking link.
        </p>

        <button
          onClick={() => navigate("/pd-applications")}
          className="mt-5 bg-primary-700 hover:bg-primary-800 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors"
        >
          Start another PD verification
        </button>
      </div>
    );
  }

  return (
    <div className="w-full pb-6">
      {/* ------------------------------------------------
          Header
      ------------------------------------------------ */}
      <div className="bg-white border border-ink-100 rounded-lg shadow-card mb-3 px-4 py-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-ink-900">
            Application Preview
          </h2>

          <p className="text-[11px] text-ink-400 mt-0.5">
            Review applicant details before submitting the application
          </p>
        </div>

        <button
          className="border border-gray-300 p-2 rounded-full bg-primary-50 shadow cursor-pointer"
          onClick={onClose}
        >
          <GrClose size={15} />
        </button>

        {/* <div className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
          READY FOR SUBMISSION
        </div> */}
      </div>

      <div className="space-y-2">
        {/* <div className="flex justify-end">
          <Button style={"bg-primary text-white text-sm py-0.5"} onClick={onClose}>
          Close
        </Button>
        </div> */}
        {/* ------------------------------------------------
            Applicant
        ------------------------------------------------ */}
        <PreviewSection title="Applicant Details">
          <PreviewGrid>
            <PreviewField label="Full Name" value={applicant?.full_name} />
            <PreviewField label="Father Name" value={data.fatherName} />
            <PreviewField label="Date of Birth" value={data.dob} />
            <PreviewField label="Gender" value={data.gender} />
            <PreviewField label="Mobile Number" value={data.mobile} />
            <PreviewField
              label="Alternate Number"
              value={data.alternate_mobile}
            />
            <PreviewField label="WhatsApp Number" value={data.whatsapp_no} />
            <PreviewField label="Email" value={data.email} />
            <PreviewField
              label="Marital Status"
              value={applicant.marital_status}
            />
            {applicant?.religion_name && (
              <PreviewField
                label="Religion Name"
                value={applicant.religion_name}
              />
            )}
            {applicant?.caste_name && (
              <PreviewField label="Caste Name" value={applicant.caste_name} />
            )}
          </PreviewGrid>
        </PreviewSection>

        {/* ------------------------------------------------
            Family
            ------------------------------------------------ */}
        <PreviewSection title="Family Details">
          <PreviewGrid>
            <PreviewField label="Father Name" value={applicant.father_name} />
            {applicant.father_dob && (
              <>
                <PreviewField label="Father DOB" value={applicant.father_dob} />
                <PreviewField label="Father Age" value={applicant.father_age} />
              </>
            )}
            <PreviewField label="Mother Name" value={applicant.mother_name} />
            {applicant.mother_dob && (
              <>
                <PreviewField label="Mother DOB" value={applicant.mother_dob} />
                <PreviewField label="Mother Age" value={applicant.mother_age} />
              </>
            )}
            <PreviewField
              label="Number of Children"
              value={applicant.number_of_children}
            />
            <PreviewField
              label="Number of Dependents"
              value={applicant.number_of_dependents}
            />
            <PreviewField
              label="Number of Years Since Marriage"
              value={applicant.number_of_years_since_marriage}
            />
            <PreviewField
              label="Children Go to School?"
              value={applicant.whether_children_attend_school}
            />
          </PreviewGrid>
        </PreviewSection>

        {/* ------------------------------------------------
            KYC
        ------------------------------------------------ */}
        <PreviewSection title="KYC Details">
          <PreviewGrid>
            {/* <PreviewField label="KYC Document" value={data.kycDocumentType} /> */}
            <PreviewField label="KYC Document" value={"AADHAAR/PAN"} />
            <PreviewField label="Aadhaar Number" value={data.kycAadhaar} />
            <PreviewField label="PAN Number" value={data.pan} />
            <PreviewField
              label="PAN Status"
              value={data.isPanVerified ? "verified" : "-"}
            />
            <PreviewField
              label="Aadhaar Status"
              value={data.isAadhaarVerified ? "verified" : "-"}
            />
          </PreviewGrid>
        </PreviewSection>

        {/* ------------------------------------------------
            Address
        ------------------------------------------------ */}
        <PreviewSection title="Address Details">
          <PreviewGrid>
            <PreviewField
              label="Current Address"
              value={data.addressLine}
              span="lg:col-span-2"
            />
            <PreviewField label="City" value={data.city} />
            <PreviewField label="State" value={data.state} />
            <PreviewField label="PIN Code" value={data.pincode} />
          </PreviewGrid>

          <br />
          <PreviewGrid>
            <PreviewField
              label="Permanent Address"
              value={data.addressLinePermanent}
              span="lg:col-span-2"
            />
            <PreviewField label="City" value={data.cityPermanent} />
            <PreviewField label="State" value={data.statePermanent} />
            <PreviewField label="PIN Code" value={data.pincodePermanent} />
          </PreviewGrid>
        </PreviewSection>

        {/* ------------------------------------------------
            Bank
        ------------------------------------------------ */}
        <PreviewSection title="Bank Details">
          <PreviewGrid>
            <PreviewField label="Bank Name" value={data.bankName} />
            <PreviewField label="Account Number" value={data.accountNumber} />
            <PreviewField label="IFSC Code" value={data.ifsc} />
            <PreviewField
              label="Account Holder"
              value={data.accountHolderName}
            />
            <PreviewField label="Branch Address" value={bank?.branch_address} />
          </PreviewGrid>
        </PreviewSection>

        {/* ------------------------------------------------
            Co-Borrower
        ------------------------------------------------ */}
        <PreviewSection title="Co-Borrower Details">
          <PreviewGrid>
            <PreviewField label="Name" value={data.coBorrowerName} />
            <PreviewField label="Mobile" value={data.coBorrowerMobile} />
            <PreviewField label="Relation" value={data.coBorrowerRelation} />
            <PreviewField label="PAN" value={data.coBorrowerPan} />
            <PreviewField label="Aadhaar" value={data.coBorrowerAadhaar} />
            <PreviewField
              label="Address"
              value={data.coBorrowerAddress}
              span="lg:col-span-2"
            />
          </PreviewGrid>
        </PreviewSection>

        {/* ------------------------------------------------
            Guarantor
        ------------------------------------------------ */}
        <PreviewSection title="Guarantor Details">
          <PreviewGrid>
            <PreviewField label="Name" value={data.guarantorName} />
            <PreviewField label="Mobile" value={data.guarantorMobile} />
            <PreviewField label="Relation" value={data.guarantorRelation} />
            <PreviewField label="PAN" value={data.guarantorPan} />
            <PreviewField label="Aadhaar" value={data.guarantorAadhaar} />
            <PreviewField
              label="Address"
              value={data.guarantorAddress}
              span="lg:col-span-2"
            />
          </PreviewGrid>
        </PreviewSection>

        {/* ------------------------------------------------
    Business Details
------------------------------------------------ */}
        <PreviewSection title="Business Details">
          <PreviewGrid>
            <PreviewField
              label="Business Name"
              value={businessDetails.business_name}
            />
            <PreviewField
              label="Business Type"
              value={businessDetails.business_type}
            />
            <PreviewField
              label="Business Trade"
              value={businessDetails.business_trade}
            />
            <PreviewField
              label="Business Premises"
              value={businessDetails.business_premises}
            />
            <PreviewField
              label="Business Income"
              value={businessDetails.business_income}
            />
            <PreviewField
              label="Business Expense"
              value={businessDetails.business_expense}
            />
            <PreviewField
              label="Business Address"
              value={marketSurvey.address || marketSurvey.lat_long_address}
              span="lg:col-span-2"
            />
          </PreviewGrid>

          {marketSurvey.market_survey_observations && (
            <div className="mt-3">
              <div className="text-[10px] uppercase tracking-wide font-semibold text-ink-400 mb-0.5">
                Observations
              </div>
              <div className="text-xs text-ink-800">
                {marketSurvey.market_survey_observations}
              </div>
            </div>
          )}
        </PreviewSection>

        {/* ------------------------------------------------
    Assets
------------------------------------------------ */}
        <PreviewSection title="Assets">
          {(() => {
            const assets = responseData?.assetsDetails?.[0] || {};
            const assetKeys = [
              ["residential_property", "Residential Property"],
              ["cash_in_hand", "Cash in Hand"],
              ["cash_in_bank", "Cash in Bank"],
              ["vehicles", "Vehicles"],
              ["furniture", "Furniture"],
              ["other_assets", "Other Assets"],
            ];

            const rows = assetKeys
              .filter(
                ([key]) => assets?.[key] != null && Number(assets[key]) !== 0,
              )
              .map(([key, label]) => [
                label,
                formatCurrency(Number(assets[key]) || 0),
              ]);

            if (rows.length === 0) {
              return (
                <p className="text-[11px] text-ink-400">
                  No assets recorded for this application.
                </p>
              );
            }

            const total = assetKeys.reduce(
              (sum, [key]) => sum + (Number(assets?.[key]) || 0),
              0,
            );
            rows.push(["Total Assets", formatCurrency(total)]);

            return (
              <PreviewGrid>
                {rows.map(([label, value], i) => (
                  <PreviewField key={i} label={label} value={value} />
                ))}
              </PreviewGrid>
            );
          })()}
        </PreviewSection>

        {/* ------------------------------------------------
            Cash Flow
        ------------------------------------------------ */}
        <CashFlowAnalysis data={data?.cashflow} />

        {/* ------------------------------------------------
            Loan
        ------------------------------------------------ */}
        <PreviewSection title="Loan Details">
          <PreviewGrid>
            {/* <PreviewField label="Loan Product" value={loan.product_code} /> */}
            <PreviewField label="Loan Type" value={loan.loan_type} />
            <PreviewField
              label="Loan Amount"
              value={`₹${loan.loan_amount || 0}`}
            />
            <PreviewField
              label="Interest Rate"
              value={loan?.interest_rate || 0 + "%"}
            />
            <PreviewField
              label="Tenure"
              value={`${loan.tenure || "—"} ${loan.tenure ? "Months" : ""}`}
            />
            <PreviewField
              label="Processing Fee"
              value={`₹${loan.processing_fee || 0}`}
            />
            <PreviewField
              label="GST (18%)"
              value={`₹${loan.gst_login_fee || 0}`}
            />
            <PreviewField
              label="EMI Amount"
              value={`₹${loan.emi_amount || 0}`}
            />
            <PreviewField
              label="Repayment Frequency"
              value={loan.repayment_frequency}
            />
            <PreviewField
              label="Insurance Fee"
              value={`₹${loan.insurance_fee || 0}`}
            />
            <PreviewField
              label="Purpose"
              value={loan.purpose_of_loan}
              span="lg:col-span-3"
            />
            <PreviewField
              label="Sub-Purpose"
              value={loan.sub_purpose_of_loan}
              span="lg:col-span-3"
            />
          </PreviewGrid>
        </PreviewSection>

        {/* ------------------------------------------------
    Agriculture
------------------------------------------------ */}
        <PreviewSection title="Agriculture">
          {(() => {
            const agri = responseData?.agricultureDetails?.[0] || null;

            if (!agri) {
              return (
                <p className="text-[11px] text-ink-400">
                  No agriculture details recorded for this application.
                </p>
              );
            }

            const isYes = (v) => v === "Yes";
            const hasFarming = isYes(agri.is_the_applicant_engaged_in_farming);
            const hasCattle = isYes(
              agri.is_the_applicant_engaged_in_cattle_activity,
            );
            const hasDairy = isYes(
              agri.is_the_applicant_engaged_in_dairy_farming,
            );

            return (
              <div className="space-y-4">
                {/* Farming */}
                <div>
                  <h4 className="text-[10px] uppercase tracking-wide font-semibold text-ink-500 mb-1">
                    Farming
                  </h4>
                  <PreviewGrid>
                    <PreviewField
                      label="Engaged in Farming"
                      value={agri.is_the_applicant_engaged_in_farming}
                    />
                    {hasFarming && (
                      <>
                        <PreviewField
                          label="Type of Farming"
                          value={agri.type_of_farming}
                        />
                        <PreviewField
                          label="Land Ownership"
                          value={agri.land_ownership_type}
                        />
                        <PreviewField
                          label="Total Land Area"
                          value={agri.total_land_area}
                        />
                        <PreviewField
                          label="Irrigation Source"
                          value={agri.irrigation_source}
                        />
                        <PreviewField
                          label="Farming Experience (yrs)"
                          value={agri.farming_experience}
                        />
                        <PreviewField
                          label="Agriculture Income"
                          value={formatCurrency(agri.agriculture_income)}
                        />
                        <PreviewField
                          label="Agriculture Expenses"
                          value={formatCurrency(agri.agriculture_expenses)}
                        />
                      </>
                    )}
                  </PreviewGrid>
                </div>

                {/* Livestock */}
                <div>
                  <h4 className="text-[10px] uppercase tracking-wide font-semibold text-ink-500 mb-1">
                    Livestock
                  </h4>
                  <PreviewGrid>
                    <PreviewField
                      label="Engaged in Cattle Activity"
                      value={agri.is_the_applicant_engaged_in_cattle_activity}
                    />
                    {hasCattle && (
                      <>
                        <PreviewField
                          label="Livestock Activity"
                          value={agri.livestock_activity}
                        />
                        <PreviewField
                          label="Types of Livestock"
                          value={agri.types_of_Livestock}
                        />
                        <PreviewField
                          label="Livestock Ownership"
                          value={agri.livestock_ownership}
                        />
                        <PreviewField
                          label="Livestock Experience (yrs)"
                          value={agri.livestock_experience}
                        />
                        <PreviewField
                          label="Livestock Income"
                          value={formatCurrency(agri.livestock_income)}
                        />
                        <PreviewField
                          label="Livestock Expenses"
                          value={formatCurrency(agri.livestock_expenses)}
                        />
                      </>
                    )}
                  </PreviewGrid>
                </div>

                {/* Dairy */}
                <div>
                  <h4 className="text-[10px] uppercase tracking-wide font-semibold text-ink-500 mb-1">
                    Dairy
                  </h4>
                  <PreviewGrid>
                    <PreviewField
                      label="Engaged in Dairy Farming"
                      value={agri.is_the_applicant_engaged_in_dairy_farming}
                    />
                    {hasDairy && (
                      <>
                        <PreviewField
                          label="Avg Milk Production / Day (L)"
                          value={agri.average_milk_production_day}
                        />
                        <PreviewField
                          label="Milk Selling Price"
                          value={formatCurrency(agri.milk_selling_price)}
                        />
                        <PreviewField
                          label="Monthly Dairy Income"
                          value={formatCurrency(agri.monthly_dairy_income)}
                        />
                        <PreviewField
                          label="Feeding Cost"
                          value={formatCurrency(agri.feeding_cost)}
                        />
                        <PreviewField
                          label="Veterinary & Medical"
                          value={formatCurrency(agri.veterinary_and_medical)}
                        />
                        <PreviewField
                          label="Other Expenses"
                          value={formatCurrency(agri.other_expenses)}
                        />
                        <PreviewField
                          label="Total Monthly Dairy Expenses"
                          value={formatCurrency(
                            agri.total_monthly_dairy_expenses,
                          )}
                        />
                      </>
                    )}
                  </PreviewGrid>
                </div>

                {agri.field_officer_remarks && (
                  <div>
                    <h4 className="text-[10px] uppercase tracking-wide font-semibold text-ink-500 mb-1">
                      Field Officer Remarks
                    </h4>
                    <p className="text-xs text-ink-800">
                      {agri.field_officer_remarks}
                    </p>
                  </div>
                )}
              </div>
            );
          })()}
        </PreviewSection>

        {/* ------------------------------------------------
    Background & Communication
------------------------------------------------ */}
        <PreviewSection title="Background & Communication">
          {(() => {
            const bg = responseData?.backgroundandCommunications?.[0] || {};
            // console.log("bg", bg)

            return (
              <PreviewGrid>
                <PreviewField
                  label="Political Connections"
                  value={bg.political_connections}
                />
                {bg.political_connections === "Yes" && (
                  <PreviewField
                    label="Political Details"
                    value={bg.political_connections_details}
                  />
                )}
                <PreviewField label="Criminal Case" value={bg.criminal_case} />
                {bg.criminal_case === "Yes" && (
                  <PreviewField
                    label="Criminal Case Details"
                    value={bg.criminal_case_details}
                  />
                )}
                <PreviewField
                  label="Communication Skills"
                  value={bg.communication_skills}
                />
              </PreviewGrid>
            );
          })()}
        </PreviewSection>

        {/* ------------------------------------------------
    References
------------------------------------------------ */}
        <PreviewSection title="References">
          {references.length === 0 ? (
            <p className="text-[11px] text-ink-400">No references recorded.</p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {references.map((ref, i) => (
                <div
                  key={i}
                  className="rounded-md border border-ink-100 bg-white p-2.5"
                >
                  <p className="text-[10px] font-bold uppercase tracking-wide text-primary-700">
                    {ref.type}
                  </p>
                  <p className="mt-0.5 truncate text-xs font-semibold text-ink-800">
                    {ref.name || "—"}
                  </p>
                  <p className="text-[10px] text-ink-500">
                    {<MaskedValue value={ref.mobile} /> || "—"}
                  </p>
                  {ref.address && (
                    <p className="mt-1 text-[10px] text-ink-400 leading-snug">
                      {ref.address}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </PreviewSection>
      </div>

      <div className="mt-2">
        <PreviewSection title="Customer Documents">
          <div>
            {documents?.length > 0 ? (
              <div className="grid grid-cols-4 gap-1.5">
                {documents?.map((document, idx) => (
                  <DocumentRow
                    key={idx}
                    label={document?.document_type?.replaceAll("_", " ")}
                    icon="RiFileList3Line"
                    url={document?.document_path}
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <p className="text-sm font-medium text-gray-600">
                  No documents found!
                </p>
              </div>
            )}
          </div>
        </PreviewSection>
      </div>
    </div>
  );
};

export default CustomerOverview;
