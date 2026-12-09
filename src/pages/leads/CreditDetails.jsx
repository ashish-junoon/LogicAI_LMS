import { useEffect, useState } from "react";
import CreditWrapper from "../../components/lead/CreditWrapper";
import UserHeader from "../../components/utils/UserHeader";
import Breadcrumbs from "../../components/utils/Breadcrumbs";
import Loader from "../../components/utils/Loader";
import { CustomerDetails, GenerateLoanId } from "../../api/application";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuthData } from "../../context/authContext";
import Button from "../../components/utils/Button";
import { toast } from "react-toastify";

const CreditDetails = () => {
  const location = useLocation();
  // const [searchParams] = useSearchParams();
  const routeLead = location.state?.lead;
  // const customerId = searchParams.get("customer_id") || routeLead?.customer_id;
  // const applicationId = searchParams.get("application_id") || routeLead?.application_id;

  const { customerId, applicationId } = location.state?.pera || {};

  const [customerDetails, setCustomerDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { authData } = useAuthData()
  const navigate = useNavigate()


  if (!customerId && !applicationId) {
    navigate("/")
  }

  const fetchCustomerDetails = async (isCurrent = true) => {
    if (!customerId || !applicationId) {
      setError(
        "Customer ID and application ID are required to load this lead.",
      );
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await CustomerDetails({
        customer_id: customerId,
        application_id: applicationId,
        role: authData?.role,
        created_by: authData?.user_id,
      });

      if (!response?.status || !response?.data) {
        throw new Error(
          response?.message || "Failed to load customer details.",
        );
      }

      if (isCurrent) setCustomerDetails(response.data);
    } catch (fetchError) {
      console.error("Error fetching credit lead details:", fetchError);
      if (isCurrent) {
        setError(
          fetchError?.response?.data?.message ||
          fetchError?.message ||
          "Something went wrong while loading customer details.",
        );
      }
    } finally {
      if (isCurrent) setLoading(false);
    }
  };

  const handleTelecalling = () => {
    return (
      <>
        <div>
          <Button
            variant="secondary"
            style="!border-white/0 !bg-white !text-primary hover:!bg-white/90 rounded-md text-sm font-medium"
            onClick={() => { }}
          >
            Move to Next Stage
          </Button>
        </div>
      </>
    );
  };

  useEffect(() => {
    let isCurrent = true;
    fetchCustomerDetails(isCurrent);
    return () => {
      isCurrent = false;
    };
  }, [customerId, applicationId]);

  const matchesLead = (record) => {
    const recordCustomerId = record?.customer_id;
    const recordApplicationId =
      record?.application_id || record?.applicantion_id;

    return (
      (!recordCustomerId || recordCustomerId === customerId) &&
      (!recordApplicationId || recordApplicationId === applicationId)
    );
  };
  const scopedDetails = customerDetails
    ? Object.fromEntries(
      Object.entries(customerDetails).map(([key, value]) => [
        key,
        Array.isArray(value) ? value.filter(matchesLead) : value,
      ]),
    )
    : null;
  const marketSurvey = scopedDetails?.marketSurvey?.[0];
  const personalKyc = scopedDetails?.personalKyc?.[0];
  const loanDetails = scopedDetails?.loanDetails?.[0];
  const lead = {
    ...routeLead,
    customer_name:
      personalKyc?.full_name ||
      marketSurvey?.business_owner_name ||
      routeLead?.business_owner_name,
    loan_id: applicationId,
    product_code: loanDetails?.product_code || loanDetails?.loan_type,
    loan_amount: loanDetails?.loan_amount,
    loan_status: routeLead?.status || "Credit Analysis",
    stage: "credit-analysis",
    app_form_status: scopedDetails?.workflowNodes?.[0]?.app_form_status,
  };

  //// generate loan id function
  const generateLoanId = async () => {
    // generate loan ID
    try {
      const req = {
        customer_id: customerId,
        application_id: applicationId,
      };

      const response = await GenerateLoanId(req);
      console.log("response", response)

      if (!response?.status) {
        // toast.info(response?.message || "Unable to create LoanId");
        console.warn(response?.message || "Unable to create LoanId")
        return;
      }
    } catch (error) {
      showValidationError(error);
      toast.error(error?.message);
    }
  }

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Credit Analysis", path: "/leads-assesment" },
          { label: applicationId || "Credit Details" },
        ]}
      />
      <UserHeader permisssion={true} lead={lead} data={customerDetails} onSuccess={generateLoanId} />
      {loading ? (
        <Loader text="Loading customer details..." />
      ) : error ? (
        <div
          role="alert"
          className="m-4 rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      ) : (
        <CreditWrapper
          key={`${customerId}-${applicationId}`}
          customerDetails={scopedDetails}
          onRefresh={fetchCustomerDetails}
        />
      )}
    </div>
  );
};

export default CreditDetails;
