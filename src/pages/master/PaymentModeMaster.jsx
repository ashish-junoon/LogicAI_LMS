import React, { useEffect, useState } from "react";
import Icon from "../../components/utils/Icon";
import Table from "../../components/Table";
import Modal from "../../components/utils/Modal";
import TextInput from "../../components/fields/TextInput";
import TogleInput from "../../components/fields/TogleInput";
import Button from "../../components/utils/Button";


import { toast } from "react-toastify";
import Loader from "../../components/utils/Loader";
import { useFormik } from "formik";
import * as Yup from "yup";
import { CreatePaymentMode, GetAllPaymentMode, UpdatePaymentMode } from "../../api/mastersApi";
import { useAuthData } from "../../context/authContext";

const PaymentModeMaster = () => {
  const { authData } = useAuthData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modeList, setModeList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const [isEdit, setIsEdit] = useState(false);
  const [editingModeId, setEditingModeId] = useState(null);

  // =========================================================
  // FETCH ALL PAYMENT MODES
  // =========================================================

  const fetchAllModes = async () => {
    try {
      setIsLoading(true);

      const response = await GetAllPaymentMode();

      if (response?.status) {
        const transformedData = (response?.data || []).map((mode, index) => ({
          ...mode,
          sn: index + 1,
        }));

        setModeList(transformedData);
      } else {
        setModeList([]);
        toast.info(response?.msg || "Unable to fetch payment mode list!");
      }
    } catch (error) {
      console.error("Error fetching payment modes:", error);

      toast.error(
        error?.response?.data?.title ||
        error?.response?.data?.errors?.request?.[0] ||
        error?.message ||
        "Something went wrong!"
      );
    } finally {
      setIsLoading(false);
    }
  };

  // =========================================================
  // ADD Payment Mode
  // =========================================================

  const handleAddPaymentMode = () => {
    setIsEdit(false);
    setEditingModeId(null);
    // paymentModeFormik.resetForm();
    paymentModeFormik.resetForm({
      values: { ...paymentModeFormik.initialValues, index: modeList.length + 1 },
    });
    setIsModalOpen(true);
  };

  // =========================================================
  // EDIT PAYMENT MODE
  // =========================================================

  const handleEditMode = (mode) => {
    setIsEdit(true);
    setEditingModeId(mode.id);

    paymentModeFormik.setValues({
      index: mode.display_index ?? "",
      payment_mode: mode.payment_mode || "",
    });

    setIsModalOpen(true);
  };

  // =========================================================
  // TOGGLE Payment Mode STATUS
  // =========================================================

  const handleToggleStatus = async (row) => {
    const nextStatus = !row.is_active;

    // Optimistic update
    setModeList((prev) =>
      prev.map((mode) =>
        mode.id !== row.id ? mode : { ...mode, is_active: nextStatus }
      )
    );

    try {
      const response = await UpdatePaymentMode({
        id: row.id,
        display_index: Number(row.display_index) || 0,
        payment_mode: row.payment_mode,
        is_active: nextStatus,
        created_by: authData?.user_id
      });

      if (response?.status) {
        toast.success(response?.msg || "Status updated successfully!");
      } else {
        // Revert on failure
        setModeList((prev) =>
          prev.map((mode) =>
            paymentMode.id !== row.id ? paymentMode : { ...mode, is_active: row.is_active }
          )
        );
        toast.info(response?.msg || "Unable to update status!");
      }
    } catch (error) {
      // Revert on error
      setModeList((prev) =>
        prev.map((mode) =>
          paymentMode.id !== row.id ? paymentMode : { ...mode, is_active: row.is_active }
        )
      );

      console.error("Error toggling payment mode status:", error);

      toast.error(
        error?.response?.data?.title ||
        error?.message ||
        "Something went wrong!"
      );
    }
  };

  // =========================================================
  // FORMIK
  // =========================================================

  const paymentModeFormik = useFormik({
    initialValues: {
      index: "",
      payment_mode: "",
    },

    validationSchema: Yup.object({
      index: Yup.number()
        .typeError("Index must be a number")
        .integer("Index must be a whole number")
        .min(1, "Index must be at least 1")
        .max(
          isEdit ? modeList.length : modeList.length + 1,
          `Index must be between 1 and ${isEdit ? modeList.length : modeList.length + 1}`
        )
        .required("Index is required"),

      payment_mode: Yup.string()
        .trim()
        .required("Payment mode is required"),
    }),

    enableReinitialize: true,

    onSubmit: async (values, { resetForm }) => {
      try {
        const req = {
          display_index: Number(values.index),
          payment_mode: values.payment_mode.trim(),
          created_by: authData?.user_id
        };

        let response;

        // UPDATE
        if (isEdit) {
          response = await UpdatePaymentMode({
            id: editingModeId,
            ...req,
          });
        }

        // CREATE
        else {
          response = await CreatePaymentMode(req);
        }

        if (response?.status) {
          await fetchAllModes();

          toast.success(
            response?.msg ||
            (isEdit
              ? "Payment mode updated successfully!"
              : "Payment mode added successfully!")
          );

          setIsModalOpen(false);

          resetForm();

          setIsEdit(false);
          setEditingModeId(null);
        } else {
          toast.info(
            response?.msg ||
            (isEdit
              ? "Unable to update payment mode!"
              : "Unable to add payment mode!")
          );
        }
      } catch (error) {
        console.error(
          isEdit ? "Error in updating payment mode" : "Error in creating payment mode",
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
  // TABLE COLUMNS
  // =========================================================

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
      center: true,
      width: "120px",
    },
    {
      name: "Payment Mode",
      selector: (row) => row.payment_mode,
      sortable: true,
    },

    {
      name: "Action",
      center: true,
      width: "100px",
      selector: (row) => (
        <div className="flex justify-center gap-5">
          <button
            type="button"
            onClick={() => handleEditMode(row)}
            className="cursor-pointer"
          >
            <Icon
              name="FaEdit"
              size={18}
              color="black"
            />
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
          checked={row.is_active}
          onChange={() => handleToggleStatus(row)}
        />
      ),
    },
  ];

  // =========================================================
  // INITIAL FETCH
  // =========================================================

  useEffect(() => {
    fetchAllModes();
  }, []);

  // =========================================================
  // UI
  // =========================================================

  return (
    <>
      {isLoading && <Loader text="Loading payment modes..." />}

      <div className="flex-1">
        {/* Header */}
        <div className="flex items-center justify-between px-4">
          <div className="text-md font-medium">
            All Payment Modes
          </div>

          <button
            type="button"
            onClick={handleAddPaymentMode}
            className="flex cursor-pointer items-center justify-between gap-3 rounded-sm bg-primary px-3 py-1.5 text-sm text-white hover:bg-primary/90"
          >
            New Payment Mode
          </button>
        </div>

        {/* Table */}
        <Table
          data={modeList}
          columns={columns}
        />
      </div>

      {/* Add / Update Modal */}
      <Modal
        title={isEdit ? "Update Payment Mode" : "Add New Payment Mode"}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          paymentModeFormik.resetForm();
          setIsEdit(false);
          setEditingModeId(null);
        }}
      >
        <form onSubmit={paymentModeFormik.handleSubmit}>
          <div className="mt-6 flex gap-3">
            <div>
              <TextInput
                label="Index"
                name="index"
                type="number"
                step="1"
                placeholder="Enter index"
                value={paymentModeFormik.values.index}
                onChange={paymentModeFormik.handleChange}
                onBlur={paymentModeFormik.handleBlur}
              />
              {paymentModeFormik.touched.index &&
                paymentModeFormik.errors.index && (
                  <p className="mt-1 text-xs text-red-500">
                    {paymentModeFormik.errors.index}
                  </p>
                )}
            </div>

            <div>
              <TextInput
                label="Payment Mode"
                name="payment_mode"
                placeholder="Enter payment mode"
                value={paymentModeFormik.values.payment_mode}
                onChange={paymentModeFormik.handleChange}
                onBlur={paymentModeFormik.handleBlur}
              />

              {paymentModeFormik.touched.payment_mode &&
                paymentModeFormik.errors.payment_mode && (
                  <p className="mt-1 text-xs text-red-500">
                    {paymentModeFormik.errors.payment_mode}
                  </p>
                )}
            </div>
          </div>

          {/* Buttons */}
          <div className="mt-5 flex justify-end gap-2">
            <Button
              btnName="Cancel"
              type="button"
              onClick={() => {
                setIsModalOpen(false);
                paymentModeFormik.resetForm();
                setIsEdit(false);
                setEditingModeId(null);
              }}
              style="border text-sm border-gray-200 hover:bg-gray-100"
            />

            <Button
              btnName={isEdit ? "Update" : "Submit"}
              type="submit"
              style="bg-primary text-sm text-white hover:bg-primary/90"
            />

          </div>
        </form>
      </Modal>
    </>
  );
};

export default PaymentModeMaster;