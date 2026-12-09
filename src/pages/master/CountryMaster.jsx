import React, { useEffect, useState } from "react";
import Icon from "../../components/utils/Icon";
import Table from "../../components/Table";
import Modal from "../../components/utils/Modal";
import TextInput from "../../components/fields/TextInput";
import TogleInput from "../../components/fields/TogleInput";
import Button from "../../components/utils/Button";
import {
    GetAllCountry,
    CreateCountry,
    UpdateCountry,
} from "../../api/mastersApi";
import { toast } from "react-toastify";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useAuthData } from "../../context/authContext";

const CountryMaster = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [countries, setCountries] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const [isEdit, setIsEdit] = useState(false);
    const [editingCountryId, setEditingCountryId] = useState(null);

    const { authData } = useAuthData()

    // =========================================================
    // FETCH ALL COUNTRIES
    // =========================================================
    const fetchAllCountries = async () => {
        try {
            setIsLoading(true);

            const response = await GetAllCountry();

            const transformedData =
                response?.data?.map((item, index) => ({
                    ...item,
                    sn: index + 1,
                })) || [];

            setCountries(transformedData);
        } catch (error) {
            console.error("Error fetching countries:", error);

            toast.error(
                error?.response?.data?.title ||
                error?.response?.data?.errors?.request?.[0] ||
                error?.message ||
                "Failed to fetch countries!"
            );
        } finally {
            setIsLoading(false);
        }
    };

    // =========================================================
    // FORMIK
    // =========================================================
    const countryFormik = useFormik({
        initialValues: {
            index: "",
            country_name: "",
            country_code: "",
            calling_code: "",
            is_active: true,
        },

        // enableReinitialize: true,

        validationSchema: Yup.object({
            index: Yup.number()
                .typeError("Index must be a number")
                .integer("Index must be a whole number")
                .min(1, "Index must be at least 1")
                .max(
                    isEdit ? countries?.length : countries?.length + 1,
                    `Index must be between 1 and ${isEdit ? countries?.length : countries?.length + 1
                    }`
                )
                .required("Index is required"),

            country_name: Yup.string()
                .trim()
                .required("Country name is required")
                .min(2, "Country name must be at least 2 characters")
                .max(100, "Country name cannot exceed 100 characters"),

            country_code: Yup.string()
                .trim()
                .required("Country code is required")
                .min(2, "Country code must be at least 2 characters")
                .max(3, "Country code cannot exceed 3 characters")
                .matches(
                    /^[A-Za-z]+$/,
                    "Country code must contain letters only"
                ),

            calling_code: Yup.string()
                .trim()
                .required("Calling code is required")
                .matches(
                    /^[0-9]{1,5}$/,
                    "Calling code must be 1 to 5 digits"
                ),
        }),

        onSubmit: async (values, { resetForm }) => {
            try {
                const req = {
                    display_index: Number(values.index),
                    country_name: values.country_name.trim(),
                    country_code: values.country_code.trim().toUpperCase(),
                    calling_code: values.calling_code.trim(),
                    is_active: values.is_active,
                    created_by: authData?.user_id,
                };

                let response;

                if (isEdit) {
                    response = await UpdateCountry({
                        id: editingCountryId,
                        ...req,
                    });
                } else {
                    response = await CreateCountry(req);
                }

                if (response?.status) {
                    await fetchAllCountries();

                    toast.success(
                        response?.message ||
                        (isEdit
                            ? "Country updated successfully!"
                            : "Country created successfully!")
                    );

                    closeModal();
                    resetForm();
                } else {
                    toast.info(
                        response?.message ||
                        (isEdit
                            ? "Unable to update country!"
                            : "Unable to create country!")
                    );
                }
            } catch (error) {
                console.error(
                    isEdit ? "Error updating country:" : "Error creating country:",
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
    // ADD COUNTRY
    // =========================================================
    const handleAddCountry = () => {
        setIsEdit(false);
        setEditingCountryId(null);

        countryFormik.resetForm({
            values: {
                ...countryFormik.initialValues,
                index: countries?.length + 1,
            },
        });

        setIsModalOpen(true);
    };

    // =========================================================
    // EDIT COUNTRY
    // =========================================================
    const handleEditCountry = (row) => {
        setIsEdit(true);
        setEditingCountryId(row?.id);

        countryFormik.setValues({
            index: row?.display_index ?? "",
            country_name: row?.country_name || "",
            country_code: (row?.country_code || "").trim(),
            calling_code: (row?.calling_code || "").trim(),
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
        setCountries((prev) =>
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
                country_name: row?.country_name,
                country_code: (row?.country_code || "").trim(),
                calling_code: (row?.calling_code || "").trim(),
                is_active: nextStatus,
                created_by: authData?.user_id,
            };

            const response = await UpdateCountry(req);

            if (response?.status) {
                toast.success(
                    response?.message || "Country status updated successfully!"
                );
            } else {
                // Revert
                setCountries((prev) =>
                    prev.map((item) =>
                        item.id === row?.id
                            ? { ...item, is_active: row?.is_active }
                            : item
                    )
                );

                toast.info(
                    response?.message || "Unable to update country status!"
                );
            }
        } catch (error) {
            // Revert
            setCountries((prev) =>
                prev.map((item) =>
                    item.id === row?.id
                        ? { ...item, is_active: row?.is_active }
                        : item
                )
            );

            console.error("Error updating country status:", error);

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
        setEditingCountryId(null);

        countryFormik.resetForm({
            values: { ...countryFormik.initialValues },
        });
    };

    // =========================================================
    // TABLE COLUMNS
    // =========================================================
    const columns = [
        // {
        //     name: "#",
        //     selector: (row) => row?.sn,
        //     sortable: true,
        //     width: "60px",
        //     center: true,
        // },
        {
            name: "Index",
            selector: (row) => row?.display_index ?? "-",
            sortable: true,
            center: true,
            width: "120px",
        },
        {
            name: "Country Name",
            selector: (row) => row?.country_name || "-",
            sortable: true,
            grow: 1,
        },
        {
            name: "Country Code",
            selector: (row) => (row?.country_code || "").trim() || "-",
            sortable: true,
            center: true,
            width: "130px",
        },
        {
            name: "Calling Code",
            selector: (row) => (row?.calling_code || "").trim() || "-",
            sortable: true,
            center: true,
            width: "130px",
        },
        {
            name: "Action",
            width: "100px",
            center: true,
            selector: (row) => (
                <div className="flex items-center justify-center">
                    <button
                        type="button"
                        onClick={() => handleEditCountry(row)}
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
        fetchAllCountries();
    }, []);

    return (
        <>
            <div className="flex-1">
                {/* HEADER */}
                <div className="flex justify-between items-center px-4">
                    <div>
                        <h2 className="text-md font-medium text-slate-800">
                            Country Master
                        </h2>

                        <p className="text-[11px] text-slate-400">
                            Manage countries
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleAddCountry}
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

                        Add Country
                    </button>
                </div>

                {/* TABLE */}
                <Table
                    data={countries}
                    columns={columns}
                    loading={isLoading}
                />
            </div>

            {/* MODAL */}
            <Modal
                title={isEdit ? "Update Country" : "Add Country"}
                isOpen={isModalOpen}
                onClose={closeModal}
            >
                <form
                    onSubmit={countryFormik.handleSubmit}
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
                                value={countryFormik.values.index}
                                onChange={countryFormik.handleChange}
                                onBlur={countryFormik.handleBlur}
                            />

                            {countryFormik.touched.index &&
                                countryFormik.errors.index && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {countryFormik.errors.index}
                                    </p>
                                )}
                        </div>

                        <div>
                            <TextInput
                                label="Country Name"
                                name="country_name"
                                placeholder="Enter country name"
                                value={countryFormik.values.country_name}
                                onChange={countryFormik.handleChange}
                                onBlur={countryFormik.handleBlur}
                            />

                            {countryFormik.touched.country_name &&
                                countryFormik.errors.country_name && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {countryFormik.errors.country_name}
                                    </p>
                                )}
                        </div>

                        <div>
                            <TextInput
                                label="Country Code"
                                name="country_code"
                                placeholder="e.g. IN"
                                value={countryFormik.values.country_code}
                                onChange={countryFormik.handleChange}
                                onBlur={countryFormik.handleBlur}
                            />

                            {countryFormik.touched.country_code &&
                                countryFormik.errors.country_code && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {countryFormik.errors.country_code}
                                    </p>
                                )}
                        </div>

                        <div>
                            <TextInput
                                label="Calling Code"
                                name="calling_code"
                                placeholder="e.g. 91"
                                value={countryFormik.values.calling_code}
                                onChange={countryFormik.handleChange}
                                onBlur={countryFormik.handleBlur}
                            />

                            {countryFormik.touched.calling_code &&
                                countryFormik.errors.calling_code && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {countryFormik.errors.calling_code}
                                    </p>
                                )}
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
                            disabled={countryFormik.isSubmitting}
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

export default CountryMaster;