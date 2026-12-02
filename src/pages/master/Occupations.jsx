import React, { useEffect, useState } from "react";
import Icon from "../../components/utils/Icon";
import { IoTrashBin } from "react-icons/io5";
import Table from "../../components/Table";
import Modal from "../../components/utils/Modal";
import TextInput from "../../components/fields/TextInput";
import TogleInput from "../../components/fields/TogleInput";
import Button from "../../components/utils/Button";
import {
  GetAllOccupation,
  CreateOccupation,
  UpdateOccupation,
} from "../../api/mastersApi";
import { toast } from "react-toastify";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useAuthData } from "../../context/authContext";

const Occupations = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [occupations, setOccupations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const [isEdit, setIsEdit] = useState(false);
  const [editingOccupationId, setEditingOccupationId] = useState(null);

  const { authData } = useAuthData();

  // =========================================================
  // FETCH ALL OCCUPATIONS
  // =========================================================
  const fetchAllOccupations = async () => {
    try {
      setIsLoading(true);

      const response = await GetAllOccupation();

      const transformedData =
        response?.data?.map((item, index) => ({
          ...item,
          sn: index + 1,
        })) || [];

      setOccupations(transformedData);
    } catch (error) {
      console.error("Error fetching occupations:", error);

      toast.error(
        error?.response?.data?.title ||
          error?.response?.data?.errors?.request?.[0] ||
          error?.message ||
          "Failed to fetch occupations!"
      );
    } finally {
      setIsLoading(false);
    }
  };

  // =========================================================
  // FORMIK
  // =========================================================
  const occupationFormik = useFormik({
    initialValues: {
      index: "",
      occupation: "",
      matrix: "",
      is_active: true,
    },

    // enableReinitialize: true,

    validationSchema: Yup.object({
      index: Yup.number()
        .typeError("Index must be a number")
        .integer("Index must be a whole number")
        .min(1, "Index must be at least 1")
        .max(
          isEdit ? occupations?.length : occupations?.length + 1,
          `Index must be between 1 and ${
            isEdit ? occupations?.length : occupations?.length + 1
          }`
        )
        .required("Index is required"),

      occupation: Yup.string()
        .trim()
        .required("Occupation is required")
        .min(2, "Occupation must be at least 2 characters")
        .max(100, "Occupation cannot exceed 100 characters"),

      matrix: Yup.number()
        .typeError("Matrix value must be a number")
        .min(0, "Matrix value cannot be negative")
        .max(100, "Matrix value cannot exceed 100")
        .required("Matrix value is required"),
    }),

    onSubmit: async (values, { resetForm }) => {
      try {
        const req = {
          display_index: Number(values.index),
          occupation: values.occupation.trim(),
          matrix: Number(values.matrix),
          is_active: values.is_active,
          created_by: authData?.user_id,
        };

        let response;

        if (isEdit) {
          response = await UpdateOccupation({
            id: editingOccupationId,
            ...req,
          });
        } else {
          response = await CreateOccupation(req);
        }

        if (response?.status) {
          await fetchAllOccupations();

          toast.success(
            response?.message ||
              (isEdit
                ? "Occupation updated successfully!"
                : "Occupation created successfully!")
          );

          closeModal();
          resetForm();
        } else {
          toast.info(
            response?.message ||
              (isEdit
                ? "Unable to update occupation!"
                : "Unable to create occupation!")
          );
        }
      } catch (error) {
        console.error(
          isEdit
            ? "Error updating occupation:"
            : "Error creating occupation:",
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
  // ADD OCCUPATION
  // =========================================================
  const handleAddOccupation = () => {
    setIsEdit(false);
    setEditingOccupationId(null);

    occupationFormik.resetForm({
      values: {
        ...occupationFormik.initialValues,
        index: occupations?.length + 1,
      },
    });

    setIsModalOpen(true);
  };

  // =========================================================
  // EDIT OCCUPATION
  // =========================================================
  const handleEditOccupation = (row) => {
    setIsEdit(true);
    setEditingOccupationId(row?.id);

    occupationFormik.setValues({
      index: row?.display_index ?? "",
      occupation: row?.occupation || "",
      matrix:
        row?.matrix !== undefined && row?.matrix !== null
          ? String(row.matrix)
          : "",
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
    setOccupations((prev) =>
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
        occupation: row?.occupation,
        matrix: Number(row?.matrix) || 0,
        is_active: nextStatus,
        created_by: authData?.user_id,
      };

      const response = await UpdateOccupation(req);

      if (response?.status) {
        toast.success(
          response?.message || "Occupation status updated successfully!"
        );
      } else {
        // Revert
        setOccupations((prev) =>
          prev.map((item) =>
            item.id === row?.id
              ? { ...item, is_active: row?.is_active }
              : item
          )
        );

        toast.info(
          response?.message || "Unable to update occupation status!"
        );
      }
    } catch (error) {
      // Revert
      setOccupations((prev) =>
        prev.map((item) =>
          item.id === row?.id
            ? { ...item, is_active: row?.is_active }
            : item
        )
      );

      console.error("Error updating occupation status:", error);

      toast.error(
        error?.response?.data?.title ||
          error?.response?.data?.errors?.request?.[0] ||
          error?.message ||
          "Something went wrong!"
      );
    }
  };

  // =========================================================
  // DELETE OCCUPATION
  // =========================================================
  const handleDeleteOccupation = async (row) => {
    // Preserved UI-only delete (no DeleteOccupation API in scope).
    // Wire this up to a `DeleteOccupation` API when available.
    console.warn("Delete not yet wired to API for row:", row);
  };

  // =========================================================
  // CLOSE MODAL
  // =========================================================
  const closeModal = () => {
    setIsModalOpen(false);
    setIsEdit(false);
    setEditingOccupationId(null);

    occupationFormik.resetForm({
      values: { ...occupationFormik.initialValues },
    });
  };

  // =========================================================
  // TABLE COLUMNS
  // =========================================================
  const columns = [
    {
      name: "#",
      selector: (row, i) => i + 1,
      sortable: true,
      width: 60,
      center: true,
    },
    {
      name: "Display Index",
      selector: (row) => row?.display_index ?? "-",
      sortable: true,
      center: true,
      width: 120,
    },
    {
      name: "Occupation",
      selector: (row) => row?.occupation || "-",
      sortable: true,
      grow: 1,
    },
    {
      name: "Matrix Value (%)",
      selector: (row) =>
        row?.matrix !== undefined && row?.matrix !== null
          ? `${row.matrix}%`
          : "-",
      sortable: true,
      center: true,
      width: 150,
    },
    {
      name: "Action",
      width: 100,
      center: true,
      selector: (row) => (
        <div className="flex gap-5">
          <button
            type="button"
            onClick={() => handleEditOccupation(row)}
          >
            <Icon name="FaEdit" size={18} color="black" />
          </button>
        </div>
      ),
    },
    {
      name: "Status",
      width: 100,
      center: true,
      selector: (row) => (
        <TogleInput
          checked={row?.is_active}
          onChange={() => handleToggleStatus(row)}
        />
      ),
    },
    {
      name: "Delete",
      selector: (row) => (
        <button
          type="button"
          onClick={() => handleDeleteOccupation(row)}
        >
          <IoTrashBin color="red" size={16} />
        </button>
      ),
      width: 100,
      center: true,
    },
  ];

  // =========================================================
  // FETCH ON LOAD
  // =========================================================
  useEffect(() => {
    fetchAllOccupations();
  }, []);

  return (
    <>
      <div className="flex-1">
        {/* header  */}
        <div className="flex justify-between px-4">
          <div className="text-md font-medium self-center">
            Occupation Master
          </div>
          <button
            onClick={handleAddOccupation}
            className="flex items-center gap-2 p-1.5 px-3 rounded-sm bg-primary hover:bg-primary/90 cursor-pointer text-sm font-medium text-white"
          >
            {" "}
            Add Occupation
          </button>
        </div>

        {/* table data */}
        <Table
          data={occupations}
          columns={columns}
          loading={isLoading}
        />
      </div>

      <Modal
        title={isEdit ? "Update Occupation" : "Add Occupation"}
        isOpen={isModalOpen}
        onClose={closeModal}
      >
        {/* content  */}
        <form onSubmit={occupationFormik.handleSubmit}>
          <div className="grid grid-cols-2 gap-4 mt-6">
            <div>
              <TextInput
                label="Display Index"
                name="index"
                type="number"
                step="1"
                placeholder="Enter index"
                value={occupationFormik.values.index}
                onChange={occupationFormik.handleChange}
                onBlur={occupationFormik.handleBlur}
              />

              {occupationFormik.touched.index &&
                occupationFormik.errors.index && (
                  <p className="mt-1 text-xs text-red-500">
                    {occupationFormik.errors.index}
                  </p>
                )}
            </div>

            <div>
              <TextInput
                label="Occupation"
                name="occupation"
                placeholder="Enter occupation"
                value={occupationFormik.values.occupation}
                onChange={occupationFormik.handleChange}
                onBlur={occupationFormik.handleBlur}
              />

              {occupationFormik.touched.occupation &&
                occupationFormik.errors.occupation && (
                  <p className="mt-1 text-xs text-red-500">
                    {occupationFormik.errors.occupation}
                  </p>
                )}
            </div>

            <div>
              <TextInput
                label="Matrix Value (%)"
                name="matrix"
                type="number"
                step="0.01"
                placeholder="Enter matrix value"
                value={occupationFormik.values.matrix}
                onChange={occupationFormik.handleChange}
                onBlur={occupationFormik.handleBlur}
              />

              {occupationFormik.touched.matrix &&
                occupationFormik.errors.matrix && (
                  <p className="mt-1 text-xs text-red-500">
                    {occupationFormik.errors.matrix}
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
                !occupationFormik.isValid ||
                occupationFormik.isSubmitting
              }
              style="bg-primary text-white hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>
        </form>
      </Modal>
    </>
  );
};

export default Occupations;