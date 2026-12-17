import React, { useEffect, useState } from "react";
import LoanWrapper from "../../components/lead/LoanWrapper";
import InfoCard from "../../components/common/InfoCard";
import Breadcrumbs from "../../components/utils/Breadcrumbs";
import { lead } from "../../content/data";
import UserHeader from "../../components/utils/UserHeader";
import { GetPreDisbursmentDetails } from "../../api/loan";
import { toast } from "react-toastify";


const LoanManagement = () => {
  const [loanData, setLoanData] = useState(null);

  useEffect(() => {
    const getActiveLoan = async () => {
      try {
        const req = {
          "application_id": "AP_11365",
          "customer_id": "CU_2418",
          "loan_id": ""
        }
        const res = await GetPreDisbursmentDetails(req)
        if (res?.status) {
          setLoanData(res?.data)
        } else {
          toast.error(res?.message || "Error in active loan")
        }

      } catch (error) {
        toast.error(error?.message || "Some error occurred in active load details")
      }
    }
    getActiveLoan();
  }, [])

  return (
    <div>
      {/* <InfoCard /> */}
      <Breadcrumbs
        items={[
          { label: "All Loans", path: "/leads-assesment" },
          { label: "LD-0001" },
        ]}
      />
      <UserHeader lead={{ ...lead, stage: "closed", status: "Closed" }} data={loanData} />
      <LoanWrapper />
    </div>
  );
};

export default LoanManagement;
