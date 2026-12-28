import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Table from "../../components/Table";
import Icon from "../../components/utils/Icon";
import { GetAllApplications } from "../../api/application";
import { useAuthData } from "../../context/authContext";

const DisbursementList = () => {
  const [disbursementData, setDisbursementData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [searchText, setSearchText] = useState("");

  const { authData } = useAuthData()

  const fetchDisbursementLeads = async () => {
    try {
      const response = await GetAllApplications({
        role_id: authData?.role_id,
        login_user: authData?.user_id,
        step_status: "7",
        page_number: page,
        page_size: perPage,
        search_text: searchText,
      });

      if (!response?.status || !Array.isArray(response?.data)) {
        throw new Error(response?.message || "Failed to fetch disbursement leads.");
      }

      setDisbursementData(
        response.data.map((item, i) => ({
          index: i + 1,
          ...item
        })),
      );
    } catch (fetchError) {
      console.error("Error fetching disbursement leads:", fetchError);
      setError(
        fetchError?.response?.data?.message ||
        fetchError?.message ||
        "Something went wrong while fetching disbursement leads.",
      );
      setDisbursementData([]);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchDisbursementLeads()
  }, [page, perPage, searchText]);

  const columns = [
    {
      name: "Action",
      // center: true,
      cell: (row) => (
        <Link
          to={`/disbursement-detail`}
          state={{
            lead: row.raw,
            pera: {
              customerId: row.customer_id,
              applicationId: row.application_id,
            },
          }}
          className={`p-1.5 px-2 rounded-sm text-xs font-medium bg-primary flex w-fit gap-1 text-white items-center`}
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
      name: "Customer ID",
      selector: (row) => row.customer_id,
      sortable: true,
    },
    {
      name: "Customer Name",
      selector: (row) => row.full_name,
      sortable: true,
    },
    {
      name: "Creted Date",
      selector: (row) => row.created_date || "-",
      sortable: true,
    },
    {
      name: "Creted By",
      selector: (row) => row.create_by || "-",
      sortable: true,
    },
    {
      name: "Updated Date",
      selector: (row) => row.updated_date || "-",
      sortable: true,
    },
    {
      name: "Updated By",
      selector: (row) => row.updated_by || "-",
      sortable: true,
    },
  ];

  return (
    <>
      <div className="flex-1">
        {/* header */}
        <div className="flex justify-between py-0 px-4">
          <div className="text-md font-medium self-center">
            Disbursement List
          </div>
        </div>

        {/* {error && !loading && (
          <div role="alert" className="px-4 py-2 mt-3 text-sm text-red-600">
            {error}
          </div>
        )} */}

        {/* Table data */}
        <div className="">
          <Table data={disbursementData} columns={columns} progressPending={loading}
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
      </div>
    </>
  );
};

export default DisbursementList;
