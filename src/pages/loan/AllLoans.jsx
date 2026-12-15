import React, { useEffect, useState } from "react";
import Icon from "../../components/utils/Icon";
import { IoPerson } from "react-icons/io5";
import DataTable from "react-data-table-component";
import { branchData, allLoansData } from "../../content/masterData";
import Table from "../../components/Table";
import Modal from "../../components/utils/Modal";
import TextInput from "../../components/fields/TextInput";
import { Link, useNavigate } from "react-router-dom";
import { GetActiveLoans } from "../../api/loan";

const AllLoans = () => {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchLoans = async () => {
      setLoading(true);
      try {
        const res = await GetActiveLoans({
          "search_text": "",
          "from_date": "",
          "to_date": "",
          "page_number": 0,
          "page_size": 0
        });

        if (!res?.status) {
          toast.info(res?.message || "Unable to fetch active loans.");
          return;
        }

        setLoans(res?.data || []);
      } catch (err) {
        console.error("Active loans fetch error:", err);
        showValidationError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchLoans();
  }, []);

  const columns = [
    {
      name: "Loan ID",
      selector: (row) => row.loan_id,
      sortable: true,
    },
    // {
    //   name: "Customer Name",
    //   selector: (row) => row.customerName,
    //   sortable: true,
    // },
    {
      name: "Customer ID",
      selector: (row) => row.customer_id,
      sortable: true,
    },
    {
      name: "Application ID",
      selector: (row) => row.application_id,
      sortable: true,
    },
    {
      name: "Full Name",
      selector: (row) => row.full_name ?? "-",
      sortable: true,
    },
    {
      name: "Mobile",
      selector: (row) => row.business_owner_mobile_no ?? "-",
      sortable: true,
    },
    {
      name: "Disbursement Amt",
      selector: (row) => row.disbursement_amount ? `₹${row.disbursement_amount}`: "-",
      sortable: true,
    },
    {
      name: "Mode",
      selector: (row) => row.payment_mode ?? "-",
      sortable: true,
    },
    // {
    //   name: "Loan Amount",
    //   selector: (row) => `₹${row.loanAmount.toLocaleString()}`,
    //   sortable: true,
    //   right: true,
    // },
    {
      name: "Status",
      selector: (row) => row.loan_status,
      sortable: true,
      center: true,
      cell: (row) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${row.loan_status === "Approved"
            ? "bg-green-100 text-green-700"
            : row.loan_status === "Pending"
              ? "bg-yellow-100 text-yellow-700"
              : row.loan_status === "Rejected"
                ? "bg-red-100 text-red-700"
                : row.loan_status === "Disbursed"
                  ? "bg-blue-100 text-blue-700"
                  : row.loan_status === "Closed"
                    ? "bg-gray-100 text-gray-700"
                    : "bg-orange-100 text-orange-700"
            }`}
        >
          {row.loan_status}
        </span>
      ),
    },
    {
      name: "Actions",
      selector: (row) => row.status,
      sortable: true,
      center: true,
      cell: (row) => (
        <Link
          to="/loan-detail"
          state={{
            lead: row?.raw,
            pera: {
              customerId: row?.customer_id,
              applicationId: row?.application_id,
            },
          }}
          className={`p-1.5 px-2 rounded-sm text-xs font-medium bg-primary flex gap-1 text-white items-center`}
        >
          <Icon name="FaRegEye" size={15} color={"white"} />
          View
        </Link>
      ),
    },
  ];

  return (
    <>
      <div className="flex-1">
        {/* header  */}
        <div className="flex justify-between py-0 px-4">
          <div className="text-md font-medium self-center">All Loans</div>
        </div>

        {/* table data */}
        <Table data={loans} columns={columns} />
      </div>
    </>
  );
};

export default AllLoans;
