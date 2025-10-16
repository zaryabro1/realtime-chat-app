"use client";

import type React from "react";

import { useCallback, useMemo, useState } from "react";

import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useRegister } from "@/hooks/use-register";
import { cn } from "@/lib/utils";
import { toast } from 'react-toastify';
import { Loader2 } from "lucide-react";
export default function RegisterForm() {
  const router = useRouter();
  const { user, registerUsername, error, setError, loading, setLoading } = useRegister();
  const [value, setValue] = useState("");
  

  const onSubmit = async (e) => {
    e.preventDefault();
   
    const username = value.trim();
      
    await registerUsername(username);
    console.log("error:", error);
    if (error == null){
      setLoading(false);
      router.push("/chat");
    }
      
      
  };

  return (
    <Card className="bg-card text-card-foreground">
      <CardHeader>
        <CardTitle className="text-balance">Join the Public Chat</CardTitle>
        <CardDescription>Pick a unique username to continue</CardDescription>
      </CardHeader>
      <CardContent>
        {error && <p className="text-red-500">{error}</p>}
        <form onSubmit={onSubmit} className="flex items-center gap-2">
          <Input
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError(null);
            }}
            placeholder="Choose a username"
            className={cn("flex-1")}
            maxLength={24}
            autoFocus
          />
          <Button disabled={loading} type="submit" variant="default" className="shrink-0">
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : "Enter"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
