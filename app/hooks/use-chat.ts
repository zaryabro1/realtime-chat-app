import { getChat } from "@/services/get-chat";
import { getRegisteredUsers } from "@/services/get-registered-users";
import { sendMessageRequest } from "@/services/send-message";
import { useEffect, useState } from "react";

export const useChat = () => {
  const [messages, setMessages] = <any>useState([]);
  const [users, setUsers] = useState<string[]>([]);
  const [currentUsername, setCurrentUsername] = useState<string>("");
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const sendMessage = async (message: string, username: string): Promise<any> => {
    try {
      const response = await sendMessageRequest({username, message});
      return response;
    } catch (error: any) {
      setError(JSON.stringify(error.response.data));
    }
  };

  useEffect(() => {
    setLoading(true);
    const fetchData = async () => {
      const getUsers = await getRegisteredUsers();
      const getMessages = await getChat();
      console.log("getMessages:");
      console.log(getMessages);
      setMessages(getMessages);
      setUsers(getUsers);
    };
    setCurrentUsername(localStorage.getItem("username") || "");
    fetchData();
    setLoading(false);
  }, []);

  return { messages, users, currentUsername, setMessages, text, setText, error, loading, sendMessage };
};
