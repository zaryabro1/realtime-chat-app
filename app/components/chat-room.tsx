"use client";

import type React from "react";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  useUsers,
  sendMessage,
  getCurrentUsername,
  leaveChat,
} from "@/hooks/use-chat-archive";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

function useAutoRedirectIfNoUser() {
  const router = useRouter();
  useEffect(() => {
    const username = getCurrentUsername();
    if (!username) {
      router.replace("/register");
    }
  }, [router]);
}

export default function ChatRoom() {
  useAutoRedirectIfNoUser();
  const router = useRouter();
  // const { users, messages, loading: usersLoading, error: usersError } = useUsers();
  const [text, setText] = useState("");
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages]);

  const me = useMemo(() => getCurrentUsername(), []);

  const onSend = (e: React.FormEvent) => {
    e.preventDefault();
    const val = text.trim();
    if (!val) return;
    sendMessage(val);
    setText("");
  };

  const onLeave = () => {
    leaveChat();
    router.replace("/register");
  };

  console.error("users:");
  console.log(users);

  return (
    <div className="flex min-h-screen">
      {/* Sidebar: members list */}
      <aside
        className="w-64 shrink-0 border-r border-border bg-card text-card-foreground"
        aria-label="Chat members"
      >
        <div className="flex items-center justify-between px-4 py-4">
          <h2 className="text-sm font-semibold">Members</h2>
          <span className="text-xs text-muted-foreground">
            {users.length} online
          </span>
        </div>
        <ul className="flex flex-col gap-1 px-2 pb-4" role="list">
          {users.map((u) => {
            const isMe = u === me;
            return (
              <li
                key={u}
                className={cn(
                  "flex items-center gap-3 rounded-md px-2 py-2",
                  isMe
                    ? "bg-accent text-accent-foreground"
                    : "hover:bg-secondary/60"
                )}
              >
                <div className="relative">
                  <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium">
                    {u.slice(0, 2).toUpperCase()}
                  </div>
                  <span
                    aria-label="active"
                    className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-card bg-chart-2"
                  />
                </div>
                <div className="flex min-w-0 flex-col">
                  <span
                    className={cn("truncate text-sm", isMe && "font-semibold")}
                  >
                    {u}{" "}
                    {isMe && (
                      <span className="text-xs text-muted-foreground">
                        (you)
                      </span>
                    )}
                  </span>
                </div>
              </li>
            );
          })}
          {users.length === 0 && (
            <li className="px-2 py-2 text-sm text-muted-foreground">
              No members yet
            </li>
          )}
        </ul>
      </aside>

      {/* Main chat area */}
      <section className="flex flex-1 flex-col">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-border bg-card px-4 py-3">
          <h1 className="text-pretty text-lg font-semibold">Public Chat</h1>
          <div className="flex items-center gap-2">
            <span
              aria-label="online users"
              className="text-sm text-muted-foreground"
            >
              {users.length} online
            </span>
            <Button variant="secondary" onClick={onLeave}>
              Leave
            </Button>
          </div>
        </header>

        {/* Messages list */}
        <div className="flex min-h-0 flex-1 flex-col bg-background">
          <div
            ref={scrollerRef}
            className="min-h-0 flex-1 overflow-y-auto px-4 py-4"
            role="log"
            aria-live="polite"
          >
            {messages.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No messages yet. Say hi!
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {messages.map((m) => {
                  const isMe = m.user === me;
                  return (
                    <li
                      key={m.id}
                      className={cn(
                        "flex w-full",
                        isMe ? "justify-end" : "justify-start"
                      )}
                    >
                      <div
                        className={cn(
                          "max-w-[75%] rounded-md px-3 py-2",
                          isMe
                            ? "bg-primary text-primary-foreground text-right"
                            : "bg-secondary text-secondary-foreground"
                        )}
                      >
                        <div className="mb-1 flex items-center justify-between gap-3">
                          <span
                            className={cn(
                              "text-xs font-medium",
                              isMe && "opacity-80"
                            )}
                          >
                            {m.user}
                          </span>
                          <time
                            className="text-xs text-muted-foreground"
                            dateTime={new Date(m.ts).toISOString()}
                          >
                            {new Date(m.ts).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </time>
                        </div>
                        <p className="text-pretty leading-relaxed">{m.text}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Composer */}
          <form
            onSubmit={onSend}
            className="flex items-center gap-2 border-t border-border bg-card px-4 py-3"
          >
            <Input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type a message..."
              maxLength={500}
              aria-label="Message"
            />
            <Button type="submit">Send</Button>
          </form>
        </div>
      </section>
    </div>
  );
}
