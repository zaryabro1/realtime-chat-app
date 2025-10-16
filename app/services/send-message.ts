import { Message } from "@/types/global";
import { axiosInstance } from "@/utils/axios-instance";

interface ISendMessageRequestBody extends Message {}

interface ISendMessageResponseBody {
  success: boolean;
  message: string;
}

export const sendMessageRequest = async (
  message: ISendMessageRequestBody
): Promise<ISendMessageResponseBody> => {
  try {
    const response = await axiosInstance.post("/send-message", { ...message });
    return response.data;
  } catch (error: any) {
    throw new Error(JSON.stringify(error.response.data));
  }
};
