import React, { useEffect, useState } from "react";
import Icon from "../../components/utils/Icon";
import Table from "../../components/Table";
import Modal from "../../components/utils/Modal";
import TextInput from "../../components/fields/TextInput";
import SelectInput from "../../components/fields/SelectInput";
import TogleInput from "../../components/fields/TogleInput";
import Button from "../../components/utils/Button";
import {
  GetAllFinancialYears,
  CreateFinancialYears,
  UpdateFinancialYears,
} from "../../api/mastersApi";
import { toast } from "react-toastify";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useAuthData } from "../../context/authContext";

const FinantialYears = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [financialYears, setFinancialYears] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const [isEdit, setIsEdit] = useState(false);
  const [editingFinancialYearId, setEditingFinancialYearId] = useState(null);

  const { authData } = useAuthData();

  // =========================================================
  // FETCH ALL FINANCIAL YEARS
  // =========================================================
  const fetchAllFinancialYears = async () => {
    try {
      setIsLoading(true);

      const response = await GetAllFinancialYears();

      const transformedData =
        response?.data?.map((item, index) => ({
          ...item,
          sn: index + 1,
        })) || [];

      setFinancialYears(transformedData);
    } catch (error) {
      console.error("Error fetching financial years:", error);

      toast.error(
        error?.response?.data?.title ||
          error?.response?.data?.errors?.request?.[0] ||
          error?.message ||
          "Failed to fetch financial years!"
      );
    } finally {
      setIsLoading(false);
    }
  };

  // =========================================================
  // FORMIK
  // =========================================================
  const financialYearFormik = useFormik({
    initialValues: {
      index: "",
      financial_years: "",
      start_date: "",
      end_date: "",
      is_active: true,
    },

    // enableReinitialize: true,

    validationSchema: Yup.object({
      index: Yup.number()
        .typeError("Index must be a number")
        .integer("Index must be a whole number")
        .min(1, "Index must be at least 1")
        .max(
          isEdit
            ? financialYears?.length
            : financialYears?.length + 1,
          `Index must be between 1 and ${
            isEdit
              ? financialYears?.length
              : financialYears?.length + 1
          }`
        )
        .required("Index is required"),

      financial_years: Yup.string()
        .trim()
        .required("Financial year is required")
        .matches(
          /^\d{4}-\d{4}$/,
          "Financial year must be in the format YYYY-YYYY"
        ),

      start_date: Yup.date()
        .required("Start date is required")
        .typeError("Enter a valid start date"),

      end_date: Yup.date()
        .required("End date is required")
        .typeError("Enter a valid end date")
        .min(
          Yup.ref("start_date"),
          "End date must be after start date"
        ),
    }),

    onSubmit: async (values, { resetForm }) => {
      try {
        const req = {
          display_index: Number(values.index),
          financial_years: values.financial_years.trim(),
          start_date: values.start_date,
          end_date: values.end_date,
          is_active: values.is_active,
          created_by: authData?.user_id,
        };

        let response;

        if (isEdit) {
          response = await UpdateFinancialYears({
            id: editingFinancialYearId,
            ...req,
          });
        } else {
          response = await CreateFinancialYears(req);
        }

        if (response?.status) {
          await fetchAllFinancialYears();

          toast.success(
            response?.message ||
              (isEdit
                ? "Financial year updated successfully!"
                : "Financial year created successfully!")
          );

          closeModal();
          resetForm();
        } else {
          toast.info(
            response?.message ||
              (isEdit
                ? "Unable to update financial year!"
                : "Unable to create financial year!")
          );
        }
      } catch (error) {
        console.error(
          isEdit
            ? "Error updating financial year:"
            : "Error creating financial year:",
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
  // ADD FINANCIAL YEAR
  // =========================================================
  const handleAddFinancialYear = () => {
    setIsEdit(false);
    setEditingFinancialYearId(null);

    financialYearFormik.resetForm({
      values: {
        ...financialYearFormik.initialValues,
        index: financialYears?.length + 1,
      },
    });

    setIsModalOpen(true);
  };

  // =========================================================
  // EDIT FINANCIAL YEAR
  // =========================================================
  const handleEditFinancialYear = (row) => {
    setIsEdit(true);
    setEditingFinancialYearId(row?.id);

    financialYearFormik.setValues({
      index: row?.display_index ?? "",
      financial_years: row?.financial_years || "",
      start_date: row?.start_date?.split("T")[0] || "",
      end_date: row?.end_date?.split("T")[0] || "",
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
    setFinancialYears((prev) =>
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
        financial_years: row?.financial_years,
        start_date: row?.start_date,
        end_date: row?.end_date,
        is_active: nextStatus,
        created_by: authData?.user_id,
      };

      const response = await UpdateFinancialYear(req);

      if (response?.status) {
        toast.success(
          response?.message ||
            "Financial year status updated successfully!"
        );
      } else {
        // Revert
        setFinancialYears((prev) =>
          prev.map((item) =>
            item.id === row?.id
              ? { ...item, is_active: row?.is_active }
              : item
          )
        );

        toast.info(
          response?.message ||
            "Unable to update financial year status!"
        );
      }
    } catch (error) {
      // Revert
      setFinancialYears((prev) =>
        prev.map((item) =>
          item.id === row?.id
            ? { ...item, is_active: row?.is_active }
            : item
        )
      );

      console.error("Error updating financial year status:", error);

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
    setEditingFinancialYearId(null);

    financialYearFormik.resetForm({
      values: { ...financialYearFormik.initialValues },
    });
  };

  // =========================================================
  // TABLE COLUMNS
  // =========================================================
  const columns = [
    // {
    //   name: "#",
    //   selector: (row) => row?.sn,
    //   sortable: true,
    //   width: "60px",
    //   center: true,
    // },
    
    {
      name: "Index",
      selector: (row) => row?.display_index ?? "-",
      sortable: true,
      center: true,
      width: "120px",
    },
    {
      name: "Financial Year",
      selector: (row) => row?.financial_years || "-",
      sortable: true,
    },
    {
      name: "Start Date",
      selector: (row) => row?.start_date?.split("T")[0] || "-",
      sortable: true,
      center: true,
      width: "130px",
    },
    {
      name: "End Date",
      selector: (row) => row?.end_date?.split("T")[0] || "-",
      sortable: true,
      center: true,
      width: "130px",
    },
    {
      name: "Action",
      center: true,
      width: "100px",
      selector: (row) => (
        <div className="flex gap-5">
          <button
            type="button"
            onClick={() => handleEditFinancialYear(row)}
          >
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
    fetchAllFinancialYears();
  }, []);

  return (
    <>
      <div className="flex-1">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-0">
          <h2 className="text-md font-medium self-center">Financial Years</h2>

          <button
            onClick={handleAddFinancialYear}
            className="flex items-center gap-2 p-1.5 px-3 rounded-sm bg-primary hover:bg-primary/90 cursor-pointer text-sm font-medium text-white"
          >
            Add Financial Year
          </button>
        </div>

        {/* Table */}
        <Table
          data={financialYears}
          columns={columns}
          loading={isLoading}
        />
      </div>

      <Modal
        title={isEdit ? "Update Financial Year" : "Add Financial Year"}
        isOpen={isModalOpen}
        onClose={closeModal}
      >
        <form onSubmit={financialYearFormik.handleSubmit}>
          <div className="mt-6 grid grid-cols-2 gap-4">
            <div>
              <TextInput
                label="Index"
                name="index"
                type="number"
                step="1"
                placeholder="Enter index"
                value={financialYearFormik.values.index}
                onChange={financialYearFormik.handleChange}
                onBlur={financialYearFormik.handleBlur}
              />

              {financialYearFormik.touched.index &&
                financialYearFormik.errors.index && (
                  <p className="mt-1 text-xs text-red-500">
                    {financialYearFormik.errors.index}
                  </p>
                )}
            </div>

            <div>
              <TextInput
                label="Financial Year"
                name="financial_years"
                placeholder="2025-2026"
                value={financialYearFormik.values.financial_years}
                onChange={financialYearFormik.handleChange}
                onBlur={financialYearFormik.handleBlur}
              />

              {financialYearFormik.touched.financial_years &&
                financialYearFormik.errors.financial_years && (
                  <p className="mt-1 text-xs text-red-500">
                    {financialYearFormik.errors.financial_years}
                  </p>
                )}
            </div>

            <div>
              <TextInput
                label="Start Date"
                name="start_date"
                type="date"
                value={financialYearFormik.values.start_date}
                onChange={financialYearFormik.handleChange}
                onBlur={financialYearFormik.handleBlur}
              />

              {financialYearFormik.touched.start_date &&
                financialYearFormik.errors.start_date && (
                  <p className="mt-1 text-xs text-red-500">
                    {financialYearFormik.errors.start_date}
                  </p>
                )}
            </div>

            <div>
              <TextInput
                label="End Date"
                name="end_date"
                type="date"
                value={financialYearFormik.values.end_date}
                onChange={financialYearFormik.handleChange}
                onBlur={financialYearFormik.handleBlur}
              />

              {financialYearFormik.touched.end_date &&
                financialYearFormik.errors.end_date && (
                  <p className="mt-1 text-xs text-red-500">
                    {financialYearFormik.errors.end_date}
                  </p>
                )}
            </div>

            <div>
              <SelectInput
                label="Status"
                placeholder="Select status"
                name="is_active"
                value={financialYearFormik.values.is_active}
                onChange={financialYearFormik.handleChange}
                onBlur={financialYearFormik.handleBlur}
                options={[
                  { label: "Active", value: true },
                  { label: "Deactive", value: false },
                ]}
              />

              {financialYearFormik.touched.is_active &&
                financialYearFormik.errors.is_active && (
                  <p className="mt-1 text-xs text-red-500">
                    {financialYearFormik.errors.is_active}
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
                financialYearFormik.isSubmitting
              }
              style="bg-primary text-white hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>
        </form>
      </Modal>
    </>
  );
};

export default FinantialYears;