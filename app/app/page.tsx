"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function Home() {
  const router = useRouter()
  useEffect(() => {
    const username = typeof window !== "undefined" ? localStorage.getItem("chat_username") : null
    router.replace(username ? "/chat" : "/register")
  }, [router])

  return null
}
