import api from "./api.js";

// ========================================
// *REPORTS
// ========================================


export const GetImportedData = async (req) => {
    try {
        const response = await api.post("/ExcelImport/GetImportedData", req);
        console.log(response);
        
        return response.data;
    } catch (error) {
        console.error("GetImportedData:", error.response?.data || error.message);
        throw error;
    }
};