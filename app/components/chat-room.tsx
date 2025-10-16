"use client";

import type React from "react";

import { useEffect, useMemo, useRef, useState } from "react";
import { useChat } from "@/hooks/use-chat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { io } from "socket.io-client";

const socket = io("http://localhost:8899");

export default function ChatRoom() {
  const {  currentUsername, setMessages, messages, users, text, setText, error, loading, sendMessage } = useChat();
  const router = useRouter();
  
  
    socket.on("receive-message", (message) => {
      console.log("message received:", message);
      setMessages([...messages, message]);
    });
  

  const onSend = (e: React.FormEvent) => {
    e.preventDefault();
    setMessages([...messages, { id: Date.now(), user: currentUsername, text: text, ts: Date.now() }]);
    // sendMessage(text, currentUsername);
    socket.emit("send-message", { username: currentUsername, message: text });
    setText("");
  };

  const onLeave = () => {
    // Impmlement here...
  };
console.log("messages:");
console.log(messages);
  return (
    <div className="flex min-h-screen">
      {loading ? <p className="text-muted-foreground">Loading...</p> : (
        <>
        {/* Sidebar: members list */}
      {error && <p className="text-red-500">{error}</p>}
      <aside
        className="w-64 shrink-0 border-r border-border bg-card text-card-foreground"
      >
        <div className="flex items-center justify-between px-4 py-4">
          <h2 className="text-sm font-semibold">Members</h2>
          <span className="text-xs text-muted-foreground">
            {users.length} online
          </span>
        </div>
        <ul className="flex flex-col gap-1 px-2 pb-4" role="list">
          {users.map((u) => {
            const isMe = u === currentUsername;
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
          <h1 className="text-pretty text-lg font-semibold">Public Chat (Username: {currentUsername})</h1>
          <div className="flex items-center gap-2">
            <span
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
            className="min-h-0 flex-1 overflow-y-auto px-4 py-4"
            role="log"
          >
            {messages.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No messages yet. Say hi!
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {messages.map((m) => {
                  const isMe = m.user === currentUsername;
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
            />
            <Button type="submit">Send</Button>
          </form>
        </div>
      </section>
        </>
      )}
    </div>
  );
}
