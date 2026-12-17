import React, { useCallback, useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { toast } from "react-toastify";
import { FaEye, FaUser } from "react-icons/fa";

import Icon from "../../components/utils/Icon";
import Table from "../../components/Table";
import Modal from "../../components/utils/Modal";
import TextInput from "../../components/fields/TextInput";
import TogleInput from "../../components/fields/TogleInput";
import SelectInput from "../../components/fields/SelectInput";
import Button from "../../components/utils/Button";

import {
  GetAllUsers,
  CreateUsers,
  UpdateUsers,
  GetAllRoles,
  GetRoleById,
  AssignUserToOrganization,
  GetUserOrganizationAssignments,
  GetUserByRoleId,
} from "../../api/userApi.js";
import {
  GetAllBranches,
  GetAllDepartments,
  GetAllDesignations,
  GetAllGenders,
  GetAllZones,
  GetAllRegions,
  GetAllAreas,
} from "../../api/mastersApi.js";
import { Link } from "react-router-dom";
import { useAuthData } from "../../context/authContext.jsx";
import { MdViewInAr } from "react-icons/md";
import { MdOutlineViewInAr } from "react-icons/md";
import { showValidationError } from "../../components/utils/common.jsx";

const initialValues = {
  full_name: "",
  gender: "",
  email_id: "",
  mobile: "",
  aadhaar_number: "",
  pan_number: "",
  branch: "0",
  department: "",
  designation: "",
  role: "",
  role_id: "",
  report_view: true,
  is_active: true,
  user_type: "",
};

const ManageUser = () => {
  const [userList, setUserList] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editingUserId, setEditingUserId] = useState(null);
  const [designationOptions, setdesignationOptions] = useState([]);
  const [departmentOptions, setdepartmentOptions] = useState([]);
  const [branchOptions, setbranchOptions] = useState([]);
  const [roleOptions, setroleOptions] = useState([]);
  const [genderOptions, setgenderOptions] = useState([]);

  // To Assign Organisation
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedAssignUser, setSelectedAssignUser] = useState(null);
  const [isAssignLoading, setIsAssignLoading] = useState(false);

  const [assignmentList, setAssignmentList] = useState([]);
  const [isAssignmentEdit, setIsAssignmentEdit] = useState(false);
  const [isAssignmentFetching, setIsAssignmentFetching] = useState(false);

  const [zoneOptions, setZoneOptions] = useState([]);
  const [regionOptions, setRegionOptions] = useState([]);
  const [areaOptions, setAreaOptions] = useState([]);

  const [isdisable, setIsDisable] = useState({
    zone: false,
    region: false,
    area: false,
    branch: false,
  });

  const [assignValues, setAssignValues] = useState({
    assignment_id: 0,
    zone_id: "",
    region_id: "",
    area_id: "",
    branch_id: "",
    is_active: true,
  });

  const { authData } = useAuthData();

  // =========================================================
  // FETCH ALL GENDERS
  // =========================================================
  const fetchAllGenders = async () => {
    try {
      setIsLoading(true);
      const response = await GetAllGenders();
      const transformedData =
        response?.data
          ?.map((item, index) => ({
            label: item.gender,
            value: item.gender,
            ...item,
            sn: index + 1,
          }))
          .filter((item) => item?.is_active) || [];

      setgenderOptions(transformedData);
    } catch (error) {
      console.error("Error fetching genders:", error);
      showValidationError(error);
    } finally {
      setIsLoading(false);
    }
  };

  // GET ALL ROLES
  const fetchAllRoles = useCallback(async () => {
    try {
      setIsLoading(true);
      // const response = await GetAllRoles();
      const id = authData?.role_id;
      const response = await GetRoleById(id);
      const transformedData = (response?.data || [])
        ?.map((role, index) => ({
          label: role.role_name,
          value: role.role_name,
          // value: role.role_id,
          sn: index + 1,
          ...role,
        }))
        ?.filter((item) => item.is_active);

      setroleOptions(transformedData);
    } catch (error) {
      console.error("Error fetching roles:", error);
      showValidationError(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const permissionOptions = [
    { label: "Yes", value: "true" },
    { label: "No", value: "false" },
  ];

  // =========================================================
  // FETCH ALL DESIGNATIONS
  // =========================================================
  const fetchAllDesignations = async () => {
    try {
      setIsLoading(true);

      const response = await GetAllDesignations();

      const transformedData =
        response?.data?.map((item, index) => ({
          value: item?.id,
          label: item?.designation,
          sn: index + 1,
        })) || [];

      setdesignationOptions(transformedData);
    } catch (error) {
      console.error("Error fetching designations:", error);

      toast.error(
        error?.response?.data?.title ||
          error?.response?.data?.errors?.request?.[0] ||
          error?.message ||
          "Failed to fetch designations!",
      );
    } finally {
      setIsLoading(false);
    }
  };

  // =========================================================
  // FETCH ALL DEPARTMENT
  // =========================================================
  const fetchAllDepartments = async () => {
    try {
      setIsLoading(true);

      const response = await GetAllDepartments();

      const transformedData =
        response?.data?.map((item, index) => ({
          value: item?.id,
          label: item?.department,
          sn: index + 1,
        })) || [];

      setdepartmentOptions(transformedData);
    } catch (error) {
      console.error("Error fetching department:", error);
      showValidationError(error);
    } finally {
      setIsLoading(false);
    }
  };

  // =========================================================
  // FETCH ALL BRANCH
  // =========================================================
  const fetchAllBranches = async () => {
    try {
      setIsLoading(true);
      const response = await GetAllBranches();
      const transformedData =
        response?.data?.map((item, index) => ({
          value: item?.id,
          label: item?.branch_name,
          area_id: item?.area_id,
          sn: index + 1,
        })) || [];

      setbranchOptions(transformedData);
    } catch (error) {
      console.error("Error fetching brach:", error);
      showValidationError(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllDesignations();
    fetchAllDepartments();
    fetchAllBranches();
    fetchAllRoles();
    fetchAllGenders();
  }, []);

  const fetchOrganisationMasters = async () => {
    try {
      const [zones, regions, areas] = await Promise.all([
        GetAllZones(),
        GetAllRegions(),
        GetAllAreas(),
      ]);

      setZoneOptions(
        (zones?.data || [])
          .filter((item) => item.is_active)
          .map((item) => ({
            label: item.zone_name,
            value: String(item.zone_id),
          })),
      );

      setRegionOptions(
        (regions?.data || [])
          .filter((item) => item.is_active)
          .map((item) => ({
            label: item.region_name,
            value: String(item.region_id),
            zone_id: item.zone_id,
          })),
      );

      setAreaOptions(
        (areas?.data || [])
          .filter((item) => item.is_active)
          .map((item) => ({
            label: item.area_name,
            value: String(item.area_id),
            region_id: item.region_id,
          })),
      );
    } catch (error) {
      showValidationError(error);
    }
  };

  useEffect(() => {
    fetchOrganisationMasters();
  }, []);

  const filteredRegions = regionOptions.filter(
    (item) => Number(item.zone_id) === Number(assignValues.zone_id),
  );

  const filteredAreas = areaOptions.filter(
    (item) => Number(item.region_id) === Number(assignValues.region_id),
  );

  const filteredBranch = branchOptions.filter(
    (item) => Number(item.area_id) === Number(assignValues.area_id),
  );

  // GET ALL USERS
  const fetchAllUsers = useCallback(async () => {
    try {
      setIsLoading(true);
      const id = authData?.role_id;
      const response = await GetUserByRoleId(id);

      const transformedData = (response?.data || []).map((user, index) => ({
        ...user,
        sn: index + 1,
      }));

      setUserList(transformedData);
    } catch (error) {
      console.error("Error fetching users:", error);
      showValidationError(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllUsers();
  }, [fetchAllUsers]);

  // FORMIK: ADD / EDIT USER
  const userFormik = useFormik({
    initialValues,
    enableReinitialize: true,
    validationSchema: Yup.object({
      full_name: Yup.string()
        .trim()
        .required("Full name is required")
        .min(2, "Name must be at least 2 characters")
        .max(100, "Name cannot exceed 100 characters"),

      gender: Yup.string().required("Please select gender"),

      email_id: Yup.string()
        .trim()
        .email("Enter a valid email address")
        .required("Email is required"),

      mobile: Yup.string()
        .required("Mobile number is required")
        .matches(/^[0-9]{10}$/, "Mobile number must be 10 digits"),

      aadhaar_number: Yup.string()
        .required("Aadhaar number is required")
        .matches(/^[0-9]{12}$/, "Aadhaar number must be 12 digits"),

      pan_number: Yup.string()
        .trim()
        .required("PAN number is required")
        .matches(/^[A-Z]{5}[0-9]{4}[A-Z]$/, "Enter a valid PAN number"),

      // branch: Yup.string().required("Please select branch"),
      // department: Yup.string().required("Please select department"),
      // designation: Yup.string().required("Please select designation"),
      // role: Yup.string().required("Please select role"),
      // user_type: Yup.string().required("Please select user type"),

      report_view: Yup.string()
        .oneOf(["true", "false"])
        .required("Please select view permission"),
    }),

    onSubmit: async (values, { resetForm }) => {
      try {
        const req = {
          full_name: values.full_name.trim(),
          gender: values.gender,
          email_id: values.email_id.trim(),
          mobile: values.mobile,
          aadhaar_number: values.aadhaar_number,
          pan_number: values.pan_number.toUpperCase(),
          branch: String(values.branch),
          department: String(values.department),
          designation: String(values.designation),
          role: values.role,
          role_id: Number(values.role_id),
          user_type: values.user_type,
          report_view:
            values.report_view === true || values.report_view === "true",
          created_by: authData?.user_id,
          is_active: values.is_active,
        };

        let response;

        if (isEdit) {
          response = await UpdateUsers({
            user_id: editingUserId,
            ...req,
          });
        } else {
          response = await CreateUsers(req);
        }

        if (response?.status) {
          toast.success(
            response?.message ||
              (isEdit
                ? "User updated successfully!"
                : "User created successfully!"),
          );

          setIsModalOpen(false);
          resetForm();
          setIsEdit(false);
          setEditingUserId(null);

          if (editingUserId) {
            await handleAssignOrganisation({
              ...req,
              user_id: editingUserId,
            });

            await fetchUserOrganizationAssignments(editingUserId);
          }

          await fetchAllUsers();
          console.log(req);
          console.log(response);
          console.log(editingUserId);
        } else {
          toast.info(
            response?.message ||
              (isEdit ? "Unable to update user!" : "Unable to add user!"),
          );
        }
      } catch (error) {
        console.error(
          isEdit ? "Error updating user:" : "Error creating user:",
          error,
        );

        toast.error(
          error?.response?.data?.title ||
            error?.response?.data?.message ||
            error?.message ||
            "Something went wrong!",
        );
      }
    },
  });

  // OPEN ADD USER MODAL
  const handleAddUser = () => {
    setIsEdit(false);
    setEditingUserId(null);
    userFormik.resetForm();
    setIsModalOpen(true);
  };

  // OPEN EDIT USER MODAL
  const handleEdit = (user) => {
    setIsEdit(true);
    setEditingUserId(user.user_id);

    userFormik.setValues({
      full_name: user.full_name || "",
      gender: user.gender || "",
      email_id: user.email_id || "",
      mobile: user.mobile || "",
      aadhaar_number: user.aadhaar_number || "",
      pan_number: user.pan_number || "",
      branch: String(user.branch_id ?? ""),
      department: String(user.department_id ?? ""),
      designation: String(user.designation_id ?? ""),
      role: user.role || "",
      role_id: String(user.role_id ?? ""),
      user_type: String(user.user_type),
      report_view: Boolean(user.report_view),
      is_active: user.is_active,
    });

    setIsModalOpen(true);
  };

  // TOGGLE USER STATUS USING UpdateUsers API
  const handleStatusChange = async (row) => {
    const nextStatus = !row?.is_active;

    // Optimistic update
    setUserList((prev) =>
      prev.map((user) =>
        user.user_id !== row?.user_id
          ? user
          : { ...user, is_active: nextStatus },
      ),
    );

    try {
      const req = {
        user_id: row?.user_id,
        full_name: row?.full_name,
        gender: row?.gender,
        email_id: row?.email_id,
        mobile: row?.mobile,
        aadhaar_number: row?.aadhaar_number,
        pan_number: row?.pan_number,
        branch: String(row?.branch_id ?? ""),
        department: String(row?.department_id ?? ""),
        designation: String(row?.designation_id ?? ""),
        role: row?.role,
        role_id: row?.role_id,
        user_type: String(row?.user_type),
        report_view: Boolean(row?.report_view),
        created_by: authData?.user_id,
        is_active: nextStatus,
      };

      const response = await UpdateUsers(req);

      if (response?.status) {
        toast.success(response?.message || "Status updated successfully!");
      } else {
        // Revert if API reports failure
        setUserList((prev) =>
          prev.map((user) =>
            user.user_id !== row?.user_id
              ? user
              : { ...user, is_active: row?.is_active },
          ),
        );

        toast.info(response?.message || "Unable to update status!");
      }
    } catch (error) {
      // Revert if request fails
      setUserList((prev) =>
        prev.map((user) =>
          user.user_id !== row?.user_id
            ? user
            : { ...user, is_active: row?.is_active },
        ),
      );

      console.error("Error toggling user status:", error);
      showValidationError(error);
    }
  };

  // const handleAssignOrganisation = async (row) => {
  //   setSelectedAssignUser(row);
  //   setIsAssignmentEdit(false);

  //   setAssignValues({
  //     assignment_id: 0,
  //     zone_id: "",
  //     region_id: "",
  //     area_id: "",
  //     branch_id: "",
  //     is_active: true,
  //   });

  //   setIsAssignModalOpen(true);

  //   await fetchUserOrganizationAssignments(row?.user_id);
  // };

  const handleAssignOrganisation = async (row) => {
    setSelectedAssignUser(row);
    setIsAssignmentEdit(false);

    const initialAssignment = {
      assignment_id: 0,
      zone_id: "",
      region_id: "",
      area_id: "",
      branch_id: "",
      is_active: true,
    };

    const { disableConfig, values } = getRoleAssignmentConfig(
      row?.role_id,
      initialAssignment,
    );

    setIsDisable(disableConfig);
    setAssignValues(values);

    setIsAssignModalOpen(true);

    await fetchUserOrganizationAssignments(row?.user_id);
  };

  const handleSubmitAssignOrganisation = async (e) => {
    e.preventDefault();

    // if (
    //   !assignValues.zone_id ||
    //   !assignValues.region_id ||
    //   !assignValues.area_id ||
    //   !assignValues.branch_id
    // ) {
    //   toast.warning("Please select all organisation details!");
    //   return;
    // }

    if (!assignValues.zone_id) {
      toast.warning("Please select atleast one organisation!");
      return;
    }

    const payload = {
      assignment_id: Number(assignValues.assignment_id) || 0,
      user_id: selectedAssignUser?.user_id,
      role_id: Number(selectedAssignUser?.role_id) || 0,
      zone_id: Number(assignValues.zone_id),
      region_id: Number(assignValues.region_id),
      area_id: Number(assignValues.area_id),
      branch_id: Number(assignValues.branch_id),
      assigned_by: authData?.user_id,
      is_active: Boolean(assignValues.is_active),
    };

    try {
      setIsAssignLoading(true);

      const response = await AssignUserToOrganization(payload);

      if (response?.status) {
        toast.success(
          response?.message ||
            (payload.assignment_id
              ? "Organisation updated successfully!"
              : "Organisation assigned successfully!"),
        );

        setIsAssignmentEdit(false);

        await fetchUserOrganizationAssignments(selectedAssignUser?.user_id);
      } else {
        toast.info(response?.message || "Unable to save organisation!");
      }
    } catch (error) {
      console.error("Save organisation assignment:", error);
      showValidationError(error);
    } finally {
      setIsAssignLoading(false);
    }
  };

  const getRoleAssignmentConfig = (roleId, currentValues = {}) => {
    const disableConfig = {
      zone: false,
      region: false,
      area: false,
      branch: false,
    };

    const values = { ...currentValues };

    if (Number(roleId) === 3) {
      disableConfig.region = true;
      disableConfig.area = true;
      disableConfig.branch = true;

      values.region_id = "";
      values.area_id = "";
      values.branch_id = "";
    } else if (Number(roleId) === 4) {
      disableConfig.area = true;
      disableConfig.branch = true;

      values.area_id = "";
      values.branch_id = "";
    } else if (Number(roleId) === 5) {
      disableConfig.branch = true;

      values.branch_id = "";
    }

    return { disableConfig, values };
  };

  //   const handleEditAssignment = (row) => {
  //     setIsAssignmentEdit(true);

  //     const roleId = Number(row?.role_id);

  //     // Set dropdown disable permissions based on role
  //     const disableConfig = {
  //       zone: false,
  //       region: false,
  //       area: false,
  //       branch: false,
  //     };

  //     if (roleId === 3) {
  //   disableConfig.region = true;
  //   disableConfig.area = true;
  //   disableConfig.branch = true;

  //   setAssignValues((prev) => ({
  //     ...prev,
  //     region_id: "",
  //     area_id: "",
  //     branch_id: "",
  //   }));
  // } else if (roleId === 4) {
  //   disableConfig.area = true;
  //   disableConfig.branch = true;

  //   setAssignValues((prev) => ({
  //     ...prev,
  //     area_id: "",
  //     branch_id: "",
  //   }));
  // } else if (roleId === 5) {
  //   disableConfig.branch = true;

  //   setAssignValues((prev) => ({
  //     ...prev,
  //     branch_id: "",
  //   }));
  // }

  //     setIsDisable(disableConfig);

  //     setAssignValues({
  //       assignment_id: Number(row?.assignment_id) || 0,
  //       zone_id: String(row?.zone_id ?? ""),
  //       region_id: String(row?.region_id ?? ""),
  //       area_id: String(row?.area_id ?? ""),
  //       branch_id: String(row?.branch_id ?? ""),
  //       // is_active:
  //       //   row?.is_active === true ||
  //       //   row?.is_active === 1 ||
  //       //   row?.is_active === "true",
  //       is_active: [true, 1, "1", "true"].includes(row?.is_active),
  //     });
  //   };

  const handleEditAssignment = (row) => {
    const initialAssignment = {
      assignment_id: Number(row?.assignment_id) || 0,
      zone_id: String(row?.zone_id ?? ""),
      region_id: String(row?.region_id ?? ""),
      area_id: String(row?.area_id ?? ""),
      branch_id: String(row?.branch_id ?? ""),
      is_active: [true, 1, "1", "true"].includes(row?.is_active),
    };

    const { disableConfig, values } = getRoleAssignmentConfig(
      row?.role_id,
      initialAssignment,
    );

    setIsDisable(disableConfig);
    setAssignValues(values);
    setIsAssignmentEdit(true);
  };

  //   const handleAddNewAssignment = (selectedAssignUser) => {
  //     // Set dropdown disable permissions based on role
  //     const disableConfig = {
  //       zone: false,
  //       region: false,
  //       area: false,
  //       branch: false,
  //     };
  //     const roleId = selectedAssignUser?.role_id;
  //     // if (roleId === 3) {
  //     //   disableConfig.region = true;
  //     //   disableConfig.area = true;
  //     //   disableConfig.branch = true;
  //     // } else if (roleId === 4) {
  //     //   disableConfig.area = true;
  //     //   disableConfig.branch = true;
  //     // } else if (roleId === 5) {
  //     //   disableConfig.branch = true;
  //     // }

  //     if (roleId === 3) {
  //   disableConfig.region = true;
  //   disableConfig.area = true;
  //   disableConfig.branch = true;

  //   setAssignValues((prev) => ({
  //     ...prev,
  //     region_id: "",
  //     area_id: "",
  //     branch_id: "",
  //   }));
  // } else if (roleId === 4) {
  //   disableConfig.area = true;
  //   disableConfig.branch = true;

  //   setAssignValues((prev) => ({
  //     ...prev,
  //     area_id: "",
  //     branch_id: "",
  //   }));
  // } else if (roleId === 5) {
  //   disableConfig.branch = true;

  //   setAssignValues((prev) => ({
  //     ...prev,
  //     branch_id: "",
  //   }));
  // }

  //     setIsDisable(disableConfig);

  //     setIsAssignmentEdit(true);

  //     setAssignValues({
  //       assignment_id: 0,
  //       zone_id: "",
  //       region_id: "",
  //       area_id: "",
  //       branch_id: "",
  //       is_active: true,
  //     });
  //   };

  const handleAddNewAssignment = (selectedUser) => {
    const initialAssignment = {
      assignment_id: 0,
      zone_id: "",
      region_id: "",
      area_id: "",
      branch_id: "",
      is_active: true,
    };

    const { disableConfig, values } = getRoleAssignmentConfig(
      selectedUser?.role_id,
      initialAssignment,
    );

    setIsDisable(disableConfig);
    setAssignValues(values);
    setIsAssignmentEdit(true);
  };

  const fetchUserOrganizationAssignments = async (userId) => {
    try {
      setIsAssignmentFetching(true);

      const response = await GetUserOrganizationAssignments(userId);

      if (response?.status) {
        const data = response?.data || [];

        setAssignmentList(
          (Array.isArray(data) ? data : [data]).map((item) => ({
            ...item,
            is_active:
              item?.is_active === true ||
              item?.is_active === 1 ||
              item?.is_active === "true",
          })),
        );
      } else {
        setAssignmentList([]);
        // toast.info(response?.message || "No assignments found!");
      }
    } catch (error) {
      console.error("Fetch organisation assignments:", error);
      setAssignmentList([]);
      showValidationError(error);
    } finally {
      setIsAssignmentFetching(false);
    }
  };

  // VALIDATION ERROR
  const ErrorText = ({ name }) =>
    userFormik.touched[name] && userFormik.errors[name] ? (
      <p className="mt-1 text-xs text-red-500">{userFormik.errors[name]}</p>
    ) : null;

  // TABLE COLUMNS
  const columns = [
    // {
    //   name: "#",
    //   selector: (row) => row?.sn,
    //   sortable: true,
    //   width: "65px",
    //   center: true,
    // },
    {
      name: "Index",
      selector: (row) => row?.sn,
      sortable: true,
      width: "100px",
      center: true,
    },
    {
      name: "User ID",
      selector: (row) => row?.user_id || "-",
      sortable: true,
      wrap: true,
    },
    {
      name: "Permission",
      selector: (row) => row.user_id,
      // center: true,
      cell: (row) => (
        <Link
          className="text-xl"
          state={{ id: row.user_id }}
          to={`/admin/manage-permission`}
        >
          <FaEye className="animate-pulse" />
        </Link>
      ),
    },
    {
      name: "Full Name",
      selector: (row) => row?.full_name || "-",
      sortable: true,
      wrap: true,
    },
    {
      name: "Role",
      selector: (row) => row?.role || "-",
      sortable: true,
      wrap: true,
    },
    // {
    //   name: "Gender",
    //   selector: (row) => row?.gender || "-",
    //   sortable: true,
    //   width: "100px",
    //   center: true,
    // },
    // {
    //   name: "Email",
    //   selector: (row) => row?.email_id || "-",
    //   sortable: true,
    //   wrap: true,
    //   width: "250px",
    // },
    // {
    //   name: "Mobile",
    //   selector: (row) => row?.mobile || "-",
    //   sortable: true,
    //   width: "130px",
    // },
    // {
    //   name: "Branch",
    //   selector: (row) =>
    //     row?.branch ||
    //     branchOptions.find(
    //       (option) => Number(option.value) === Number(row?.branch),
    //     )?.label ||
    //     "-",
    //   sortable: true,
    //   wrap: true,
    // },
    // {
    //   name: "Department",
    //   selector: (row) =>
    //     row?.department ||
    //     departmentOptions.find(
    //       (option) => Number(option.value) === Number(row?.department),
    //     )?.label ||
    //     "-",
    //   sortable: true,
    //   wrap: true,
    // },
    // {
    //   name: "Designation",
    //   selector: (row) => row?.designation || "-",
    //   sortable: true,
    //   wrap: true,
    // },
    // {
    //   name: "Role",
    //   selector: (row) => row?.role || "-",
    //   sortable: true,
    //   center: true,
    // },
    // {
    //   name: "Role Access",
    //   selector: (row) => row?.user_type || "-",
    //   sortable: true,
    //   center: true,
    // },
    // {
    //   name: "View Permission",
    //   selector: (row) => (row?.report_view ? "Yes" : "No"),
    //   sortable: true,
    //   center: true,
    //   width: "150px",
    // },
    {
      name: "Assign Organisation",
      center: true,
      width: "150px",
      cell: (row) => (
        <button
          className="bg-primary text-white px-2 py-1 font-semibold rounded-sm"
          type="button"
          onClick={() => handleAssignOrganisation(row)}
          title="Edit User"
        >
          {/* <Icon name="FaEdit" size={18} color="black" /> */}
          Assign
        </button>
      ),
    },
    {
      name: "Action",
      center: true,
      width: "100px",
      cell: (row) => (
        <button type="button" onClick={() => handleEdit(row)} title="Edit User">
          <Icon name="FaEdit" size={18} color="black" />
        </button>
      ),
    },
    {
      name: "Status",
      center: true,
      width: "100px",
      cell: (row) => (
        <TogleInput
          checked={Boolean(row?.is_active)}
          onChange={() => handleStatusChange(row)}
        />
      ),
    },
  ];

  return (
    <>
      <div className="flex-1">
        {/* HEADER */}
        <div className="flex justify-between items-center px-4 mb-4">
          <div className="text-md font-medium">Manage User</div>

          <div className="flex items-center gap-2">
            {/* <Link
              to="/admin/manage-role"
              className="
                text-sm py-1.5 px-3 rounded-sm bg-primary
                hover:bg-primary/90 text-white flex items-center gap-2
              "
            >
              <Icon name="RiGroupLine" size={15} color="white" />
              Manage Role
            </Link> */}

            <button
              type="button"
              onClick={handleAddUser}
              className="flex items-center gap-2 p-1.5 px-3 rounded-sm
              bg-primary hover:bg-primary/90 cursor-pointer
              text-sm font-medium text-white"
            >
              Add User
              <FaUser />
            </button>
          </div>
        </div>

        {/* TABLE */}
        {isLoading ? (
          <div className="py-8 text-center text-sm text-gray-500">
            Loading users...
          </div>
        ) : (
          <Table data={userList} columns={columns} />
        )}
      </div>

      {/* ADD / UPDATE USER MODAL */}
      <Modal
        title={isEdit ? "Update User" : "Add User"}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          userFormik.resetForm();
          setIsEdit(false);
          setEditingUserId(null);
        }}
      >
        <form onSubmit={userFormik.handleSubmit}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6 px-4">
            <div>
              <TextInput
                label="Full Name"
                name="full_name"
                placeholder="Enter Full Name"
                value={userFormik.values.full_name}
                onChange={userFormik.handleChange}
                onBlur={userFormik.handleBlur}
              />
              <ErrorText name="full_name" />
            </div>

            <div>
              <SelectInput
                label="Gender"
                name="gender"
                placeholder="Select Gender"
                options={genderOptions}
                value={userFormik.values.gender}
                onChange={userFormik.handleChange}
                onBlur={userFormik.handleBlur}
              />
              <ErrorText name="gender" />
            </div>

            <div>
              <TextInput
                label="Email"
                name="email_id"
                type="email"
                placeholder="Enter Email Address"
                value={userFormik.values.email_id}
                onChange={userFormik.handleChange}
                onBlur={userFormik.handleBlur}
              />
              <ErrorText name="email_id" />
            </div>

            <div>
              <TextInput
                label="Mobile Number"
                name="mobile"
                type="tel"
                placeholder="Enter Mobile Number"
                maxLength={10}
                value={userFormik.values.mobile}
                onChange={(e) =>
                  userFormik.setFieldValue(
                    "mobile",
                    e.target.value.replace(/\D/g, "").slice(0, 10),
                  )
                }
                onBlur={userFormik.handleBlur}
              />
              <ErrorText name="mobile" />
            </div>

            <div>
              <TextInput
                label="Aadhaar Number"
                name="aadhaar_number"
                placeholder="Enter Aadhaar Number"
                maxLength={12}
                value={userFormik.values.aadhaar_number}
                onChange={(e) =>
                  userFormik.setFieldValue(
                    "aadhaar_number",
                    e.target.value.replace(/\D/g, "").slice(0, 12),
                  )
                }
                onBlur={userFormik.handleBlur}
              />
              <ErrorText name="aadhaar_number" />
            </div>

            <div>
              <TextInput
                label="PAN Number"
                name="pan_number"
                placeholder="Enter PAN Number"
                maxLength={10}
                value={userFormik.values.pan_number}
                onChange={(e) =>
                  userFormik.setFieldValue(
                    "pan_number",
                    e.target.value.toUpperCase().slice(0, 10),
                  )
                }
                onBlur={userFormik.handleBlur}
              />
              <ErrorText name="pan_number" />
            </div>

            {/* <div>
              <SelectInput
                label="Branch"
                name="branch"
                placeholder="Select Branch"
                options={branchOptions}
                value={userFormik.values.branch}
                onChange={userFormik.handleChange}
                onBlur={userFormik.handleBlur}
              />
              <ErrorText name="branch" />
            </div> */}

            {/* <div>
              <SelectInput
                label="Reporting Head"
                name="branch"
                placeholder="Select Branch"
                options={branchOptions}
                value={userFormik.values.branch}
                onChange={userFormik.handleChange}
                onBlur={userFormik.handleBlur}
              />
              <ErrorText name="branch" />
            </div> */}

            <div>
              <SelectInput
                label="Department"
                name="department"
                placeholder="Select Department"
                options={departmentOptions}
                value={userFormik.values.department}
                onChange={userFormik.handleChange}
                onBlur={userFormik.handleBlur}
              />
              <ErrorText name="department" />
            </div>

            <div>
              <SelectInput
                label="Designation"
                name="designation"
                placeholder="Select Designation"
                options={designationOptions}
                value={userFormik.values.designation}
                onChange={userFormik.handleChange}
                onBlur={userFormik.handleBlur}
              />
              <ErrorText name="designation" />
            </div>

            {/* <div>
              <SelectInput
                label="Role"
                name="role"
                placeholder="Select Role"
                options={roleOptions}
                value={userFormik.values.role}
                onChange={userFormik.handleChange}
                onBlur={userFormik.handleBlur}
              />
              <ErrorText name="role" />
            </div> */}

            <div>
              <SelectInput
                label="Role"
                name="role"
                placeholder="Select Role"
                options={roleOptions}
                value={userFormik.values.role}
                onChange={(e) => {
                  const selectedRole = roleOptions.find(
                    (item) => item.role_name === e.target.value,
                  );

                  userFormik.setFieldValue(
                    "role",
                    selectedRole?.role_name || "",
                  );
                  userFormik.setFieldValue(
                    "role_id",
                    selectedRole?.role_id || "",
                  );
                }}
                onBlur={userFormik.handleBlur}
              />
            </div>

            <div>
              <SelectInput
                label="View Permission"
                name="report_view"
                placeholder="Select View Permission"
                options={permissionOptions}
                value={userFormik.values.report_view}
                onChange={userFormik.handleChange}
                onBlur={userFormik.handleBlur}
              />
              <ErrorText name="report_view" />
            </div>

            <div>
              <SelectInput
                label="User Type"
                name="user_type"
                placeholder="Select User Type"
                options={[
                  { label: "LOS", value: "LOS" },
                  { label: "LMS", value: "LMS" },
                  { label: "BOTH", value: "BOTH" },
                ]}
                value={userFormik.values.user_type}
                onChange={userFormik.handleChange}
                onBlur={userFormik.handleBlur}
              />
              <ErrorText name="user_type" />
            </div>
          </div>

          {/* BUTTONS */}
          <div className="flex justify-end gap-2 mt-6 px-4 pb-4">
            <Button
              btnName="Cancel"
              type="button"
              onClick={() => {
                setIsModalOpen(false);
                userFormik.resetForm();
                setIsEdit(false);
                setEditingUserId(null);
              }}
              style="border border-gray-200 hover:bg-gray-100"
            />

            <Button
              btnName={isEdit ? "Update" : "Submit"}
              type="submit"
              disabled={userFormik.isSubmitting}
              style="bg-primary text-white hover:bg-primary/90 disabled:opacity-50"
            />
          </div>
        </form>
      </Modal>

      <Modal
        title={`Assign Organisation`}
        isOpen={isAssignModalOpen}
        onClose={() => {
          setIsAssignModalOpen(false);
          setSelectedAssignUser(null);
          setIsAssignmentEdit(false);
          setAssignmentList([]);
        }}
      >
        <div className="px-0 pt-4 space-y-2">
          {/* USER DETAILS */}
          <div className="bg-primary/5 border border-primary/10 rounded-lg p-3">
            {/* <p className="text-xs text-gray-500">
              Organisation assignments for
            </p> */}
            <p className="font-semibold text-gray-800">
              {selectedAssignUser?.full_name}
            </p>
            <p className="text-xs text-gray-500">
              {selectedAssignUser?.user_id} | {selectedAssignUser?.role}
            </p>
          </div>

          {/* ADD / EDIT FORM */}
          {isAssignmentEdit && (
            <form onSubmit={handleSubmitAssignOrganisation}>
              <div className="border border-gray-300 rounded-lg p-3">
                <h3 className="font-semibold text-sm mb-4">
                  {assignValues.assignment_id
                    ? "Update Organisation Assignment"
                    : "Add Organisation Assignment"}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* ZONE */}
                  <SelectInput
                    label="Zone"
                    name="zone_id"
                    placeholder="Select Zone"
                    options={zoneOptions}
                    value={assignValues.zone_id}
                    disabled={isdisable?.zone}
                    onChange={(e) => {
                      setAssignValues((prev) => ({
                        ...prev,
                        zone_id: e.target.value,
                        region_id: "",
                        area_id: "",
                        branch_id: "",
                      }));
                    }}
                  />

                  {/* REGION */}
                  <SelectInput
                    label="Region"
                    name="region_id"
                    placeholder="Select Region"
                    options={filteredRegions}
                    value={assignValues.region_id}
                    onChange={(e) => {
                      setAssignValues((prev) => ({
                        ...prev,
                        region_id: e.target.value,
                        area_id: "",
                        branch_id: "",
                      }));
                    }}
                    disabled={!assignValues.zone_id || isdisable?.region}
                  />

                  {/* AREA */}
                  <SelectInput
                    label="Area"
                    name="area_id"
                    placeholder="Select Area"
                    options={filteredAreas}
                    value={assignValues.area_id}
                    onChange={(e) => {
                      setAssignValues((prev) => ({
                        ...prev,
                        area_id: e.target.value,
                        branch_id: "",
                      }));
                    }}
                    disabled={!assignValues.region_id || isdisable?.area}
                  />

                  {/* BRANCH */}
                  <SelectInput
                    label="Branch"
                    name="branch_id"
                    placeholder="Select Branch"
                    options={filteredBranch}
                    value={assignValues.branch_id}
                    onChange={(e) => {
                      setAssignValues((prev) => ({
                        ...prev,
                        branch_id: e.target.value,
                      }));
                    }}
                    disabled={!assignValues.area_id || isdisable?.branch}
                  />
                </div>

                {/* ASSIGNMENT STATUS */}
                <div className="mt-4 flex items-center justify-between border border-gray-300 rounded-lg p-3">
                  <div>
                    <p className="text-sm font-medium">Assignment Status</p>
                    <p className="text-xs text-gray-500">
                      Enable or disable this assignment
                    </p>
                  </div>

                  {/* <TogleInput
                    checked={Boolean(assignValues.is_active)}
                    onChange={(checked) =>
                      setAssignValues((prev) => ({
                        ...prev,
                        is_active: checked,
                      }))
                    }
                  /> */}
                  <TogleInput
                    checked={assignValues.is_active}
                    onChange={(value) =>
                      setAssignValues((prev) => ({
                        ...prev,
                        is_active:
                          typeof value === "boolean"
                            ? value
                            : (value?.target?.checked ?? false),
                      }))
                    }
                  />
                </div>

                {/* FORM BUTTONS */}
                <div className="flex justify-end gap-2 mt-4">
                  <Button
                    btnName="Cancel"
                    type="button"
                    onClick={() => {
                      (setIsAssignmentEdit(false), setIsAssignModalOpen(false));
                    }}
                    style="border border-gray-200 hover:bg-gray-100 text-sm"
                  />

                  <Button
                    btnName={
                      isAssignLoading
                        ? "Saving..."
                        : assignValues.assignment_id
                          ? "Update Assignment"
                          : "Save Assignment"
                    }
                    type="submit"
                    disabled={isAssignLoading}
                    style="bg-primary text-white hover:bg-primary/90 disabled:opacity-50 text-sm"
                  />
                </div>
              </div>
            </form>
          )}

          {/* EXISTING ASSIGNMENTS */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-semibold text-sm">Existing Assignments</h3>

              {!isAssignmentEdit && (
                <Button
                  btnName="+ Add Assignment"
                  type="button"
                  onClick={() => handleAddNewAssignment(selectedAssignUser)}
                  style="bg-primary text-white hover:bg-primary/90 text-sm"
                />
              )}
            </div>

            {isAssignmentFetching ? (
              <div className="text-center py-5 text-sm text-gray-500">
                Loading assignments...
              </div>
            ) : assignmentList.length > 0 ? (
              <div className="overflow-x-auto border border-gray-300 rounded-lg">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="p-2 text-left">#</th>
                      <th className="p-2 text-left">Role</th>
                      <th className="p-2 text-left">Zone</th>
                      <th className="p-2 text-left">Region</th>
                      <th className="p-2 text-left">Area</th>
                      <th className="p-2 text-left">Branch</th>
                      <th className="p-2 text-center">Assign by</th>
                      <th className="p-2 text-center">Status</th>
                      <th className="p-2 text-center">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {assignmentList.map((item, index) => (
                      <tr
                        key={item.assignment_id}
                        className="border-t hover:bg-gray-50"
                      >
                        <td className="p-2">{index + 1}</td>
                        <td className="p-2">{item.role_name || "-"}</td>
                        <td className="p-2">{item.zone_name || "-"}</td>
                        <td className="p-2">{item.region_name || "-"}</td>
                        <td className="p-2">{item.area_name || "-"}</td>
                        <td className="p-2">{item.branch_name || "-"}</td>
                        <td className="p-2">{item.assigned_by || "-"}</td>

                        <td className="p-2 text-center">
                          {item.is_active ? (
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                              Active
                            </span>
                          ) : (
                            <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full">
                              Inactive
                            </span>
                          )}
                        </td>

                        <td className="p-2 text-center">
                          <button
                            type="button"
                            onClick={() => handleEditAssignment(item)}
                            className="text-primary hover:text-primary/70"
                            title="Edit Assignment"
                          >
                            <Icon name="FaEdit" size={17} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-5 border rounded-lg text-sm text-gray-500">
                No organisation assignments found.
              </div>
            )}
          </div>
        </div>
      </Modal>
    </>
  );
};

export default ManageUser;
