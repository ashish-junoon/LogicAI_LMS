import React, { useEffect, useState } from "react";
import Icon from "../../components/utils/Icon";
import Table from "../../components/Table";
import Modal from "../../components/utils/Modal";
import TextInput from "../../components/fields/TextInput";
import DateInput from "../../components/fields/DateInput";
import SelectInput from "../../components/fields/SelectInput";
import TogleInput from "../../components/fields/TogleInput";
import Button from "../../components/utils/Button";
import {
  CreateBusinessTrade,
  GetAllBusinessTrades,
  UpdateBusinessTrade,
} from "../../api/mastersApi";
import { toast } from "react-toastify";
import Loader from "../../components/utils/Loader";
import { useFormik } from "formik";
import * as Yup from 'yup';
import { useAuthData } from "../../context/authContext";

const BusinessTradesMaster = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [BusinessTrades, setBusinessTrades] = useState();
  const [isLoading, setIsLoading] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editingBusinessId, setEditingBusinessId] = useState(null);

  const { authData } = useAuthData()

  //? FETCHING ALL BRANCH LIST
  const fetchAllBranches = async () => {
    try {
      setIsLoading(true);
      const response = await GetAllBusinessTrades();
      const transformedData = response.data?.map((d, i) => {
        return { ...d, sn: i + 1 };
      });
      setBusinessTrades(transformedData);
    } catch (error) {
      toast.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  //? TO ADD BRANCH
  const handleAddBranch = () => {
    setIsEdit(false);
    setEditingBusinessId(null);
    // businessTradeFormik.resetForm();
    businessTradeFormik.resetForm({
      values: { ...businessTradeFormik.initialValues, index: BusinessTrades?.length + 1 },
    });
    setIsModalOpen(true);
  };

  //? TO EDIT BRANCH
  const handleEditBranch = (branch) => {
    setIsEdit(true);
    setEditingBusinessId(branch.id);

    businessTradeFormik.setValues({
      // index: branch.sn ?? "",
      index: branch.display_index ?? "",
      business_trade: branch.business_trade || "",
      is_active: branch.is_active,
    });
    setIsModalOpen(true);
  };

  //? TO TOGGLE BUSINESS TRADE STATUS
  const handleToggleStatus = async (row) => {
    const nextStatus = !row.is_active;

    // Optimistic update
    setBusinessTrades((prev) =>
      prev.map((branch) =>
        branch.id !== row.id ? branch : { ...branch, is_active: nextStatus },
      ),
    );

    try {
      const req = {
        id: row.id,
        display_index: Number(row.display_index) || 0,   // was: Number(row.sn) || 0
        business_trade: row.business_trade,
        is_active: nextStatus,
        created_by: authData?.user_id,
      };

      const response = await UpdateBusinessTrade(req);

      if (!response?.status) {
        // Revert on failure
        setBusinessTrades((prev) =>
          prev.map((branch) =>
            branch.id !== row.id ? branch : { ...branch, is_active: row.is_active },
          ),
        );
        toast.info(response?.msg || "Unable to update status!");
      } else {
        toast.success(response?.msg || "Status updated successfully!");
      }
    } catch (error) {
      // Revert on error
      setBusinessTrades((prev) =>
        prev.map((branch) =>
          branch.id !== row.id ? branch : { ...branch, is_active: row.is_active },
        ),
      );
      toast.error(
        error?.response?.data?.title ||
        error?.response?.data?.errors?.request?.[0] ||
        error?.message ||
        "Something went wrong!",
      );
    }
  };

  //? FORMIK FUNCTION TO ADD/EDIT BRANCH DATA
  const businessTradeFormik = useFormik({
    initialValues: {
      index: "",
      business_trade: "",
      is_active: "",
    },

    // enableReinitialize: true,

    validationSchema: Yup.object({
      index: Yup.number()
        .typeError("Index must be a number")
        .integer("Index must be a whole number")
        .min(1, "Index must be at least 1")
        .max(
          isEdit ? BusinessTrades?.length : BusinessTrades?.length + 1,
          `Index must be between 1 and ${isEdit ? BusinessTrades?.length : BusinessTrades?.length + 1}`
        )
        .required("Index is required"),

      business_trade: Yup.string()
        .trim()
        .required("Business trade name is required")
        .min(2, "Business trade must be at least 2 characters")
        .max(100, "Business trade cannot exceed 100 characters"),
    }),

    onSubmit: async (values, { resetForm }) => {
      try {
        const req = {
          display_index: Number(values.index),
          business_trade: values.business_trade,
          is_active: values.is_active == "true" ? true : false,
          created_by: authData?.user_id,
        };

        let response;

        if (isEdit) {
          response = await UpdateBusinessTrade({ id: editingBusinessId, ...req });
        } else {
          response = await CreateBusinessTrade(req);
        }

        if (response?.status) {
          fetchAllBranches();
          toast.success(
            response.msg ||
            (isEdit
              ? "Business Trade updated successfully!"
              : "Business Trade created successfully!"),
          );
          setIsModalOpen(false);
          resetForm();
          setIsEdit(false);
          setEditingBusinessId(null);
        } else {
          toast.info(
            response?.msg ||
            (isEdit ? "Unable to update Business Trade!" : "Unable to add Business Trade!"),
          );
        }
      } catch (error) {
        console.error(
          isEdit ? "Error in updating Business Trade" : "Error in creating Business Trade",
          error,
        );

        toast.error(
          error?.response?.data?.title ||
          error?.response?.data?.errors?.request?.[0] ||
          error?.message ||
          "Something went wrong!",
        );
      }
    },
  });

  const columns = [
    // {
    //   name: "#",
    //   selector: (row) => row.sn,
    //   sortable: true,
    //   width: "80px",
    // },
    {
      name: "Index",
      selector: (row) => row.display_index ?? "-",
      sortable: true,
      // center: true,
      // width: "120px",
    },
    {
      name: "Business Trade",
      selector: (row) => row.business_trade,
      sortable: true,
    },
    {
      name: "Action",
      // center: true,
      selector: (row) => (
        <div className="flex gap-5 cursor-pointer">
          <button onClick={() => handleEditBranch(row)}>
            <Icon name="FaEdit" size={18} color="black" />
          </button>
        </div>
      ),
    },
    {
      name: "Status",
      // center: true,a
      selector: (row) => (
        <TogleInput
          checked={row.is_active}
          onChange={() => handleToggleStatus(row)}
        />
      ),
    },
  ];

  useEffect(() => {
    fetchAllBranches();
  }, []);

  // if(isLoading){
  //   return <Loader />
  // }

  const ErrorText = ({ name }) =>
    businessTradeFormik.touched[name] && businessTradeFormik.errors[name] ? (
      <p className="mt-1 text-xs text-red-500">{businessTradeFormik.errors[name]}</p>
    ) : null;


  return (
    <>
      <div className="flex-1">
        {/* Header */}
        <div className="flex justify-between items-center p-0 px-4">
          <div className="text-md font-medium self-center">All Business Trade</div>

          <button
            onClick={() => handleAddBranch()}
            className="text-sm py-1.5 px-3 rounded-sm bg-primary hover:bg-primary/90 text-white flex justify-between gap-3 cursor-pointer"
          >
            Add Business Trade
          </button>
        </div>

        {/* Table */}
        <Table data={BusinessTrades} columns={columns} />
      </div>

      {/* Add Branch Modal */}
      <Modal
        title={isEdit ? "Update Business Trade" : "Add Business Trade"}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      >
        <form onSubmit={businessTradeFormik.handleSubmit}>
          <div className="grid grid-cols-2 gap-3 mt-6">
            <div>
              <TextInput
                label="Index"
                name="index"
                type="number"
                step="1"
                placeholder="Enter index"
                value={businessTradeFormik.values.index}
                onChange={businessTradeFormik.handleChange}
                onBlur={businessTradeFormik.handleBlur}
              />
              <ErrorText name="index" />
            </div>

            <div>
              <TextInput
                label="Business Trade"
                name={"business_trade"}
                value={businessTradeFormik.values.business_trade}
                onChange={businessTradeFormik.handleChange}
                onBlur={businessTradeFormik.handleBlur}
                placeholder="Enter Business name"
              />
              <ErrorText name='business_trade' />
            </div>

            <SelectInput
              label="Status"
              placeholder="Select status"
              name={"is_active"}
              value={businessTradeFormik.values.is_active}
              onChange={businessTradeFormik.handleChange}
              onBlur={businessTradeFormik.handleBlur}
              options={[
                { label: "Active", value: true },
                { label: "Deactive", value: false },
              ]}
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-2 mt-5">
            <Button
              btnName="Cancel"
              onClick={() => setIsModalOpen(false)}
              style="border text-sm border-gray-200 hover:bg-gray-100"
            />

            <Button
              btnName="Submit"
              type={"submit"}
              style="bg-primary text-sm text-white hover:bg-primary/90"
            />
          </div>
        </form>
      </Modal>
    </>
  );
};

export default BusinessTradesMaster;
