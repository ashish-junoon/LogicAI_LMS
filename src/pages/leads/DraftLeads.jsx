import { useEffect, useState } from "react";
import Table from "../../components/Table";
import { CustomerDetails, GetAllApplications } from "../../api/application";
import { useAuthData } from "../../context/authContext";
import Button from "../../components/utils/Button";
import Icon from "../../components/utils/Icon";
import { toast } from "react-toastify";
import CustomerOverview from "../../components/lead/CustomerOverview";
import { formatDate, LeadStatusBadge } from "../../components/utils/common";
// import { GetAllCustomerDetails } from "../../content/masterData"; // adjust import path as needed

const DraftLeads = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [CustomerDetailsData, setCustomerDetails] = useState(null);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [searchText, setSearchText] = useState("");
  const { authData } = useAuthData();

  const STEPFINDER = {
    1: "DRAFT",
    2: "PRE PD",
    3: "PD",
    4: "LMS NEW LEADS",
    5: "CREDIT ANALYSIS",
    6: "TELECALLING & BOOKINGS",
    7: "DISBURSEMENT",
    8: "REJECTED",
  };

  // Ordered list of steps used to derive the "Pending Step"
  const STEP_CHECKS = [
    { key: "is_cibil_fatched", label: "CIBIL" },
    { key: "survey_is_completed", label: "Survey" },
    { key: "persoanl_kyc_is_completed", label: "Personal KYC" },
    { key: "address_is_completed", label: "Address" },
    { key: "bank_is_completed", label: "Bank" },
    { key: "coborrower_is_completed", label: "Co-borrower" },
    { key: "cashflow_is_completed", label: "Cashflow" },
    { key: "loaninfo_is_completed", label: "Loan Info" },
    { key: "document_is_completed", label: "Document" },
  ];

  // const getPendingStep = (row) => {
  //   const pendingSteps = STEP_CHECKS.filter(
  //     (step) => row[step.key] === false,
  //   ).map((step) => step.label);

  //   return pendingSteps.length ? pendingSteps.at(-1) : "Completed";
  // };

  const fetchLeads = async () => {
    try {
      setLoading(true);
      setError(null);

      const requestBody = {
        role_id: authData?.role_id,
        login_user: authData?.user_id,
        step_status: "1,2,3",
        page_number: page,
        page_size: perPage,
        search_text: searchText,
      };

      const response = await GetAllApplications(requestBody);

      if (response?.status && Array.isArray(response.data)) {
        const formatted = response.data.map((item, idx) => ({
          index: idx + 1,
          ...item
        }));

        setLeads(formatted);
      } else {
        setLeads([]);
        setError(response?.message || "Failed to fetch leads.");
      }
    } catch (err) {
      console.error("Error fetching leads:", err);
      setError(err?.message || "Something went wrong while fetching leads.");
      setLeads([]);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (data) => {
    const applicationId = data?.application_id;
    const customerId = data?.customer_id;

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

      setCustomerDetails(response.data);
      console.log(response);

    } catch (fetchError) {
      console.error("Error fetching lead details:", fetchError);
      toast.error(fetchError.message || fetchError.response.message)
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [page, perPage, searchText]);

  const columns = [
    {
      name: "S. No",
      selector: (row) => row.index,
      sortable: true,
      width: "100px",
    },
    {
      name: "Actions",
      selector: (row) => row.step_status,
      sortable: true,
      center: true,
      cell: (row) => (
        <Button
          onClick={() => handleViewDetails(row)}
          style="p-0.5 px-1 rounded-sm text-xs font-medium bg-primary flex gap-1 text-white items-center"
        >
          <Icon name="FaRegFolderOpen" size={13} color="white" />
          {/* View */}
        </Button>
      ),
    },
    {
      name: "Customer ID",
      selector: (row) => row.customer_id,
      sortable: true,
    },
    {
      name: "Application ID",
      selector: (row) => row.application_id,
      sortable: true,
      width: "150px",
    },
    {
      name: "Name",
      selector: (row) => row.full_name || row.business_owner_name,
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
      sortable: true,
      width: "200px",
    },
    {
      name: "Step Status",
      width: "200px",
      selector: (row) => row.step_status,
      cell: (row) => <LeadStatusBadge status={STEPFINDER[row.step_status]} />,
      sortable: true,
    },
    {
      name: "Created Date",
      width: "150px",
      selector: (row) => row.created_date,
      sortable: true,
    },
    {
      name: "Created By",
      width: "150px",
      selector: (row) => row.create_by,
      sortable: true,
    },
    {
      name: "Updated Date",
      width: "150px",
      selector: (row) => row.updated_date,
      sortable: true,
    },
    {
      name: "Updated By",
      width: "150px",
      selector: (row) => row.updated_by,
      sortable: true,
    },
  ];

  if (CustomerDetailsData) {
    return <CustomerOverview data={CustomerDetailsData} onClose={() => setCustomerDetails(null)} />
  }

  return (
    <>
      <div className="flex-1">
        {/* header */}
        <div className="flex justify-between py-0 px-4">
          <div>
            <p className="text-xl font-medium self-center">Draft Leads</p>
            <p className="text-sm text-gray-500">
              Applications started but not yet submitted for review
            </p>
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

export default DraftLeads;
