import { axiosInstance } from "@/utils/axios-instance";

export const getChat = async () => {
  const response = await axiosInstance.get("/chat");
  return response.data.data; // Extract the data array from the response
};
