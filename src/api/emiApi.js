import api from "./api";

// ManualEmiCollection
export const ManualEmiCollection = async (req) => {
  try {
    const response = await api.post("/EmiCollection/ManualEmiCollection", req);
    return response.data;
  } catch (error) {
    console.error("ManualEmiCollection:", error.response?.data || error.message);
    throw error;
  }
};