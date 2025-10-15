// Utilities for local simulated public chat (no backend)

export type ChatMessage = {
  id: string
  user: string
  text: string
  ts: number
}

export const USERS_KEY = "chat_users"
export const USERNAME_KEY = "chat_username"
export const MESSAGES_KEY = "chat_messages"
const CHANNEL_NAME = "public_chat"

type ChatEvent = { type: "usersUpdated" } | { type: "messagesUpdated" }

let channelSingleton: BroadcastChannel | null = null
export function getChannel(): BroadcastChannel | null {
  if (typeof window === "undefined") return null
  if (!("BroadcastChannel" in window)) return null
  if (!channelSingleton) {
    channelSingleton = new BroadcastChannel(CHANNEL_NAME)
  }
  return channelSingleton
}

// Safe JSON helpers
function readJSON<T>(key: string, fallback: T): T {
  try {
    if (typeof window === "undefined") return fallback
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeJSON<T>(key: string, value: T) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(key, JSON.stringify(value))
}

export function getUsers(): string[] {
  return readJSON<string[]>(USERS_KEY, [])
}

export function setUsers(users: string[]) {
  writeJSON(USERS_KEY, users)
  broadcast({ type: "usersUpdated" })
}

export function isUsernameTaken(name: string): boolean {
  const lower = name.trim().toLowerCase()
  return getUsers().some((u) => u.toLowerCase() === lower)
}

export function addUser(name: string) {
  const users = getUsers()
  if (!users.includes(name)) {
    users.push(name)
    setUsers(users)
  }
}

export function removeUser(name: string) {
  const users = getUsers().filter((u) => u !== name)
  setUsers(users)
}

export function getCurrentUsername(): string | null {
  if (typeof window === "undefined") return null
  return window.localStorage.getItem(USERNAME_KEY)
}

export function setCurrentUsername(name: string) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(USERNAME_KEY, name)
}

export function clearCurrentUsername() {
  if (typeof window === "undefined") return
  window.localStorage.removeItem(USERNAME_KEY)
}

export function getMessages(): ChatMessage[] {
  return readJSON<ChatMessage[]>(MESSAGES_KEY, [])
}

export function addMessage(msg: Omit<ChatMessage, "id" | "ts">) {
  const now = Date.now()
  const full: ChatMessage = {
    id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
    ts: now,
    ...msg,
  }
  const list = [...getMessages(), full]
  writeJSON(MESSAGES_KEY, list)
  broadcast({ type: "messagesUpdated" })
}

export function broadcast(evt: ChatEvent) {
  const ch = getChannel()
  if (!ch) return
  ch.postMessage(evt)
}
