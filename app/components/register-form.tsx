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
import { useUsers, registerUsername } from "@/hooks/use-chat-archive";
import { cn } from "@/lib/utils";

export default function RegisterForm() {
  const router = useRouter();
  const { users, loading: usersLoading } = useUsers();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const isTaken = useMemo(() => {
    const lower = value.trim().toLowerCase();
    return lower.length > 0 && users.some((u) => u.toLowerCase() === lower);
  }, [users, value]);

  const onSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const username = value.trim();
      if (!username) {
        setError("Please enter a username.");
        return;
      }
      const result = registerUsername(username);
      if (result.ok) {
        router.replace("/chat");
      } else {
        setError(result.error || "Unable to register.");
      }
    },
    [value, router]
  );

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
              if (error) setError(null);
            }}
            placeholder="Choose a username"
            aria-invalid={!!error || isTaken}
            aria-describedby={
              isTaken ? "username-taken" : error ? "username-error" : undefined
            }
            className={cn("flex-1")}
            maxLength={24}
            autoFocus
          />
          <Button type="submit" variant="default" className="shrink-0">
            Enter
          </Button>
        </form>
        {isTaken ? (
          <p
            id="username-taken"
            role="status"
            className="mt-2 text-sm text-destructive"
          >
            Username is already taken.
          </p>
        ) : error ? (
          <p
            id="username-error"
            role="status"
            className="mt-2 text-sm text-destructive"
          >
            {error}
          </p>
        ) : null}
        {users.length > 0 ? (
          <p className="mt-3 text-xs text-muted-foreground">
            Current users: {users.join(", ")}
          </p>
        ) : (
          <p className="mt-3 text-xs text-muted-foreground">
            Be the first to join!
          </p>
        )}
      </CardContent>
    </Card>
  );
}
