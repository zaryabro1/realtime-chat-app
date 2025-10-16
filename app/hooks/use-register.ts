import { registerUser } from "@/services/register-user";
import { useState } from "react";
import {toast} from 'react-toastify';
export const useRegister = () => {
  const [data, setData] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const registerUsername = async (username: string) => {
    localStorage.setItem("username", username);
    try {
      setLoading(true);
      const userRegisterd = await registerUser({ username });
      return userRegisterd.data;
    } catch (error: any) {
      error = JSON.parse(error.message)
      toast.error(error.message);
      setError(error.message);
      setLoading(false);
      throw error;
    }
  };

  return { user: data, registerUsername, error, setError, loading, setLoading };
};


