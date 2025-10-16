import { getChat } from "@/services/get-chat";
import { getRegisteredUsers } from "@/services/get-registered-users";
import { useEffect, useState } from "react";

export const useChat = () => {
  const [messages, setMessages] = useState<string[]>([]);
  const [users, setUsers] = useState<string[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const getUsers = await getRegisteredUsers();
      const getMessages = await getChat();
      setMessages(getMessages);
      setUsers(getUsers);
    };
    fetchData();
  }, []);

  return { messages, users };
};
