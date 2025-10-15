import { Message } from "@/types/global";
import { axiosInstance } from "@/utils/axios-instance";

interface ISendMessageRequestBody extends Message {}

interface ISendMessageResponseBody {
  success: boolean;
  message: string;
}

export const sendMessage = async (
  message: ISendMessageRequestBody
): Promise<ISendMessageResponseBody> => {
  const response = await axiosInstance.post("/send-message", { ...message });
  return response.data.data; // Extract the data array from the response
};
