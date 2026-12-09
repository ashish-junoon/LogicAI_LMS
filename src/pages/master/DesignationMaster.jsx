import React, { useEffect, useState } from "react";
import Icon from "../../components/utils/Icon";
import Table from "../../components/Table";
import Modal from "../../components/utils/Modal";
import TextInput from "../../components/fields/TextInput";
import TogleInput from "../../components/fields/TogleInput";
import Button from "../../components/utils/Button";
import {
  GetAllDesignations,
  CreateDesignation,
  UpdateDesignation,
} from "../../api/mastersApi";
import { toast } from "react-toastify";
import { useFormik } from "formik";
import * as Yup from "yup";

const DesignationMaster = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [designations, setDesignations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const [isEdit, setIsEdit] = useState(false);
  const [editingDesignationId, setEditingDesignationId] =
    useState(null);

  // =========================================================
  // FETCH ALL DESIGNATIONS
  // =========================================================
  const fetchAllDesignations = async () => {
    try {
      setIsLoading(true);

      const response = await GetAllDesignations();

      const transformedData =
        response?.data?.map((item, index) => ({
          ...item,
          sn: index + 1,
        })) || [];

      setDesignations(transformedData);
    } catch (error) {
      console.error("Error fetching designations:", error);

      toast.error(
        error?.response?.data?.title ||
          error?.response?.data?.errors?.request?.[0] ||
          error?.message ||
          "Failed to fetch designations!"
      );
    } finally {
      setIsLoading(false);
    }
  };

  // =========================================================
  // FORMIK
  // =========================================================
  const designationFormik = useFormik({
    initialValues: {
      index: "",
      designation: "",
      is_active: true,
    },

    // enableReinitialize: true,

    validationSchema: Yup.object({
      index: Yup.number()
        .typeError("Index must be a number")
        .integer("Index must be a whole number")
        .min(1, "Index must be at least 1")
        .max(
          isEdit ? designations?.length : designations?.length + 1,
          `Index must be between 1 and ${
            isEdit ? designations?.length : designations?.length + 1
          }`
        )
        .required("Index is required"),

      designation: Yup.string()
        .trim()
        .required("Designation is required")
        .min(2, "Designation must be at least 2 characters")
        .max(100, "Designation cannot exceed 100 characters"),
    }),

    onSubmit: async (values, { resetForm }) => {
      try {
        const req = {
          display_index: Number(values.index),
          designation: values.designation.trim(),
          is_active: values.is_active,
        };

        let response;

        if (isEdit) {
          response = await UpdateDesignation({
            id: editingDesignationId,
            ...req,
          });
        } else {
          response = await CreateDesignation(req);
        }

        if (response?.status) {
          await fetchAllDesignations();

          toast.success(
            response?.message ||
              (isEdit
                ? "Designation updated successfully!"
                : "Designation created successfully!")
          );

          closeModal();
          resetForm();
        } else {
          toast.info(
            response?.message ||
              (isEdit
                ? "Unable to update designation!"
                : "Unable to create designation!")
          );
        }
      } catch (error) {
        console.error(
          isEdit
            ? "Error updating designation:"
            : "Error creating designation:",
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
  // ADD DESIGNATION
  // =========================================================
  const handleAddDesignation = () => {
    setIsEdit(false);
    setEditingDesignationId(null);

    designationFormik.resetForm({
      values: {
        ...designationFormik.initialValues,
        index: designations?.length + 1,
      },
    });

    setIsModalOpen(true);
  };

  // =========================================================
  // EDIT DESIGNATION
  // =========================================================
  const handleEditDesignation = (row) => {
    setIsEdit(true);
    setEditingDesignationId(row?.id);

    designationFormik.setValues({
      index: row.display_index ?? "",
      designation: row?.designation || "",
      is_active:
        typeof row?.is_active === "boolean"
          ? row.is_active
          : true,
    });

    setIsModalOpen(true);
  };

  // =========================================================
  // TOGGLE STATUS
  // =========================================================
  const handleToggleStatus = async (row) => {
    const nextStatus = !row?.is_active;

    // Optimistic update
    setDesignations((prev) =>
      prev.map((item) =>
        item.id === row?.id
          ? { ...item, is_active: nextStatus }
          : item
      )
    );

    try {
      const req = {
        display_index: Number(row.display_index) || 0,
        id: row?.id,
        designation: row?.designation,
        is_active: nextStatus,
      };

      const response = await UpdateDesignation(req);

      if (response?.status) {
        toast.success(
          response?.message ||
            "Designation status updated successfully!"
        );
      } else {
        // Revert
        setDesignations((prev) =>
          prev.map((item) =>
            item.id === row?.id
              ? { ...item, is_active: row?.is_active }
              : item
          )
        );

        toast.info(
          response?.message ||
            "Unable to update designation status!"
        );
      }
    } catch (error) {
      // Revert
      setDesignations((prev) =>
        prev.map((item) =>
          item.id === row?.id
            ? { ...item, is_active: row?.is_active }
            : item
        )
      );

      console.error(
        "Error updating designation status:",
        error
      );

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
    setEditingDesignationId(null);

    designationFormik.resetForm({
      values: { ...designationFormik.initialValues },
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
      selector: (row) => row.display_index ?? "-",
      sortable: true,
      center: true,
      width: "120px",
    },
    {
      name: "Designation",
      selector: (row) => row?.designation || "-",
      sortable: true,
      grow: 1,
    },

    {
      name: "Action",
      width: "100px",
      center: true,
      selector: (row) => (
        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={() => handleEditDesignation(row)}
            className="
              w-7 h-7
              flex items-center justify-center
              rounded-md
              hover:bg-primary/10
              transition
            "
          >
            <Icon
              name="FaEdit"
              size={16}
              color="5050b8"
            />
          </button>
        </div>
      ),
    },

    {
      name: "Status",
      width: "100px",
      center: true,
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
    fetchAllDesignations();
  }, []);

  // =========================================================
  // ERROR TEXT HELPER
  // =========================================================
  const ErrorText = ({ name }) =>
    designationFormik.touched[name] &&
    designationFormik.errors[name] ? (
      <p className="mt-1 text-xs text-red-500">
        {designationFormik.errors[name]}
      </p>
    ) : null;

  return (
    <>
      <div className="flex-1">
        {/* HEADER */}
        <div className="flex justify-between items-center px-4">
          <div>
            <h2 className="text-md font-medium text-slate-800">
              Designation Master
            </h2>

            <p className="text-[11px] text-slate-400">
              Manage designations
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddDesignation}
            className="
              flex items-center
              gap-2
              py-1.5
              px-3
              rounded-sm
              bg-primary
              hover:bg-primary/90
              cursor-pointer
              text-sm
              font-medium
              text-white
            "
          >
            <Icon
              name="RiAddLine"
              size={15}
              color="white"
            />

            Add Designation
          </button>
        </div>

        {/* TABLE */}
        <Table
          data={designations}
          columns={columns}
          loading={isLoading}
        />
      </div>

      {/* MODAL */}
      <Modal
        title={
          isEdit
            ? "Update Designation"
            : "Add Designation"
        }
        isOpen={isModalOpen}
        onClose={closeModal}
      >
        <form
          onSubmit={designationFormik.handleSubmit}
          className="pt-2"
        >
          <div className="grid grid-cols-2 gap-3 mt-4">
            <div>
              <TextInput
                label="Index"
                name="index"
                type="number"
                step="1"
                placeholder="Enter index"
                value={designationFormik.values.index}
                onChange={designationFormik.handleChange}
                onBlur={designationFormik.handleBlur}
              />
              <ErrorText name="index" />
            </div>

            <div>
              <TextInput
                label="Designation"
                name="designation"
                placeholder="Enter designation"
                value={designationFormik.values.designation}
                onChange={designationFormik.handleChange}
                onBlur={designationFormik.handleBlur}
              />
              <ErrorText name="designation" />
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-5">
            <Button
              btnName="Cancel"
              type="button"
              onClick={closeModal}
              style="
                border
                border-gray-200
                hover:bg-gray-100
              "
            />

            <Button
              btnName={isEdit ? "Update" : "Submit"}
              type="submit"
              disabled={
                !designationFormik.isValid ||
                designationFormik.isSubmitting
              }
              style="
                bg-primary
                text-white
                hover:bg-primary/90
                disabled:opacity-50
                disabled:cursor-not-allowed
              "
            />
          </div>
        </form>
      </Modal>
    </>
  );
};

export default DesignationMaster;