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
  try {
    const response = await axiosInstance.post("/join", { ...username });
    return response.data.data; // Extract the data array from the response
  } catch (error) {
    throw new Error("Failed to register user");
  }
};
