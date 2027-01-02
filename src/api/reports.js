import api from "./api.js";

// ========================================
// *REPORTS
// ========================================


export const GetImportedData = async (req) => {
    try {
        const response = await api.post("/ExcelImport/GetImportedData", req);
        return response.data;
    } catch (error) {
        console.error("GetImportedData:", error.response?.data || error.message);
        throw error;
    }
};

export const GetExcelUrl = async (req) => {
    try {
        const response = await api.post("/ExcelImport/GetExcelUrl", req);        
        return response.data;
    } catch (error) {
        console.error("GetExcelUrl:", error.response?.data || error.message);
        throw error;
    }
};