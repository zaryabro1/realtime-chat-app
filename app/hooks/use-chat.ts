"use client"

import { useSyncExternalStore } from "react"
import {
  USERS_KEY,
  USERNAME_KEY,
  MESSAGES_KEY,
  getUsers,
  isUsernameTaken,
  addUser,
  removeUser,
  getCurrentUsername as getUserLS,
  setCurrentUsername,
  clearCurrentUsername,
  getMessages,
  addMessage as addMessageLS,
  getChannel,
} from "@/lib/local-chat"

// Local event to notify same-tab subscribers immediately
const LOCAL_EVENT = "chat-local-updated"

function notifyLocal() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(LOCAL_EVENT))
  }
}

// --- Cached snapshots to keep referential stability between renders ---
let usersCache: string[] | null = null
let messagesCache: ReturnType<typeof getMessages> | null = null
let usernameCache: string | null | undefined = undefined

function eqStringArr(a: string[] | null, b: string[]): boolean {
  if (!a) return false
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false
  return true
}

function eqMessages(a: ReturnType<typeof getMessages> | null, b: ReturnType<typeof getMessages>): boolean {
  if (!a) return false
  if (a.length !== b.length) return false
  if (a.length === 0) return true
  // Fast-path compare last id; if same length and last id, it's very likely same list
  return a[a.length - 1].id === b[b.length - 1].id
}

function refreshUsersCache(): boolean {
  const next = getUsers()
  if (eqStringArr(usersCache, next)) return false
  usersCache = next
  return true
}

function refreshMessagesCache(): boolean {
  const next = getMessages()
  if (eqMessages(messagesCache, next)) return false
  messagesCache = next
  return true
}

function refreshUsernameCache(): boolean {
  const next = getUserLS()
  if (usernameCache === next) return false
  usernameCache = next
  return true
}

// Initialize caches lazily when getSnapshot is first called
function getUsersSnapshot() {
  if (usersCache === null) usersCache = getUsers()
  return usersCache
}
function getMessagesSnapshot() {
  if (messagesCache === null) messagesCache = getMessages()
  return messagesCache
}
function getUsernameSnapshot() {
  if (typeof usernameCache === "undefined") usernameCache = getUserLS()
  return usernameCache
}

function subscribeUsers(onStoreChange: () => void) {
  // Ensure cache is primed
  refreshUsersCache()

  const ch = getChannel()
  const onMsg = (evt: MessageEvent<any>) => {
    if (evt?.data?.type === "usersUpdated") {
      const changed = refreshUsersCache()
      if (changed) onStoreChange()
    }
  }
  if (ch && "addEventListener" in ch) {
    ch.addEventListener("message", onMsg as any)
  } else if (ch) {
    const prev = (ch as any).onmessage
    ;(ch as any).onmessage = (e: MessageEvent) => {
      onMsg(e)
      if (typeof prev === "function") prev(e)
    }
  }

  const onStorage = (e: StorageEvent) => {
    if (e.key === USERS_KEY) {
      const changed = refreshUsersCache()
      if (changed) onStoreChange()
    }
  }
  window.addEventListener("storage", onStorage)

  const onLocal = () => {
    const changed = refreshUsersCache()
    if (changed) onStoreChange()
  }
  window.addEventListener(LOCAL_EVENT, onLocal)

  return () => {
    window.removeEventListener("storage", onStorage)
    window.removeEventListener(LOCAL_EVENT, onLocal)
    if (ch && "removeEventListener" in ch) {
      ch.removeEventListener("message", onMsg as any)
    } else if (ch) {
      ;(ch as any).onmessage = null
    }
  }
}

function subscribeMessages(onStoreChange: () => void) {
  refreshMessagesCache()

  const ch = getChannel()
  const onMsg = (evt: MessageEvent<any>) => {
    if (evt?.data?.type === "messagesUpdated") {
      const changed = refreshMessagesCache()
      if (changed) onStoreChange()
    }
  }
  if (ch && "addEventListener" in ch) {
    ch.addEventListener("message", onMsg as any)
  } else if (ch) {
    const prev = (ch as any).onmessage
    ;(ch as any).onmessage = (e: MessageEvent) => {
      onMsg(e)
      if (typeof prev === "function") prev(e)
    }
  }

  const onStorage = (e: StorageEvent) => {
    if (e.key === MESSAGES_KEY) {
      const changed = refreshMessagesCache()
      if (changed) onStoreChange()
    }
  }
  window.addEventListener("storage", onStorage)

  const onLocal = () => {
    const changed = refreshMessagesCache()
    if (changed) onStoreChange()
  }
  window.addEventListener(LOCAL_EVENT, onLocal)

  return () => {
    window.removeEventListener("storage", onStorage)
    window.removeEventListener(LOCAL_EVENT, onLocal)
    if (ch && "removeEventListener" in ch) {
      ch.removeEventListener("message", onMsg as any)
    } else if (ch) {
      ;(ch as any).onmessage = null
    }
  }
}

function subscribeUsername(onStoreChange: () => void) {
  refreshUsernameCache()

  const onStorage = (e: StorageEvent) => {
    if (e.key === USERNAME_KEY) {
      const changed = refreshUsernameCache()
      if (changed) onStoreChange()
    }
  }
  window.addEventListener("storage", onStorage)

  const onLocal = () => {
    const changed = refreshUsernameCache()
    if (changed) onStoreChange()
  }
  window.addEventListener(LOCAL_EVENT, onLocal)

  return () => {
    window.removeEventListener("storage", onStorage)
    window.removeEventListener(LOCAL_EVENT, onLocal)
  }
}

// Users
export function useUsers() {
  const users = useSyncExternalStore(subscribeUsers, getUsersSnapshot, getUsersSnapshot)
  return { users: users ?? [] }
}

// Messages
export function useMessages() {
  const messages = useSyncExternalStore(subscribeMessages, getMessagesSnapshot, getMessagesSnapshot)
  return { messages: messages ?? [] }
}

// Username
export function useUsername() {
  const username = useSyncExternalStore(subscribeUsername, getUsernameSnapshot, getUsernameSnapshot)
  return { username: username ?? null }
}

// Actions - unchanged, but notify local subscribers so same-tab updates are instant
export function registerUsername(username: string): { ok: boolean; error?: string } {
  const name = username.trim()
  if (!name) return { ok: false, error: "Username required." }
  if (isUsernameTaken(name)) return { ok: false, error: "Username already taken." }

  setCurrentUsername(name)
  refreshUsernameCache()
  addUser(name) // broadcasts usersUpdated
  refreshUsersCache()
  notifyLocal()
  return { ok: true }
}

export function getCurrentUsername(): string | null {
  // prefer cache to avoid extra JSON.parse churn
  if (typeof usernameCache === "undefined") usernameCache = getUserLS()
  return usernameCache ?? null
}

export function sendMessage(text: string) {
  const user = getUserLS()
  if (!user) return
  addMessageLS({ user, text }) // broadcasts messagesUpdated
  refreshMessagesCache()
  notifyLocal()
}

export function leaveChat() {
  const me = getUserLS()
  if (me) removeUser(me) // broadcasts usersUpdated
  refreshUsersCache()
  clearCurrentUsername()
  refreshUsernameCache()
  notifyLocal()
}
