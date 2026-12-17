import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Table from "../../components/Table";
import { toast } from "react-toastify";
import {
  GetAllRoles,
  GetRoleById,
  GetRoleWisePagePermission,
  SetRoleWisePagePermission,
} from "../../api/userApi";
import Button from "../../components/utils/Button";
import Icon from "../../components/utils/Icon";
import { useAuthData } from "../../context/authContext";

const RoleWisePagePermission = () => {
  const [roles, setRoles] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [tableData, setTableData] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { authData } = useAuthData();

  const logged_id = authData?.user_id;

  // GET ALL ROLES
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const id = authData?.role_id
        const response = await GetRoleById(id);
        // const response = await GetAllRoles();

        if (response?.status) {
          const rolesData = response?.data?.data || response?.data || [];

          setRoles(rolesData);

          //   if (authData?.role_id) {
          //     setSelectedRoleId(String(authData.role_id));
          //   }
        } else {
          toast.error(response?.message || "Failed to fetch roles.");
        }
      } catch (error) {
        console.error("Error fetching roles:", error);
        toast.error("An error occurred while fetching roles.");
      }
    };

    fetchRoles();
  }, [authData?.role_id]);

  // GET ROLE-WISE PAGE PERMISSION
  useEffect(() => {
    if (!selectedRoleId) return;

    const fetchData = async () => {
      setLoading(true);
      setTableData([]);
      setPermissions([]);

      try {
        const response = await GetRoleWisePagePermission({
          role_id: Number(selectedRoleId),
        });

        if (response?.status) {
          // Show all records, including is_active false
          const data = response?.data || [];

          setTableData(data);

          const initialPermissions = data.map((item) => ({
            id: item.id || 0,
            role_id: Number(selectedRoleId),
            page_id: item.page_id,
            group_id: item.group_id,
            set_permission_access: Boolean(item.set_permission_access),
            r_w_permission: Boolean(item.r_w_permission),
            is_active: Boolean(item.is_active),
            created_by: logged_id,
          }));

          setPermissions(initialPermissions);
        } else {
          toast.error(response?.message || "Failed to fetch permissions.");
        }
      } catch (error) {
        console.error("Error fetching permissions:", error);
        toast.error("An error occurred while fetching permissions.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedRoleId, logged_id]);

  // GET PERMISSION
  const getPermission = (row) =>
    permissions.find(
      (item) => item.page_id === row.page_id && item.group_id === row.group_id,
    );

  // HANDLE READ / WRITE
  const handlePermissionChange = (row, field, value) => {
    setPermissions((prev) =>
      prev.map((item) => {
        if (item.page_id === row.page_id && item.group_id === row.group_id) {
          const updated = {
            ...item,
            [field]: value,
          };

          if (field === "set_permission_access" && !value) {
            updated.r_w_permission = false;
          }

          if (field === "r_w_permission" && value) {
            updated.set_permission_access = true;
          }

          return updated;
        }

        return item;
      }),
    );
  };

  // SELECT ALL
  const isAllSelected =
    tableData.length > 0 &&
    tableData.every((row) => {
      const perm = getPermission(row);
      return perm?.set_permission_access && perm?.r_w_permission;
    });

  const handleSelectAll = (checked) => {
    setPermissions((prev) =>
      prev.map((item) => ({
        ...item,
        set_permission_access: checked,
        r_w_permission: checked,
      })),
    );
  };

  // SAVE PERMISSIONS
  const handleSave = async () => {
    const req = {
      permissions: permissions.map((item) => ({
        id: item.id || 0,
        role_id: Number(selectedRoleId),
        page_id: item.page_id,
        group_id: item.group_id,
        set_permission_access: Boolean(item.set_permission_access),
        r_w_permission: Boolean(item.r_w_permission),
        is_active: Boolean(item.set_permission_access),
        created_by: logged_id,
      })),
    };

    try {
      const response = await SetRoleWisePagePermission(req);

      if (response?.status) {
        toast.success(response.message || "Permissions saved successfully.");
      } else {
        toast.error(response?.message || "Failed to save permissions.");
      }
    } catch (error) {
      console.error("Error saving permissions:", error);
      toast.error("An error occurred while saving permissions.");
    }
  };

  // PERMISSION CHECKBOX
  const PermissionCheckbox = ({ checked, disabled, onChange, label, id }) => (
    <label
      htmlFor={id}
      className={`flex items-center gap-2 text-sm ${
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
      }`}
    >
      <input
        id={id}
        type="checkbox"
        checked={Boolean(checked)}
        disabled={disabled}
        onChange={onChange}
        className="h-4 w-4 accent-primary cursor-pointer"
      />

      <span className="text-gray-700">{label}</span>
    </label>
  );

  // TABLE COLUMNS
  const columnsData = [
    {
      name: "Index",
      cell: (row, index) => index + 1,
      sortable: true,
      width: "90px",
      center: true,
    },
    {
      name: "Group Name",
      selector: (row) => row.group_name,
      sortable: true,
      width: "200px",
      wrap: true,
    },
    {
      name: "Page Name",
      selector: (row) => row.page_name,
      sortable: true,
      wrap: true,
    },
    {
      name: "Permission",
      width: "200px",
      center: true,
      cell: (row) => {
        const perm = getPermission(row) || {};

        return (
          <div className="flex items-center justify-center gap-5">
            <PermissionCheckbox
              id={`read-${row.group_id}-${row.page_id}`}
              label="Read"
              checked={perm.set_permission_access}
              onChange={(e) =>
                handlePermissionChange(
                  row,
                  "set_permission_access",
                  e.target.checked,
                )
              }
            />

            <PermissionCheckbox
              id={`write-${row.group_id}-${row.page_id}`}
              label="Write"
              checked={perm.r_w_permission}
              disabled={!perm.set_permission_access}
              onChange={(e) =>
                handlePermissionChange(row, "r_w_permission", e.target.checked)
              }
            />
          </div>
        );
      },
    },
  ];

  return (
    <div className="flex-1">
      {/* HEADER */}
      <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
        {/* Page Title */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="p-1.5 rounded-sm hover:bg-gray-100"
            title="Go Back"
          >
            <Icon name="FaArrowLeft" size={14} color="black" />
          </button>

          <div className="text-sm font-medium">Role Wise Page Permission</div>
        </div>

        {/* Role Dropdown + Select All */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-64">
            <select
              value={selectedRoleId}
              onChange={(e) => setSelectedRoleId(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            >
              <option value="">Select Role</option>

              {roles.map((role) => (
                <option
                  key={role.role_id || role.id}
                  value={role.role_id || role.id}
                >
                  {role.role_name || role.role_code || role.name}
                </option>
              ))}
            </select>
          </div>

          {tableData.length > 0 && !loading && selectedRoleId && (
            <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-gray-700 border border-gray-200 shadow-sm px-3 py-2 rounded-md">
              <input
                type="checkbox"
                checked={isAllSelected}
                onChange={(e) => handleSelectAll(e.target.checked)}
                className="h-4 w-4 accent-primary cursor-pointer"
              />
              Select All (Read + Write)
            </label>
          )}
        </div>
      </div>

      {/* MAIN CONTENT */}
      {selectedRoleId ? (
        <div className="">
          <div className="flex-1 min-w-0">
            {/* TABLE */}
            {loading ? (
              <div className="flex justify-center items-center py-12">
                <p className="text-sm text-gray-500">Loading permissions...</p>
              </div>
            ) : tableData.length > 0 ? (
              <Table
                columns={columnsData}
                data={tableData}
                title="Role Wise Page Permission"
                pagination={false}
              />
            ) : (
              <div className="flex flex-col justify-center items-center py-12 border border-gray-200 rounded-md">
                <Icon name="FaRegFolderOpen" size={35} color="#9CA3AF" />

                <p className="text-sm text-gray-500 mt-3">
                  {selectedRoleId
                    ? "No permission data available"
                    : "Please select a role"}
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="text-center py-20">
          <p className="text-xl font-semibold text-primary-500 animate-pulse">
            Please select atleast one role!
          </p>
        </div>
      )}

      {/* SAVE BUTTON */}
      {tableData.length > 0 && !loading && selectedRoleId && (
        <div className="flex justify-end items-center gap-2 px-4 py-5">
          <Button
            btnName="Cancel"
            type="button"
            onClick={() => navigate(-1)}
            style="border border-gray-200 hover:bg-gray-100 text-gray-700"
          />

          <Button
            btnName="Save Permission"
            btnIcon="RiUserSettingsLine"
            type="button"
            onClick={handleSave}
            style="bg-primary hover:bg-primary/90 text-white font-medium"
          />
        </div>
      )}
    </div>
  );
};

export default RoleWisePagePermission;
