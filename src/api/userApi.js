

// ?===========================
// * USER MANAGEMENT API'S
// ?===========================

import api from "./api";

export const GetAllUsers = async (req) => {
    try {
        const response = await api.get("/Admin/GetAllUsers", req);
        return response.data;
    } catch (error) {
        console.error("GetAllUsers:", error.response?.data || error.message);
        throw error;
    }
}

export const GetUserByRoleId = async (id) => {
    try {
        const response = await api.get(`/Admin/GetUserByRoleId/${id}`);
        return response.data;
    } catch (error) {
        console.error("GetUserByRoleId:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateUsers = async (req) => {
    try {
        const response = await api.post("/Admin/CreateUsers", req);
        return response.data;
    } catch (error) {
        console.error("CreateUsers:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateUsers = async (req) => {
    try {
        const response = await api.put("/Admin/UpdateUsers", req);
        return response.data;
    } catch (error) {
        console.error("UpdateUsers:", error.response?.data || error.message);
        throw error;
    }
}

export const AssignUserToOrganization = async (req) => {
    try {
        const response = await api.post("/Admin/AssignUserToOrganization", req);
        return response.data;
    } catch (error) {
        console.error("AssignUserToOrganization:", error.response?.data || error.message);
        throw error;
    }
}

export const GetUserOrganizationAssignments = async (user_id) => {
    try {
        const response = await api.get(`/Admin/GetUserOrganizationAssignments/${user_id}`);
        return response.data;
    } catch (error) {
        console.error("GetUserOrganizationAssignments:", error.response?.data || error.message);
        throw error;
    }
}

// ?===========================
// * USER MANAGEMENT API'S
// ?===========================

export const GetAllRoles = async (req) => {
    try {
        const response = await api.get("/Admin/GetAllRoles", req);
        return response.data;
    } catch (error) {
        console.error("GetAllRoles:", error.response?.data || error.message);
        throw error;
    }
}

export const GetRoleById = async (id) => {
    try {
        const response = await api.get(`/Admin/GetRoleById/${id}`);
        return response.data;
    } catch (error) {
        console.error("GetRoleById:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateRole = async (req) => {
    try {
        const response = await api.post("/Admin/CreateRole", req);
        return response.data;
    } catch (error) {
        console.error("CreateRole:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateRole = async (req) => {
    try {
        const response = await api.put("/Admin/UpdateRole", req);
        return response.data;
    } catch (error) {
        console.error("UpdateRole:", error.response?.data || error.message);
        throw error;
    }
}


export const GetRoleWisePagePermission = async (req) => {
    try {
        const response = await api.post("/Admin/GetRoleWisePagePermission", req);
        return response.data;
    } catch (error) {
        console.error("GetRoleWisePagePermission:", error.response?.data || error.message);
        throw error;
    }
}


export const SetRoleWisePagePermission = async (req) => {
    try {
        const response = await api.post("/Admin/SetRoleWisePagePermission", req);
        return response.data;
    } catch (error) {
        console.error("SetRoleWisePagePermission:", error.response?.data || error.message);
        throw error;
    }
}





// ?===========================
// * GROUP MANAGEMENT API'S
// ?===========================

export const GetAllPageGroups = async (req) => {
    try {
        const response = await api.get("/Admin/GetAllPageGroups", req);
        return response.data;
    } catch (error) {
        console.error("GetAllPageGroups:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdatePageGroup = async (req) => {
    try {
        const response = await api.put("/Admin/UpdatePageGroup", req);
        return response.data;
    } catch (error) {
        console.error("UpdatePageGroup:", error.response?.data || error.message);
        throw error;
    }
}

export const CreatePageGroup = async (req) => {
    try {
        const response = await api.post("/Admin/CreatePageGroup", req);
        return response.data;
    } catch (error) {
        console.error("CreatePageGroup:", error.response?.data || error.message);
        throw error;
    }
}



// ?===========================
// * PAGE MANAGEMENT API'S
// ?===========================

export const GetAllPageNames = async (req) => {
    try {
        const response = await api.get("/Admin/GetAllPageNames", req);
        return response.data;
    } catch (error) {
        console.error("GetAllPageNames:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdatePageName = async (req) => {
    try {
        const response = await api.put("/Admin/UpdatePageName", req);
        return response.data;
    } catch (error) {
        console.error("UpdatePageName:", error.response?.data || error.message);
        throw error;
    }
}

export const CreatePageName = async (req) => {
    try {
        const response = await api.post("/Admin/CreatePageName", req);
        return response.data;
    } catch (error) {
        console.error("CreatePageName:", error.response?.data || error.message);
        throw error;
    }
}


export const SettingStatus = async (req) => {
    try {
        const response = await api.post("/CommonLoan/SettingStatus", req);
        return response.data;
    } catch (error) {
        console.error("SettingStatus:", error.response?.data || error.message);
        throw error;
    }
}

export const GetPagePermission = async (req) => {
    try {
        const response = await api.post("/Admin/GetPagePermissions", req);
        return response.data;
    } catch (error) {
        console.error("GetPagePermission:", error.response?.data || error.message);
        throw error;
    }
}

export const SetPagePermission = async (req) => {
    try {
        const response = await api.post("/Admin/SetPagePermission", req);
        return response.data;
    } catch (error) {
        console.error("SetPagePermission:", error.response?.data || error.message);
        throw error;
    }
}