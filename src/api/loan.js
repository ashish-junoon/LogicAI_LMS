import api from "./api.js";

// ========================================
// *Loan Related API's
// ========================================

//? Listing API's
//* =====================================

// export const GetAllLoans = async (params) => {
//     try {
//         const response = await api.post("/loans/GetAllLoanDetails", {
//             params: {
//                 page: params?.pageNo || 1,
//                 page_size: params?.page_size || 10
//             }
//         });
//         return response.data;
//     } catch (error) {
//         console.error("GetAllLoans:", error.response?.data || error.message);
//         throw error;
//     }
// }

export const GetAllLoans = async ({
  pageNo = 1,
  page_size = 10,
  searchText = "",
}) => {
  try {
    const response = await api.post(
      "/loans/GetAllLoanDetails",
      {
        search_text: searchText,
      },
      {
        params: {
          page: pageNo,
          page_size: page_size,
        },
      },
    );

    return response.data;
  } catch (error) {
    console.error("GetAllLoans:", error.response?.data || error.message);

    throw error;
  }
};

export const GetLoanById = async (params) => {
  try {
    const response = await api.get(
      `/Loans/GetLoanDetailById/${encodeURIComponent(params.loan_id)}/${params.product_code}`,
    );
    return response.data;
  } catch (error) {
    console.error("GetAllLoans:", error.response?.data || error.message);
    throw error;
  }
};


//// get active loans & details

// loan details
export const GetActiveLoans = async (req) => {
  try {
    const response = await api.post("/LMS/GetActiveLoans", req);
    return response.data;
  } catch (error) {
    console.error("GetActiveLoans:", error.response?.data || error.message);
    throw error;
  }
};

// emi details
export const GetEMIRepaymentList = async (req) => {
  try {
    const response = await api.post("/LMS/GetEMIRepaymentList", req);
    return response.data;
  } catch (error) {
    console.error("GetEMIRepaymentList:", error.response?.data || error.message);
    throw error;
  }
};

// get active loan details
export const GetPreDisbursmentDetails = async (req) => {
  try {
    const response = await api.post("/LMS/GetPreDisbursmentDetails", req);
    return response.data;
  } catch (error) {
    console.error("GetPreDisbursmentDetails:", error.response?.data || error.message);
    throw error;
  }
};


