import api from './api.js'

// ========================================
// *Master's API's
// ========================================

// ?===========================
// * BRANCH MASTER API'S
// ?===========================

export const GetAllBranches = async (req) => {
    try {
        const response = await api.get("/Master/GetAllBranches", req);
        return response.data;
    } catch (error) {
        console.error("GetAllBranches:", error.response?.data || error.message);
        throw error;
    }
}


export const CreateBranch = async (req) => {
    try {
        const response = await api.post("/Master/CreateBranch", req);
        return response.data;
    } catch (error) {
        console.error("CreateBranch:", error.response?.data || error.message);
        throw error;
    }
}


export const UpdateBranch = async (req) => {
    try {
        const response = await api.put("/Master/UpdateBranch", req);
        return response.data;
    } catch (error) {
        console.error("UpdateBranch:", error.response?.data || error.message);
        throw error;
    }
}


// ?===========================
// * BUSINESS TRADE MASTER API'S
// ?===========================

export const GetAllBusinessTrades = async (req) => {
    try {
        const response = await api.get("/Master/GetAllBusinessTrades", req);
        return response.data;
    } catch (error) {
        console.error("GetAllBusinessTrades:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateBusinessTrade = async (req) => {
    try {
        const response = await api.post("/Master/CreateBusinessTrade", req);
        return response.data;
    } catch (error) {
        console.error("CreateBusinessTrade:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateBusinessTrade = async (req) => {
    try {
        const response = await api.put("/Master/UpdateBusinessTrade", req);
        return response.data;
    } catch (error) {
        console.error("UpdateBusinessTrade:", error.response?.data || error.message);
        throw error;
    }
}


// ?===========================
// * LEAD SOURCE MASTER API'S
// ?===========================

export const GetAllLeadSources = async (req) => {
    try {
        const response = await api.get("/Master/GetAllLeadSources", req);
        return response.data;
    } catch (error) {
        console.error("GetAllLeadSources:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateLeadSource = async (req) => {
    try {
        const response = await api.post("/Master/CreateLeadSource", req);
        return response.data;
    } catch (error) {
        console.error("CreateLeadSource:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateLeadSource = async (req) => {
    try {
        const response = await api.put("/Master/UpdateLeadSource", req);
        return response.data;
    } catch (error) {
        console.error("UpdateLeadSource:", error.response?.data || error.message);
        throw error;
    }
}

// ?===========================
// * BANK MASTER API'S
// ?===========================

export const GetAllBanks = async (req) => {
    try {
        const response = await api.get("/Master/GetAllBanks", req);
        return response.data;
    } catch (error) {
        console.error("GetAllBanks:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateBank = async (req) => {
    try {
        const response = await api.post("/Master/CreateBank", req);
        return response.data;
    } catch (error) {
        console.error("CreateBank:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateBank = async (req) => {
    try {
        const response = await api.put("/Master/UpdateBank", req);
        return response.data;
    } catch (error) {
        console.error("UpdateBank:", error.response?.data || error.message);
        throw error;
    }
}

// ?===========================
// * DOCUMENT MASTER API'S
// ?===========================


export const GetAllDocumentTypes = async (req) => {
    try {
        const response = await api.get("/Master/GetAllDocumentTypes", req);
        return response.data;
    } catch (error) {
        console.error("GetAllDocumentTypes:", error.response?.data || error.message);
        throw error;
    }
}

// export const CreateDocumentType = async (req) => {
//     try {
//         const response = await api.post("/Master/CreateDocumentType", req);
//         return response.data;
//     } catch (error) {
//         console.error("CreateDocumentType:", error.response?.data || error.message);
//         throw error;
//     }
// }

export const CreateDocumentType = async (req) => {
  try {
    const response = await api.post("/Master/CreateDocumentType", req,
      { headers: { "Content-Type": "multipart/form-data",},},
    );

    return response.data;
  } catch (error) {
    console.error("CreateDocumentType:", error.response?.data || error.message,);
    throw error;
  }
};

export const UpdateDocumentType = async (req) => {
    try {
        const response = await api.put("/Master/UpdateDocumentType", req,
            { headers: { "Content-Type": "multipart/form-data",},},
        );
        return response.data;
    } catch (error) {
        console.error("UpdateDocumentType:", error.response?.data || error.message);
        throw error;
    }
}


// ?===========================
// * BUSINESS TYPE MASTER API'S
// ?===========================


export const GetAllBusinessTypes = async (req) => {
    try {
        const response = await api.get("/Master/GetAllBusinessTypes", req);
        return response.data;
    } catch (error) {
        console.error("GetAllBusinessTypes:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateBusinessType = async (req) => {
    try {
        const response = await api.post("/Master/CreateBusinessType", req);
        return response.data;
    } catch (error) {
        console.error("CreateBusinessType:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateBusinessType = async (req) => {
    try {
        const response = await api.put("/Master/UpdateBusinessType", req);
        return response.data;
    } catch (error) {
        console.error("UpdateBusinessType:", error.response?.data || error.message);
        throw error;
    }
}


// ?===========================
// * DEPARTMENT MASTER API'S
// ?===========================


export const GetAllDepartments = async (req) => {
    try {
        const response = await api.get("/Master/GetAllDepartments", req);
        return response.data;
    } catch (error) {
        console.error("GetAllDepartments:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateDepartment = async (req) => {
    try {
        const response = await api.post("/Master/CreateDepartment", req);
        return response.data;
    } catch (error) {
        console.error("CreateDepartment:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateDepartment = async (req) => {
    try {
        const response = await api.put("/Master/UpdateDepartment", req);
        return response.data;
    } catch (error) {
        console.error("UpdateDepartment:", error.response?.data || error.message);
        throw error;
    }
}


// ?===========================
// * DESIGNATION MASTER API'S
// ?===========================


export const GetAllDesignations = async (req) => {
    try {
        const response = await api.get("/Master/GetAllDesignations", req);
        return response.data;
    } catch (error) {
        console.error("GetAllDesignations:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateDesignation = async (req) => {
    try {
        const response = await api.post("/Master/CreateDesignation", req);
        return response.data;
    } catch (error) {
        console.error("CreateDesignation:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateDesignation = async (req) => {
    try {
        const response = await api.put("/Master/UpdateDesignation", req);
        return response.data;
    } catch (error) {
        console.error("UpdateDesignation:", error.response?.data || error.message);
        throw error;
    }
}


// ?===========================
// * EMPLOYEMENT TYPE MASTER API'S
// ?===========================


export const GetAllEmploymentTypes = async (req) => {
    try {
        const response = await api.get("/Master/GetAllEmploymentTypes", req);
        return response.data;
    } catch (error) {
        console.error("GetAllEmploymentTypes:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateEmploymentType = async (req) => {
    try {
        const response = await api.post("/Master/CreateEmploymentType", req);
        return response.data;
    } catch (error) {
        console.error("CreateEmploymentType:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateEmploymentType = async (req) => {
    try {
        const response = await api.put("/Master/UpdateEmploymentType", req);
        return response.data;
    } catch (error) {
        console.error("UpdateEmploymentType:", error.response?.data || error.message);
        throw error;
    }
}


// ?===========================
// * RELATIONSHIP MASTER API'S
// ?===========================


export const GetAllRelations = async (req) => {
    try {
        const response = await api.get("/Master/GetAllRelations", req);
        return response.data;
    } catch (error) {
        console.error("GetAllRelations:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateRelation = async (req) => {
    try {
        const response = await api.post("/Master/CreateRelation", req);
        return response.data;
    } catch (error) {
        console.error("CreateRelation:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateRelation = async (req) => {
    try {
        const response = await api.put("/Master/UpdateRelation", req);
        return response.data;
    } catch (error) {
        console.error("UpdateRelation:", error.response?.data || error.message);
        throw error;
    }
}


// ?===========================
// * SECTOR MASTER API'S
// ?===========================

export const GetAllSectors = async (req) => {
    try {
        const response = await api.get("/Master/GetAllSectors", req);
        return response.data;
    } catch (error) {
        console.error("GetAllSectors:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateSector = async (req) => {
    try {
        const response = await api.post("/Master/CreateSector", req);
        return response.data;
    } catch (error) {
        console.error("CreateSector:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateSector = async (req) => {
    try {
        const response = await api.put("/Master/UpdateSector", req);
        return response.data;
    } catch (error) {
        console.error("UpdateSector:", error.response?.data || error.message);
        throw error;
    }
}


// ?===========================
// * RELIGION MASTER API'S
// ?===========================
export const GetAllReligions = async (req) => {
    try {
        const response = await api.get("/Master/GetAllReligions", req);
        return response.data;
    } catch (error) {
        console.error("GetAllReligions:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateReligion = async (req) => {
    try {
        const response = await api.post("/Master/CreateReligion", req);
        return response.data;
    } catch (error) {
        console.error("CreateReligion:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateReligion = async (req) => {
    try {
        const response = await api.put("/Master/UpdateReligion", req);
        return response.data;
    } catch (error) {
        console.error("UpdateReligion:", error.response?.data || error.message);
        throw error;
    }
}



// ?===========================
// * CASTE MASTER API'S
// ?===========================
export const GetAllCastes = async (req) => {
    try {
        const response = await api.get("/Master/GetAllCastes", req);
        return response.data;
    } catch (error) {
        console.error("GetAllCastes:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateCaste = async (req) => {
    try {
        const response = await api.post("/Master/CreateCaste", req);
        return response.data;
    } catch (error) {
        console.error("CreateCaste:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateCaste = async (req) => {
    try {
        const response = await api.put("/Master/UpdateCaste", req);
        return response.data;
    } catch (error) {
        console.error("UpdateCaste:", error.response?.data || error.message);
        throw error;
    }
}


// ?===========================
// * GENDER MASTER API'S
// ?===========================

export const GetAllGenders = async (req) => {
    try {
        const response = await api.get("/Master/GetAllGenders", req);
        return response.data;
    } catch (error) {
        console.error("GetAllGenders:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateGender = async (req) => {
    try {
        const response = await api.post("/Master/CreateGender", req);
        return response.data;
    } catch (error) {
        console.error("CreateGender:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateGender = async (req) => {
    try {
        const response = await api.put("/Master/UpdateGender", req);
        return response.data;
    } catch (error) {
        console.error("UpdateGender:", error.response?.data || error.message);
        throw error;
    }
}



// ?===========================
// * RESIDENCE TYPE MASTER API'S
// ?===========================

export const GetAllResidenceTypes = async (req) => {
    try {
        const response = await api.get("/Master/GetAllResidenceTypes", req);
        return response.data;
    } catch (error) {
        console.error("GetAllResidenceTypes:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateResidenceType = async (req) => {
    try {
        const response = await api.post("/Master/CreateResidenceType", req);
        return response.data;
    } catch (error) {
        console.error("CreateResidenceType:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateResidenceType = async (req) => {
    try {
        const response = await api.put("/Master/UpdateResidenceType", req);
        return response.data;
    } catch (error) {
        console.error("UpdateResidenceType:", error.response?.data || error.message);
        throw error;
    }
}

// ?===========================
// * Loan Purpose MASTER API'S
// ?===========================

export const GetAllLoanPurposes = async (req) => {
    try {
        const response = await api.get("/Master/GetAllLoanPurposes", req);
        return response.data;
    } catch (error) {
        console.error("GetAllLoanPurposes:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateLoanPurpose = async (req) => {
    try {
        const response = await api.post("/Master/CreateLoanPurpose", req);
        return response.data;
    } catch (error) {
        console.error("CreateLoanPurpose:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateLoanPurpose = async (req) => {
    try {
        const response = await api.put("/Master/UpdateLoanPurpose", req);
        return response.data;
    } catch (error) {
        console.error("UpdateLoanPurpose:", error.response?.data || error.message);
        throw error;
    }
}


// ?===========================
// * Loan Sub Purpose MASTER API'S
// ?===========================

export const GetAllLoanSubPurposes = async (req) => {
    try {
        const response = await api.get("/Master/GetAllLoanSubPurpose", req);
        return response.data;
    } catch (error) {
        console.error("GetAllLoanSubPurposes:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateLoanSubPurpose = async (req) => {
    try {
        const response = await api.post("/Master/CreateLoanSubPurpose", req);
        return response.data;
    } catch (error) {
        console.error("CreateLoanSubPurpose:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateLoanSubPurpose = async (req) => {
    try {
        const response = await api.put("/Master/UpdateLoanSubPurpose", req);
        return response.data;
    } catch (error) {
        console.error("UpdateLoanSubPurpose:", error.response?.data || error.message);
        throw error;
    }
}


// ?===========================
// * PD Questions MASTER API'S
// ?===========================
export const GetAllPDQuestions = async (req) => {
    try {
        const response = await api.get("/Master/GetAllQuestionnaires", req);
        return response.data;
    } catch (error) {
        console.error("GetAllPDQuestions:", error.response?.data || error.message);
        throw error;
    }
}

export const CreatePDQuestion = async (req) => {
    try {
        const response = await api.post("/Master/CreateQuestionnaire", req);
        return response.data;
    } catch (error) {
        console.error("CreatePDQuestion:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdatePDQuestion = async (req) => {
    try {
        const response = await api.put("/Master/UpdateQuestionnaire", req);
        return response.data;
    } catch (error) {
        console.error("UpdatePDQuestion:", error.response?.data || error.message);
        throw error;
    }
}



// ?===========================
// * PD Questions Category MASTER API'S
// ?===========================
export const GetAllQuestionCategories = async (req) => {
    try {
        const response = await api.get("/Master/GetAllQuestionCategorys", req);
        return response.data;
    } catch (error) {
        console.error("GetAllQuestionCategories:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateQuestionCategory = async (req) => {
    try {
        const response = await api.post("/Master/CreateQuestionCategory", req);
        return response.data;
    } catch (error) {
        console.error("CreateQuestionCategory:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateQuestionCategory = async (req) => {
    try {
        const response = await api.put("/Master/UpdateQuestionCategory", req);
        return response.data;
    } catch (error) {
        console.error("UpdateQuestionCategory:", error.response?.data || error.message);
        throw error;
    }
}


// ?===========================
// * LOAN PRODUCT MASTER API'S
// ?===========================
export const GetAllLoanProducts = async (req) => {
    try {
        const response = await api.get("/Master/GetAllProducts", req);
        return response.data;
    } catch (error) {
        console.error("GetAllLoanTypesProducts:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateLoanProduct = async (req) => {
    try {
        const response = await api.post("/Master/CreateProduct", req);
        return response.data;
    } catch (error) {
        console.error("CreateLoanProduct:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateLoanProduct = async (req) => {
    try {
        const response = await api.put("/Master/UpdateProduct", req);
        return response.data;
    } catch (error) {
        console.error("UpdateLoanProduct:", error.response?.data || error.message);
        throw error;
    }
}



// ?===========================
// * LOAN Type MASTER API'S
// ?===========================
export const GetAllLoanTypes = async (req) => {
    try {
        const response = await api.get("/Master/GetAllLoanTypes", req);
        return response.data;
    } catch (error) {
        console.error("GetAllLoanTypes:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateLoanType = async (req) => {
    try {
        const response = await api.post("/Master/CreateLoanType", req);
        return response.data;
    } catch (error) {
        console.error("CreateLoanType:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateLoanType = async (req) => {
    try {
        const response = await api.put("/Master/UpdateLoanType", req);
        return response.data;
    } catch (error) {
        console.error("UpdateLoanType:", error.response?.data || error.message);
        throw error;
    }
}


// ?===========================
// * GetAllBCPartner MASTER API'S
// ?===========================

export const GetAllBCPartner = async (req) => {
    try {
        const response = await api.get("/Master/GetAllBCPartner", req);
        return response.data;
    } catch (error) {
        console.error("GetAllBCPartner:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateBCPartner = async (req) => {
    try {
        const response = await api.put("/Master/UpdateBCPartner", req);
        return response.data;
    } catch (error) {
        console.error("UpdateBCPartner:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateBCPartner = async (req) => {
    try {
        const response = await api.post("/Master/CreateBCPartner", req);
        return response.data;
    } catch (error) {
        console.error("CreateBCPartner:", error.response?.data || error.message);
        throw error;
    }
}

// ?===========================
// * Zone MASTER API'S
// ?===========================

export const GetAllZones = async (req) => {
    try {
        const response = await api.get("/Master/GetAllZones", req);
        return response.data;
    } catch (error) {
        console.error("GetAllZones:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateUpdateZone = async (req) => {
    try {
        const response = await api.post("/Master/CreateUpdateZone", req);
        return response.data;
    } catch (error) {
        console.error("CreateUpdateZone:", error.response?.data || error.message);
        throw error;
    }
}

// ?===========================
// * Region MASTER API'S
// ?===========================

export const GetAllRegions = async (req) => {
    try {
        const response = await api.get("/Master/GetAllRegions", req);
        return response.data;
    } catch (error) {
        console.error("GetAllRegions:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateUpdateRegion = async (req) => {
    try {
        const response = await api.post("/Master/CreateUpdateRegion", req);
        return response.data;
    } catch (error) {
        console.error("CreateUpdateRegion:", error.response?.data || error.message);
        throw error;
    }
}

// ?===========================
// * Area MASTER API'S
// ?===========================

export const GetAllAreas = async (req) => {
    try {
        const response = await api.get("/Master/GetAllAreas", req);
        return response.data;
    } catch (error) {
        console.error("GetAllAreas:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateUpdateArea = async (req) => {
    try {
        const response = await api.post("/Master/CreateUpdateArea", req);
        return response.data;
    } catch (error) {
        console.error("CreateUpdateArea:", error.response?.data || error.message);
        throw error;
    }
}



// ?===========================
// * TELLECALLER QUETION MASTER API'S
// ?===========================

export const GetAllTelecallerQuestions = async (req) => {
    try {
        const response = await api.get("/Master/GetAllTelecallerQuestions", req);
        return response.data;
    } catch (error) {
        console.error("GetAllTelecallerQuestions:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateTelecallerQuestion = async (req) => {
    try {
        const response = await api.put("/Master/UpdateTelecallerQuestion", req);
        return response.data;
    } catch (error) {
        console.error("UpdateTelecallerQuestion:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateTelecallerQuestion = async (req) => {
    try {
        const response = await api.post("/Master/CreateTelecallerQuestion", req);
        return response.data;
    } catch (error) {
        console.error("CreateTelecallerQuestion:", error.response?.data || error.message);
        throw error;
    }
}

// ?===========================
// * COUNTRY MASTER API'S
// ?===========================

export const GetAllOccupation = async (req) => {
    try {
        const response = await api.get("/Master/GetAllOccupation", req);
        return response.data;
    } catch (error) {
        console.error("GetAllOccupation:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateOccupation = async (req) => {
    try {
        const response = await api.put("/Master/UpdateOccupation", req);
        return response.data;
    } catch (error) {
        console.error("UpdateOccupation:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateOccupation = async (req) => {
    try {
        const response = await api.post("/Master/CreateOccupation", req);
        return response.data;
    } catch (error) {
        console.error("CreateOccupation:", error.response?.data || error.message);
        throw error;
    }
}



// ?===========================
// * COUNTRY MASTER API'S
// ?===========================

export const GetAllCountry = async (req) => {
    try {
        const response = await api.get("/Master/GetAllCountry", req);
        return response.data;
    } catch (error) {
        console.error("GetAllCountry:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateCountry = async (req) => {
    try {
        const response = await api.put("/Master/UpdateCountry", req);
        return response.data;
    } catch (error) {
        console.error("UpdateCountry:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateCountry = async (req) => {
    try {
        const response = await api.post("/Master/CreateCountry", req);
        return response.data;
    } catch (error) {
        console.error("CreateCountry:", error.response?.data || error.message);
        throw error;
    }
}



// ?===========================
// * State MASTER API'S
// ?===========================

export const GetAllState = async (req) => {
    try {
        const response = await api.get("/Master/GetAllState", req);
        return response.data;
    } catch (error) {
        console.error("GetAllState:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateState = async (req) => {
    try {
        const response = await api.put("/Master/UpdateState", req);
        return response.data;
    } catch (error) {
        console.error("UpdateState:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateState = async (req) => {
    try {
        const response = await api.post("/Master/CreateState", req);
        return response.data;
    } catch (error) {
        console.error("CreateState:", error.response?.data || error.message);
        throw error;
    }
}


// ?===========================
// * State MASTER API'S
// ?===========================

export const GetAllDistrict = async (req) => {
    try {
        const response = await api.get("/Master/GetAllDistrict", req);
        return response.data;
    } catch (error) {
        console.error("GetAllDistrict:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateDistrict = async (req) => {
    try {
        const response = await api.put("/Master/UpdateDistrict", req);
        return response.data;
    } catch (error) {
        console.error("UpdateDistrict:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateDistrict = async (req) => {
    try {
        const response = await api.post("/Master/CreateDistrict", req);
        return response.data;
    } catch (error) {
        console.error("CreateDistrict:", error.response?.data || error.message);
        throw error;
    }
}


// ?===========================
// * FY MASTER API'S
// ?===========================

export const GetAllFinancialYears = async (req) => {
    try {
        const response = await api.get("/Master/GetAllFinancialYears", req);
        return response.data;
    } catch (error) {
        console.error("GetAllFinancialYears:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateFinancialYears = async (req) => {
    try {
        const response = await api.put("/Master/UpdateFinancialYears", req);
        return response.data;
    } catch (error) {
        console.error("UpdateFinancialYears:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateFinancialYears = async (req) => {
    try {
        const response = await api.post("/Master/CreateFinancialYears", req);
        return response.data;
    } catch (error) {
        console.error("CreateFinancialYears:", error.response?.data || error.message);
        throw error;
    }
}


// ?===========================
// * Payment Mode MASTER API'S
// ?===========================

export const GetAllPaymentMode = async (req) => {
    try {
        const response = await api.get("/Master/GetAllPaymentMode", req);
        return response.data;
    } catch (error) {
        console.error("GetAllPaymentMode:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdatePaymentMode = async (req) => {
    try {
        const response = await api.put("/Master/UpdatePaymentMode", req);
        return response.data;
    } catch (error) {
        console.error("UpdatePaymentMode:", error.response?.data || error.message);
        throw error;
    }
}

export const CreatePaymentMode = async (req) => {
    try {
        const response = await api.post("/Master/CreatePaymentMode", req);
        return response.data;
    } catch (error) {
        console.error("CreatePaymentMode:", error.response?.data || error.message);
        throw error;
    }
}



// ?===========================
// * Payment Mode MASTER API'S
// ?===========================

export const GetAllCompanyBankName = async (req) => {
    try {
        const response = await api.get("/Master/GetAllCompanyBankName", req);
        return response.data;
    } catch (error) {
        console.error("GetAllCompanyBankName:", error.response?.data || error.message);
        throw error;
    }
}

export const UpdateCompanyBankName = async (req) => {
    try {
        const response = await api.put("/Master/UpdateCompanyBankName", req);
        return response.data;
    } catch (error) {
        console.error("UpdateCompanyBankName:", error.response?.data || error.message);
        throw error;
    }
}

export const CreateCompanyBankName = async (req) => {
    try {
        const response = await api.post("/Master/CreateCompanyBankName", req);
        return response.data;
    } catch (error) {
        console.error("CreateCompanyBankName:", error.response?.data || error.message);
        throw error;
    }
}

