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
  GetAllDistrict,
  CreateDistrict,
  UpdateDistrict,
  GetAllState,
} from "../../api/mastersApi";
import { toast } from "react-toastify";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useAuthData } from "../../context/authContext";

const DistrictList = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [districts, setDistricts] = useState([]);
  const [states, setStates] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const [isEdit, setIsEdit] = useState(false);
  const [editingDistrictId, setEditingDistrictId] = useState(null);

  const { authData } = useAuthData();

  // =========================================================
  // FETCH ALL DISTRICTS
  // =========================================================
  const fetchAllDistricts = async () => {
    try {
      setIsLoading(true);

      const response = await GetAllDistrict();

      const transformedData =
        response?.data?.map((item, index) => ({
          ...item,
          sn: index + 1,
        })) || [];

      setDistricts(transformedData);
    } catch (error) {
      console.error("Error fetching districts:", error);

      toast.error(
        error?.response?.data?.title ||
          error?.response?.data?.errors?.request?.[0] ||
          error?.message ||
          "Failed to fetch districts!"
      );
    } finally {
      setIsLoading(false);
    }
  };

  // =========================================================
  // FETCH ALL STATES (for the dropdown)
  // =========================================================
  const fetchAllStates = async () => {
    try {
      const response = await GetAllState();

      if (response?.status) {
        const activeStates =
          response?.data?.filter((item) => item?.is_active) || [];

        setStates(activeStates);
      }
    } catch (error) {
      console.error("Error fetching states:", error);

      toast.error(
        error?.response?.data?.title ||
          error?.response?.data?.errors?.request?.[0] ||
          error?.message ||
          "Failed to fetch states!"
      );
    }
  };

  // =========================================================
  // FORMIK
  // =========================================================
  const districtFormik = useFormik({
    initialValues: {
      index: "",
      district_name: "",
      state_id: "",
      pin_code: "",
      is_active: true,
    },

    // enableReinitialize: true,

    validationSchema: Yup.object({
      index: Yup.number()
        .typeError("Index must be a number")
        .integer("Index must be a whole number")
        .min(1, "Index must be at least 1")
        .max(
          isEdit ? districts?.length : districts?.length + 1,
          `Index must be between 1 and ${
            isEdit ? districts?.length : districts?.length + 1
          }`
        )
        .required("Index is required"),

      district_name: Yup.string()
        .trim()
        .required("District name is required")
        .min(2, "District name must be at least 2 characters")
        .max(100, "District name cannot exceed 100 characters"),

      state_id: Yup.number()
        .required("Please select a state")
        .moreThan(0, "Please select a valid state"),

      pin_code: Yup.string()
        .trim()
        .required("Pin code is required")
        .matches(/^[0-9]{6}$/, "Pin code must be exactly 6 digits"),
    }),

    onSubmit: async (values, { resetForm }) => {
      try {
        const req = {
          display_index: Number(values.index),
          district_name: values.district_name.trim(),
          state_id: Number(values.state_id),
          pin_code: values.pin_code.trim(),
          is_active: values.is_active,
          created_by: authData?.user_id,
        };

        let response;

        if (isEdit) {
          response = await UpdateDistrict({
            id: editingDistrictId,
            ...req,
          });
        } else {
          response = await CreateDistrict(req);
        }

        if (response?.status) {
          await fetchAllDistricts();

          toast.success(
            response?.message ||
              (isEdit
                ? "District updated successfully!"
                : "District created successfully!")
          );

          closeModal();
          resetForm();
        } else {
          toast.info(
            response?.message ||
              (isEdit
                ? "Unable to update district!"
                : "Unable to create district!")
          );
        }
      } catch (error) {
        console.error(
          isEdit ? "Error updating district:" : "Error creating district:",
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
  // ADD DISTRICT
  // =========================================================
  const handleAddDistrict = () => {
    setIsEdit(false);
    setEditingDistrictId(null);

    districtFormik.resetForm({
      values: {
        ...districtFormik.initialValues,
        index: districts?.length + 1,
      },
    });

    setIsModalOpen(true);
  };

  // =========================================================
  // EDIT DISTRICT
  // =========================================================
  const handleEditDistrict = (row) => {
    setIsEdit(true);
    setEditingDistrictId(row?.id);

    districtFormik.setValues({
      index: row?.display_index ?? "",
      district_name: row?.district_name || "",
      state_id: row?.state_id ?? "",
      pin_code: (row?.pin_code || "").trim(),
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
    setDistricts((prev) =>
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
        district_name: row?.district_name,
        state_id: row?.state_id,
        pin_code: (row?.pin_code || "").trim(),
        is_active: nextStatus,
        created_by: authData?.user_id,
      };

      const response = await UpdateDistrict(req);

      if (response?.status) {
        toast.success(
          response?.message || "District status updated successfully!"
        );
      } else {
        // Revert
        setDistricts((prev) =>
          prev.map((item) =>
            item.id === row?.id
              ? { ...item, is_active: row?.is_active }
              : item
          )
        );

        toast.info(
          response?.message || "Unable to update district status!"
        );
      }
    } catch (error) {
      // Revert
      setDistricts((prev) =>
        prev.map((item) =>
          item.id === row?.id
            ? { ...item, is_active: row?.is_active }
            : item
        )
      );

      console.error("Error updating district status:", error);

      toast.error(
        error?.response?.data?.title ||
          error?.response?.data?.errors?.request?.[0] ||
          error?.message ||
          "Something went wrong!"
      );
    }
  };

  // =========================================================
  // DELETE DISTRICT
  // =========================================================
  const handleDeleteDistrict = async (row) => {
    // Preserved UI-only delete (other masters don't have a delete handler).
    // Wire this up to a `DeleteDistrict` API when available.
    console.warn("Delete not yet wired to API for row:", row);
  };

  // =========================================================
  // CLOSE MODAL
  // =========================================================
  const closeModal = () => {
    setIsModalOpen(false);
    setIsEdit(false);
    setEditingDistrictId(null);

    districtFormik.resetForm({
      values: { ...districtFormik.initialValues },
    });
  };

  // =========================================================
  // RESOLVE STATE NAME
  // =========================================================
  const getStateName = (id) =>
    states.find((s) => s.id === Number(id))?.state_name || "-";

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
      name: "State",
      selector: (row) => getStateName(row?.state_id),
      sortable: true,
      width: 160,
    },
    {
      name: "District",
      selector: (row) => row?.district_name || "-",
      sortable: true,
      grow: 1,
    },
    {
      name: "Pin Code",
      selector: (row) => (row?.pin_code || "").trim() || "-",
      sortable: true,
      center: true,
      width: 130,
    },
    {
      name: "Action",
      center: true,
      width: 100,
      selector: (row) => (
        <div className="flex gap-5">
          <button type="button" onClick={() => handleEditDistrict(row)}>
            <Icon name="FaEdit" size={18} color="black" />
          </button>
        </div>
      ),
    },
    {
      width: 100,
      name: "Status",
      center: true,
      selector: (row) => (
        <TogleInput
          checked={row?.is_active}
          onChange={() => handleToggleStatus(row)}
        />
      ),
    },
    // {
    //   name: "Delete",
    //   selector: (row) => (
    //     <button type="button" onClick={() => handleDeleteDistrict(row)}>
    //       <IoTrashBin color="red" size={16} />
    //     </button>
    //   ),
    //   width: 100,
    //   center: true,
    // },
  ];

  // =========================================================
  // FETCH ON LOAD
  // =========================================================
  useEffect(() => {
    fetchAllDistricts();
    fetchAllStates();
  }, []);

  return (
    <>
      <div className="flex-1">
        {/* header  */}
        <div className="flex justify-between px-4">
          <div className="text-md font-medium self-center">District Master</div>
          <button
            onClick={handleAddDistrict}
            className="flex items-center gap-2 p-1.5 px-3 rounded-sm bg-primary hover:bg-primary/90 cursor-pointer text-sm font-medium text-white"
          >
            {" "}
            New District <IoMap className="self-center" />
          </button>
        </div>

        {/* table data */}
        <Table data={districts} columns={columns} loading={isLoading} />
      </div>

      <Modal
        title={isEdit ? "Update District" : "Add District"}
        // description={'Read-only asset return status for this offboarding employee.'}
        isOpen={isModalOpen}
        onClose={closeModal}
      >
        {/* content  */}
        <form onSubmit={districtFormik.handleSubmit}>
          <div className="grid grid-cols-2 gap-3 mt-4">
            <div>
              <TextInput
                label="Index"
                name="index"
                type="number"
                step="1"
                placeholder="Enter index"
                value={districtFormik.values.index}
                onChange={districtFormik.handleChange}
                onBlur={districtFormik.handleBlur}
              />

              {districtFormik.touched.index &&
                districtFormik.errors.index && (
                  <p className="mt-1 text-xs text-red-500">
                    {districtFormik.errors.index}
                  </p>
                )}
            </div>

            <div>
              <SelectInput
                label="State"
                name="state_id"
                placeholder="Select state"
                options={states.map((item) => ({
                  value: item.id,
                  label: item.state_name,
                }))}
                value={districtFormik.values.state_id}
                onChange={(e) =>
                  districtFormik.setFieldValue(
                    "state_id",
                    e.target.value
                  )
                }
                onBlur={districtFormik.handleBlur}
              />

              {districtFormik.touched.state_id &&
                districtFormik.errors.state_id && (
                  <p className="mt-1 text-xs text-red-500">
                    {districtFormik.errors.state_id}
                  </p>
                )}
            </div>

            <div>
              <TextInput
                label="District Name"
                name="district_name"
                placeholder="Enter District Name"
                value={districtFormik.values.district_name}
                onChange={districtFormik.handleChange}
                onBlur={districtFormik.handleBlur}
              />

              {districtFormik.touched.district_name &&
                districtFormik.errors.district_name && (
                  <p className="mt-1 text-xs text-red-500">
                    {districtFormik.errors.district_name}
                  </p>
                )}
            </div>

            <div>
              <TextInput
                label="Pin Code"
                name="pin_code"
                type="text"
                maxLength={6}
                placeholder="Enter Pin Code"
                value={districtFormik.values.pin_code}
                onChange={districtFormik.handleChange}
                onBlur={districtFormik.handleBlur}
              />

              {districtFormik.touched.pin_code &&
                districtFormik.errors.pin_code && (
                  <p className="mt-1 text-xs text-red-500">
                    {districtFormik.errors.pin_code}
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
                !districtFormik.isValid || districtFormik.isSubmitting
              }
              style="bg-primary text-white hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>
        </form>
      </Modal>
    </>
  );
};

export default DistrictList;