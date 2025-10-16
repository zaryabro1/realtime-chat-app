import { registerUser } from "@/services/register-user";
import { register } from "module";
import { useState } from "react";

export const useRegister = () => {
  const [user, setUser] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const registerUsername = async (username: string) => {
    localStorage.setItem("username", username);
    setUser(username);
    try {
      const userRegisterd = await registerUser({ username });
      return userRegisterd;
    } catch (e: any) {
      setError("Error occured:" + e);
    }
  };

  return { user, error, registerUsername };
};
