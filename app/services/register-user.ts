"use server";

import { User } from "@/types/global";
import { axiosInstance } from "@/utils/axios-instance";

interface IRegisterRequestBody extends User {}

interface IRegisterResponseBody {
  success: boolean;
  message: string;
  data: User;
}

export const registerUser = async (
  username: IRegisterRequestBody
): Promise<IRegisterResponseBody> => {
  // throw new Error("test error" + username);
  try {
    const response = await axiosInstance.post("/join", { ...username });
    return response.data;
  } catch (error: any) {
    throw new Error(JSON.stringify(error.response.data));
  }
};
