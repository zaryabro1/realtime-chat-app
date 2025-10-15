import RegisterForm from "@/components/register-form"

export const metadata = {
  title: "Register - Public Chat",
}

export default function RegisterPage() {
  return (
    <main className="mx-auto max-w-md p-6">
      <RegisterForm />
    </main>
  )
}
