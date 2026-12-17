import React, { useEffect, useState } from "react";
import LoanWrapper from "../../components/lead/LoanWrapper";
import InfoCard from "../../components/common/InfoCard";
import Breadcrumbs from "../../components/utils/Breadcrumbs";
import { lead } from "../../content/data";
import UserHeader from "../../components/utils/UserHeader";
import { CustomerDetails } from "../../api/application";
import { useLocation } from "react-router-dom";
import { useAuthData } from "../../context/authContext";
import CustomerHeader from "../../components/utils/CustomerHeader";

const LoanManagement = () => {
  const [customerDetails, setCustomerDetails] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(null);

  const location = useLocation();
  const { customerId, applicationId, loanId } = location.state?.pera || {};
  const {authData} = useAuthData()

  if(!customerId && !applicationId){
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

    const permisions = {
    personalInfo: true,
    kycInfo: true,
    addressInfo: true,
    bankInfo: true,
    guarantorInfo: true,
    employementInfo: true,
  };

  useEffect(() => {
    fetchCustomerDetails();
  }, []);

  //   const marketSurvey = customerDetails?.marketSurvey?.[0];
  // const personalKyc = customerDetails?.personalKyc?.[0];
  // const loanDetails = customerDetails?.loanDetails?.[0];

  //   const lead = {
  //   // ...routeLead,
  //   customer_name:
  //     personalKyc?.full_name ||
  //     marketSurvey?.business_owner_name ,
  //     // ||
  //     // routeLead?.business_owner_name,
  //   loan_id: loanId,
  //   product_code: loanDetails?.product_code || loanDetails?.loan_type,
  //   loan_amount: loanDetails?.loan_amount,
  //   // loan_status: routeLead?.status || "Disbursement",
  //   stage: "disbursement",
  //   app_form_status: customerDetails?.workflowNodes?.[0]?.app_form_status,
  // };


  return (
    <div>
      {/* <InfoCard /> */}
      <Breadcrumbs
        items={[
          { label: "All Loans", path: "/loan-management/all-loans" },
          { label: applicationId },
        ]}
      />
      <CustomerHeader
        data={customerDetails}
      />
      <LoanWrapper fetchCustomerDetails={fetchCustomerDetails} permisions={permisions} customerDetails={customerDetails} />
    </div>
  );
};

export default LoanManagement;
