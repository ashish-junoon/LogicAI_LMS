import { useEffect, useState } from "react";
import DisbursementWrapper from "../../components/lead/DisbursementWrapper";
import Breadcrumbs from "../../components/utils/Breadcrumbs";
import Loader from "../../components/utils/Loader";
import { CustomerDetails } from "../../api/application";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuthData } from "../../context/authContext";
import CustomerHeader from "../../components/utils/CustomerHeader";

const DisbursementDetails = () => {
  const location = useLocation();
  const navigate = useNavigate()

  const {authData} = useAuthData()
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


  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Disbursement Leads", path: "/leads-disbursement" },
          { label: applicationId || "Disbursement Details" },
        ]}
      />

      <CustomerHeader data={customerDetails} />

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
          customerDetails={customerDetails}
          onRefresh={fetchCustomerDetails}
        />
      )}
    </div>
  );
};

export default DisbursementDetails;
