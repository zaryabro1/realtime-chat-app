import ChatRoom from "@/components/chat-room"

export const metadata = {
  title: "Chat - Public Chat",
}

export default function ChatPage() {
  return (
    <main className="min-h-screen">
      <ChatRoom />
    </main>
  )
}
