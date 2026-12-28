import React, { useState, useEffect } from "react";
import Icon from "../../components/utils/Icon";
import { IoPerson } from "react-icons/io5";
import DataTable from "react-data-table-component";
import {
  branchData,
  allLoansData,
  PendingLeadsData,
  NewLeadsData,
  // GetAllCustomerDetails,
} from "../../content/masterData"; // adjust path as needed
import Table from "../../components/Table";
import Modal from "../../components/utils/Modal";
import TextInput from "../../components/fields/TextInput";
import { Link, useNavigate } from "react-router-dom";
import { GetAllApplications } from "../../api/application";
import { useAuthData } from "../../context/authContext";
import { formatDate } from "../../components/utils/common";

const CreditLeads = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [searchText, setSearchText] = useState("");
  const navigate = useNavigate();

  const { authData } = useAuthData()

  // Ordered list of steps used to derive the "Pending Step"
  // const STEP_CHECKS = [
  //   { key: "is_cibil_fatched", label: "CIBIL" },
  //   { key: "survey_is_completed", label: "Survey" },
  //   { key: "persoanl_kyc_is_completed", label: "Personal KYC" },
  //   { key: "address_is_completed", label: "Address" },
  //   { key: "bank_is_completed", label: "Bank" },
  //   { key: "coborrower_is_completed", label: "Co-borrower" },
  //   { key: "cashflow_is_completed", label: "Cashflow" },
  //   { key: "loaninfo_is_completed", label: "Loan Info" },
  //   { key: "document_is_completed", label: "Document" },
  // ];

  // const getPendingStep = (row) => {
  //   const pendingSteps = STEP_CHECKS
  //     .filter((step) => row[step.key] === false)
  //     .map((step) => step.label);

  //   return pendingSteps.length ? pendingSteps.at(-1) : "Completed";
  // };

  const fetchLeads = async () => {
    try {
      setLoading(true);
      setError(null);

      const requestBody = {
        role_id: authData?.role_id,
        login_user: authData?.user_id,
        step_status: "5",
        page_number: page,
        page_size: perPage,
        search_text: searchText,
      };

      const response = await GetAllApplications(requestBody);

      if (response?.status && Array.isArray(response.data)) {
        const formatted = response.data.map((item, i) => ({
          index: i + 1,
          ...item,
        }));
        setLeads(formatted);
      } else {
        setLeads([]);
        // setError(response?.message || "Failed to fetch leads.");
      }
    } catch (err) {
      console.error("Error fetching leads:", err);
      setError(err?.response?.data?.message ||
        err?.message || "Something went wrong while fetching leads.");
      setLeads([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [page, perPage, searchText]);

  const columns = [
    {
      name: "Actions",
      selector: (row) => row.status,
      sortable: true,
      center: true,
      cell: (row) => (
        <Link
          to={`/credit-detail`}
          state={{
            lead: row.raw,
            pera: {
              customerId: row.customer_id,
              applicationId: row.application_id,
            },
          }}  // pass full record to detail page
          className="p-1.5 px-2 rounded-sm text-xs font-medium bg-primary flex gap-1 text-white items-center"
        >
          <Icon name="FaRegEye" size={15} color={"white"} />
          View
        </Link>
      ),
    },
    {
      name: "Application ID",
      selector: (row) => row.application_id,
      sortable: true,
    },
    {
      name: "Application ID",
      selector: (row) => row.customer_id,
      sortable: true,
    },
    {
      name: "Name",
      selector: (row) => row.full_name,
      sortable: true,
    },
    // {
    //   name: "Phone",
    //   selector: (row) => row.phone,
    //   sortable: true,
    // },
    {
      name: "Branch",
      selector: (row) => row.branch_name,
      width: '200px',
      sortable: true,
      width: '200px'
    },
    // {
    //   name: "Loan Type",
    //   selector: (row) => row.loanType,
    //   sortable: true,
    // },
    // {
    //   name: "Sanction Amount",
    //   selector: (row) =>
    //     typeof row.sanctionAmount === "number"
    //       ? `₹${row.sanctionAmount.toLocaleString()}`
    //       : row.sanctionAmount,
    //   sortable: true,
    // },
    // {
    //   name: "Pending Step",
    //   selector: (row) => row.pendingStep,
    //   sortable: true,
    // },
    {
      name: "Created Date",
      selector: (row) => row.created_date,
      sortable: true,
    },
    {
      name: "Created By",
      selector: (row) => row.create_by,
      sortable: true,
    },
    {
      name: "Updated Date",
      selector: (row) => row.updated_date,
      sortable: true,
    },
    {
      name: "Updated By",
      selector: (row) => row.updated_by,
      sortable: true,
    },

  ];

  return (
    <>
      <div className="flex-1">
        {/* header */}
        <div className="flex justify-between py-0 px-4">
          <div className="text-md font-medium self-center">
            Credit &amp; Analysis
          </div>
          <button
            onClick={fetchLeads}
            disabled={loading}
            className="text-sm px-3 py-1 rounded border border-gray-300 hover:bg-gray-100 disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* error state */}
        {error && !loading && (
          <div className="px-4 py-2 mt-3 text-sm text-red-600">{error}</div>
        )}

        {/* table data */}
        <Table data={leads} columns={columns} progressPending={loading}
          serverSideSearch={true}
          onChangePage={(page) => {
            setPage(page);
          }}
          onChangeRowsPerPage={(perPage) => {
            setPerPage(perPage);
          }}
          onSearchChange={setSearchText}
          searchText={searchText}
        />
      </div>
    </>
  );
};

export default CreditLeads;