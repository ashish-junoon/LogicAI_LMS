import { useEffect, useState } from "react";
import DisbursementWrapper from "../../components/lead/DisbursementWrapper";
import Breadcrumbs from "../../components/utils/Breadcrumbs";
import UserHeader from "../../components/utils/UserHeader";
import Loader from "../../components/utils/Loader";
import { CustomerDetails } from "../../api/application";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuthData } from "../../context/authContext";

const DisbursementDetails = () => {
  const location = useLocation();
  const navigate = useNavigate()
  // const [searchParams] = useSearchParams();
  const routeLead = location.state?.lead;

  const {authData} = useAuthData()

  // const customerId = searchParams.get("customer_id") || routeLead?.customer_id;
  // const applicationId = searchParams.get("application_id") || routeLead?.application_id;
  const { customerId, applicationId } = location.state?.pera || {};  

  if(!customerId && !applicationId){
    navigate("/")
  }

  const [customerDetails, setCustomerDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
      console.error("Error fetching disbursement lead details:", fetchError);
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
    loan_status: routeLead?.status || "Disbursement",
    stage: "disbursement",
    app_form_status: scopedDetails?.workflowNodes?.[0]?.app_form_status,
  };

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Disbursement Leads", path: "/leads-disbursement" },
          { label: applicationId || "Disbursement Details" },
        ]}
      />
      <UserHeader permisssion lead={lead} data={customerDetails} />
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
        <DisbursementWrapper
          key={`${customerId}-${applicationId}`}
          customerDetails={scopedDetails}
          onRefresh={fetchCustomerDetails}
        />
      )}
    </div>
  );
};

export default DisbursementDetails;
