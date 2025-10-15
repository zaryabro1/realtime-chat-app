import { axiosInstance } from "@/utils/axios-instance";

export const getRegisteredUsers = async () => {
  const response = await axiosInstance.get("/users");
  return response.data.data; // Extract the data array from the response
};
