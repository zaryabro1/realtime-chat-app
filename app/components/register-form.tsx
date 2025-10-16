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

export default function RegisterForm() {
  const router = useRouter();
  const { user, registerUsername, error } = useRegister();
  const [value, setValue] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      const username = value.trim();
      await registerUsername(username);
      
      if (error) {
        console.error("error while registering user", error);
        return;
      }

      router.push("/chat");
    } catch (e) {
      console.error("error while registering user", e);
    }
  };

  return (
    <Card className="bg-card text-card-foreground">
      <CardHeader>
        <CardTitle className="text-balance">Join the Public Chat</CardTitle>
        <CardDescription>Pick a unique username to continue</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="flex items-center gap-2">
          <Input
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
            }}
            placeholder="Choose a username"
            className={cn("flex-1")}
            maxLength={24}
            autoFocus
          />
          <Button type="submit" variant="default" className="shrink-0">
            Enter
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
