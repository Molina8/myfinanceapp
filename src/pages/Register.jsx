import { SignupForm } from "@/components/signup-form"

export default function RegisterPage() {
    return (
        <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10 bg-gradient-to-br from-amber-50 via-amber-100 to-amber-200 relative overflow-hidden">
            {/* Subtle decorative elements */}
            <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-amber-300/20 rounded-full blur-3xl"></div>
            <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-300/20 rounded-full blur-3xl"></div>

            <div className="w-full max-w-sm relative z-10">
                <SignupForm />
            </div>
        </div>
    )
}
