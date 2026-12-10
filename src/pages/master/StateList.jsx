import React, { useEffect, useState } from "react";
import Icon from "../../components/utils/Icon";
import { IoMap, IoTrashBin } from "react-icons/io5";
import Table from "../../components/Table";
import Modal from "../../components/utils/Modal";
import TextInput from "../../components/fields/TextInput";
import SelectInput from "../../components/fields/SelectInput";
import TogleInput from "../../components/fields/TogleInput";
import Button from "../../components/utils/Button";
import {
  GetAllState,
  CreateState,
  UpdateState,
  GetAllCountry,
} from "../../api/mastersApi";
import { toast } from "react-toastify";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useAuthData } from "../../context/authContext";

const StateList = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [states, setStates] = useState([]);
  const [countries, setCountries] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const [isEdit, setIsEdit] = useState(false);
  const [editingStateId, setEditingStateId] = useState(null);

  const { authData } = useAuthData();

  // =========================================================
  // FETCH ALL STATES
  // =========================================================
  const fetchAllStates = async () => {
    try {
      setIsLoading(true);

      const response = await GetAllState();

      const transformedData =
        response?.data?.map((item, index) => ({
          ...item,
          sn: index + 1,
        })) || [];

      setStates(transformedData);
    } catch (error) {
      console.error("Error fetching states:", error);

      toast.error(
        error?.response?.data?.title ||
          error?.response?.data?.errors?.request?.[0] ||
          error?.message ||
          "Failed to fetch states!"
      );
    } finally {
      setIsLoading(false);
    }
  };

  // =========================================================
  // FETCH ALL COUNTRIES (for the dropdown)
  // =========================================================
  const fetchAllCountries = async () => {
    try {
      const response = await GetAllCountry();

      if (response?.status) {
        const activeCountries =
          response?.data?.filter((item) => item?.is_active) || [];

        setCountries(activeCountries);
      }
    } catch (error) {
      console.error("Error fetching countries:", error);

      toast.error(
        error?.response?.data?.title ||
          error?.response?.data?.errors?.request?.[0] ||
          error?.message ||
          "Failed to fetch countries!"
      );
    }
  };

  // =========================================================
  // FORMIK
  // =========================================================
  const stateFormik = useFormik({
    initialValues: {
      index: "",
      state_name: "",
      state_code: "",
      country_id: "",
      is_active: true,
    },

    // enableReinitialize: true,

    validationSchema: Yup.object({
      index: Yup.number()
        .typeError("Index must be a number")
        .integer("Index must be a whole number")
        .min(1, "Index must be at least 1")
        .max(
          isEdit ? states?.length : states?.length + 1,
          `Index must be between 1 and ${
            isEdit ? states?.length : states?.length + 1
          }`
        )
        .required("Index is required"),

      state_name: Yup.string()
        .trim()
        .required("State name is required")
        .min(2, "State name must be at least 2 characters")
        .max(100, "State name cannot exceed 100 characters"),

      state_code: Yup.string()
        .trim()
        .required("State code is required")
        .min(2, "State code must be at least 2 characters")
        .max(10, "State code cannot exceed 10 characters")
        .matches(
          /^[A-Za-z0-9]+$/,
          "State code must contain letters or digits only"
        ),

      country_id: Yup.number()
        .required("Please select a country")
        .moreThan(0, "Please select a valid country"),
    }),

    onSubmit: async (values, { resetForm }) => {
      try {
        const req = {
          display_index: Number(values.index),
          state_name: values.state_name.trim(),
          state_code: values.state_code.trim().toUpperCase(),
          country_id: Number(values.country_id),
          is_active: values.is_active,
          created_by: authData?.user_id,
        };

        let response;

        if (isEdit) {
          response = await UpdateState({
            id: editingStateId,
            ...req,
          });
        } else {
          response = await CreateState(req);
        }

        if (response?.status) {
          await fetchAllStates();

          toast.success(
            response?.message ||
              (isEdit
                ? "State updated successfully!"
                : "State created successfully!")
          );

          closeModal();
          resetForm();
        } else {
          toast.info(
            response?.message ||
              (isEdit
                ? "Unable to update state!"
                : "Unable to create state!")
          );
        }
      } catch (error) {
        console.error(
          isEdit ? "Error updating state:" : "Error creating state:",
          error
        );

        toast.error(
          error?.response?.data?.title ||
            error?.response?.data?.errors?.request?.[0] ||
            error?.message ||
            "Something went wrong!"
        );
      }
    },
  });

  // =========================================================
  // ADD STATE
  // =========================================================
  const handleAddState = () => {
    setIsEdit(false);
    setEditingStateId(null);

    stateFormik.resetForm({
      values: {
        ...stateFormik.initialValues,
        index: states?.length + 1,
      },
    });

    setIsModalOpen(true);
  };

  // =========================================================
  // EDIT STATE
  // =========================================================
  const handleEditState = (row) => {
    setIsEdit(true);
    setEditingStateId(row?.id);

    stateFormik.setValues({
      index: row?.display_index ?? "",
      state_name: row?.state_name || "",
      state_code: (row?.state_code || "").trim(),
      country_id: row?.country_id ?? "",
      is_active:
        typeof row?.is_active === "boolean" ? row.is_active : true,
    });

    setIsModalOpen(true);
  };

  // =========================================================
  // TOGGLE STATUS
  // =========================================================
  const handleToggleStatus = async (row) => {
    const nextStatus = !row?.is_active;

    // Optimistic update
    setStates((prev) =>
      prev.map((item) =>
        item.id === row?.id
          ? { ...item, is_active: nextStatus }
          : item
      )
    );

    try {
      const req = {
        id: row?.id,
        display_index: Number(row?.display_index) || 0,
        state_name: row?.state_name,
        state_code: (row?.state_code || "").trim(),
        country_id: row?.country_id,
        is_active: nextStatus,
        created_by: authData?.user_id,
      };

      const response = await UpdateState(req);

      if (response?.status) {
        toast.success(
          response?.message || "State status updated successfully!"
        );
      } else {
        // Revert
        setStates((prev) =>
          prev.map((item) =>
            item.id === row?.id
              ? { ...item, is_active: row?.is_active }
              : item
          )
        );

        toast.info(
          response?.message || "Unable to update state status!"
        );
      }
    } catch (error) {
      // Revert
      setStates((prev) =>
        prev.map((item) =>
          item.id === row?.id
            ? { ...item, is_active: row?.is_active }
            : item
        )
      );

      console.error("Error updating state status:", error);

      toast.error(
        error?.response?.data?.title ||
          error?.response?.data?.errors?.request?.[0] ||
          error?.message ||
          "Something went wrong!"
      );
    }
  };

  // =========================================================
  // CLOSE MODAL
  // =========================================================
  const closeModal = () => {
    setIsModalOpen(false);
    setIsEdit(false);
    setEditingStateId(null);

    stateFormik.resetForm({
      values: { ...stateFormik.initialValues },
    });
  };

  // =========================================================
  // RESOLVE COUNTRY NAME
  // =========================================================
  const getCountryName = (id) =>
    countries.find((c) => c.id === Number(id))?.country_name || "-";

  // =========================================================
  // TABLE COLUMNS
  // =========================================================
  const columns = [
    // {
    //   name: "#",
    //   selector: (row, i) => i + 1,
    //   sortable: true,
    //   width: 60,
    //   center: true,
    // },
    
    {
      name: "Index",
      selector: (row) => row?.display_index ?? "-",
      sortable: true,
      center: true,
      width: 120,
    },
    {
      name: "Country",
      selector: (row) => getCountryName(row?.country_id),
      sortable: true,
      width: 160,
    },
    {
      name: "State",
      selector: (row) => row?.state_name || "-",
      sortable: true,
      grow: 1,
    },
    {
      name: "State Code",
      selector: (row) => (row?.state_code || "").trim() || "-",
      sortable: true,
      center: true,
      width: 130,
    },
    {
      name: "Action",
      center: true,
      width: "100px",
      selector: (row) => (
        <div className="flex gap-5">
          <button type="button" onClick={() => handleEditState(row)}>
            <Icon name="FaEdit" size={18} color="black" />
          </button>
        </div>
      ),
    },
    {
      name: "Status",
      center: true,
      width: "100px",
      selector: (row) => (
        <TogleInput
          checked={row?.is_active}
          onChange={() => handleToggleStatus(row)}
        />
      ),
    },
  ];

  // =========================================================
  // FETCH ON LOAD
  // =========================================================
  useEffect(() => {
    fetchAllStates();
    fetchAllCountries();
  }, []);

  return (
    <>
      <div className="flex-1">
        {/* header  */}
        <div className="flex justify-between px-4">
          <div className="text-md font-medium self-center">State Master</div>
          <button
            onClick={handleAddState}
            className="flex items-center gap-2 p-1.5 px-3 rounded-sm bg-primary hover:bg-primary/90 cursor-pointer text-sm font-medium text-white"
          >
            {" "}
            New State <IoMap className="self-center" />
          </button>
        </div>

        {/* table data */}
        <Table data={states} columns={columns} loading={isLoading} />
      </div>

      <Modal
        title={isEdit ? "Update State" : "Add State"}
        // description={'Read-only asset return status for this offboarding employee.'}
        isOpen={isModalOpen}
        onClose={closeModal}
      >
        {/* content  */}
        <form onSubmit={stateFormik.handleSubmit}>
          <div className="grid grid-cols-2 gap-4 mt-6">
            <div>
              <TextInput
                label="Index"
                name="index"
                type="number"
                step="1"
                placeholder="Enter index"
                value={stateFormik.values.index}
                onChange={stateFormik.handleChange}
                onBlur={stateFormik.handleBlur}
              />

              {stateFormik.touched.index && stateFormik.errors.index && (
                <p className="mt-1 text-xs text-red-500">
                  {stateFormik.errors.index}
                </p>
              )}
            </div>

            <div>
              <SelectInput
                label="Country"
                name="country_id"
                placeholder="Select country"
                options={countries.map((item) => ({
                  value: item.id,
                  label: item.country_name,
                }))}
                value={stateFormik.values.country_id}
                onChange={(e) =>
                  stateFormik.setFieldValue(
                    "country_id",
                    e.target.value
                  )
                }
                onBlur={stateFormik.handleBlur}
              />

              {stateFormik.touched.country_id &&
                stateFormik.errors.country_id && (
                  <p className="mt-1 text-xs text-red-500">
                    {stateFormik.errors.country_id}
                  </p>
                )}
            </div>

            <div>
              <TextInput
                label="State Name"
                name="state_name"
                placeholder="Enter State Name"
                value={stateFormik.values.state_name}
                onChange={stateFormik.handleChange}
                onBlur={stateFormik.handleBlur}
              />

              {stateFormik.touched.state_name &&
                stateFormik.errors.state_name && (
                  <p className="mt-1 text-xs text-red-500">
                    {stateFormik.errors.state_name}
                  </p>
                )}
            </div>

            <div>
              <TextInput
                label="State Code"
                name="state_code"
                placeholder="Enter State Code"
                value={stateFormik.values.state_code}
                onChange={stateFormik.handleChange}
                onBlur={stateFormik.handleBlur}
              />

              {stateFormik.touched.state_code &&
                stateFormik.errors.state_code && (
                  <p className="mt-1 text-xs text-red-500">
                    {stateFormik.errors.state_code}
                  </p>
                )}
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-5">
            <Button
              btnName="Cancel"
              type="button"
              onClick={closeModal}
              style="border border-gray-200 hover:bg-gray-100"
            />
            <Button
              btnName={isEdit ? "Update" : "Submit"}
              type="submit"
              disabled={
                !stateFormik.isValid || stateFormik.isSubmitting
              }
              style="bg-primary text-white hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>
        </form>
      </Modal>
    </>
  );
};

export default StateList;