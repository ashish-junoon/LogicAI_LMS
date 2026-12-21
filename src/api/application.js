import api from "./api.js";

// ========================================
// *Application Related API's
// ========================================

//? Listing API's
//* =====================================

export const GetAllApplications = async (req) => {
    try {
        const response = await api.post("/CommonLoan/GetAllCustomerDetails", req);
        return response.data;
    } catch (error) {
        console.error("GetAllApplications:", error.response?.data || error.message);
        throw error;
    }
};

export const GetFlowHistory = async (req) => {
    try {
        const response = await api.post("/CommonLoan/GetFlowHistory", req);
        return response.data;
    } catch (error) {
        console.error("GetFlowHistory:", error.response?.data || error.message);
        throw error;
    }
};

export const GetApplicantDocumentDetails = async (req) => {
    try {
        const response = await api.post("/CommonLoan/GetApplicantDocumentDetails", req);
        return response.data;
    } catch (error) {
        console.error("GetApplicantDocumentDetails:", error.response?.data || error.message);
        throw error;
    }
};

export const SettingApplicationStep = async (req) => {
    try {
        const response = await api.post("/CommonLoan/SettingApplicationStep", req);
        return response.data;
    } catch (error) {
        console.error("SettingApplicationStep:", error.response?.data || error.message);
        throw error;
    }
}

export const CustomerDetails = async (req) => {
    try {
        const response = await api.post(
            "/CommonLoan/CustomerDetails",
            req,
            { timeout: 30000 },
        );

        return response.data;
    } catch (error) {
        console.error("CustomerDetails:", error.response?.data || error.message);
        throw error;
    }
};


// save form edits/ user details api
export const SaveMarketSurvey = async (req) => {
    try {
        const response = await api.post("/LOS/SaveMarketSurvey", req);
        return response.data;
    } catch (error) {
        console.error("SaveMarketSurvey:", error.response?.data || error.message);
        throw error;
    }
}

export const SaveApplicantDetails = async (req) => {
    try {
        const response = await api.post("/LOS/SaveKycAddress", req);
        return response.data;
    } catch (error) {
        console.error("SaveApplicantDetails:", error.response?.data || error.message);
        throw error;
    }
}

export const SaveBankDetails = async (req) => {
    try {
        const response = await api.post("/LOS/SaveBankDetails", req);
        return response.data;
    } catch (error) {
        console.error("SaveBankDetails:", error.response?.data || error.message);
        throw error;
    }
}

export const SaveCoBorrower = async (req) => {
    try {
        const response = await api.post("/LOS/SaveCoBorrower", req);
        return response.data;
    } catch (error) {
        console.error("SaveCoBorrower:", error.response?.data || error.message);
        throw error;
    }
}

export const SaveCashflow = async (req) => {
    try {
        const response = await api.post("/LOS/SaveCashflow", req);
        return response.data;
    } catch (error) {
        console.error("SaveCashflow:", error.response?.data || error.message);
        throw error;
    }
}

export const SaveLoanInfo = async (req) => {
    try {
        const response = await api.post("/LOS/SaveLoanDetails", req);
        return response.data;
    } catch (error) {
        console.error("SaveCashflow:", error.response?.data || error.message);
        throw error;
    }
}

export const GetRepaymentSchedule = async (req) => {
    try {
        const response = await api.post("/Master/GetRepaymentSchedule", req);
        return response.data;
    } catch (error) {
        console.error("GetRepaymentSchedule:", error.response?.data || error.message);
        throw error;
    }
}

export const SaveOtherDocuments = async (req) => {
    try {
        const response = await api.post("/LOS/SaveDocumentDetails", req);
        return response.data;
    } catch (error) {
        console.error("SaveBankDetails:", error.response?.data || error.message);
        throw error;
    }
}
export const SaveAdditionalRemark = async (req) => {
    try {
        const response = await api.post("/LOS/SaveAdditionalRemark", req);
        return response.data;
    } catch (error) {
        console.error("SaveAdditionalRemark:", error.response?.data || error.message);
        throw error;
    }
};

export const SaveVendorMapping = async (req) => {
    try {
        const response = await api.post("/LOS/SaveVendorMapping", req);
        return response.data;
    } catch (error) {
        console.error("SaveVendorMapping:", error.response?.data || error.message);
        throw error;
    }
};

// export const UpdateDisbursement = async (req) => {
//     try {
//         const response = await api.post("/LOS/UpdateDisbursement", req);
//         return response.data;
//     } catch (error) {
//         console.error("UpdateDisbursement:", error.response?.data || error.message);
//         throw error;
//     }
// };

export const UpdateDisbursement = async (req) => {
    try {
        const response = await api.post("/Disbursement/UpdateDisbursement", req);
        return response.data;
    } catch (error) {
        console.error("UpdateDisbursement:", error.response?.data || error.message);
        throw error;
    }
};


export const CAMREPORT = async (req) => {
    try {
        const response = await api.post("/CAM/CAMREPORT", req);
        return response.data;
    } catch (error) {
        console.error("CAMREPORT:", error.response?.data || error.message);
        throw error;
    }
}

// Save Telle-Calling Question's answer
export const SaveQuestionDetails = async (req) => {
    try {
        const response = await api.post("/LOS/SaveQuestionDetails", req);
        return response.data;
    } catch (error) {
        console.error("SaveQuestionDetails:", error.response?.data || error.message);
        throw error;
    }
};


// Get loan documents
export const GenerateLoanDocuments = async (req) => {
    try {
        const response = await api.post("/LoanDocuments/GenerateLoanDocuments", req);
        return response.data;
    } catch (error) {
        console.error("GenerateLoanDocuments:", error.response?.data || error.message);
        throw error;
    }
};


// Get loan id
export const GenerateLoanId = async (req) => {
    try {
        const response = await api.post("/LOS/GenerateLoanId", req);
        return response.data;
    } catch (error) {
        console.error("GenerateLoanId:", error.response?.data || error.message);
        throw error;
    }
};



