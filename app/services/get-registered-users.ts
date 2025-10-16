"use server";
import { axiosInstance } from "@/utils/axios-instance";

export const getRegisteredUsers = async () => {
  try {
    const response = await axiosInstance.get("/users");
    return response.data.data;
  } catch (error: any) {
    throw new Error(JSON.stringify(error.response.data));
  }
};
