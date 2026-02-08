import { useState } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/lib/AuthContext"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"

export function SignupForm({
    className = "",
    ...props
}) {
    const [loading, setLoading] = useState(false)
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const { register, loginGoogle } = useAuth()
    const navigate = useNavigate()

    async function handleSubmit(e) {
        e.preventDefault()

        if (password !== confirmPassword) {
            toast.error("Passwords do not match")
            return
        }

        if (password.length < 8) {
            toast.error("Password must be at least 8 characters long")
            return
        }

        setLoading(true)
        try {
            await register(email, password, name)
            navigate("/")
            toast.success("Account created successfully")
        } catch (error) {
            toast.error(error.message || "Failed to create account")
        } finally {
            setLoading(false)
        }
    }

    async function handleGoogleSignup() {
        setLoading(true)
        try {
            await loginGoogle()
            navigate("/")
        } catch (error) {
            toast.error(error.message || "Failed to sign up with Google")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className={cn("flex flex-col gap-6", className)} {...props}>
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl font-bold text-zinc-900">Crear una cuenta</CardTitle>
                    <CardDescription>
                        Completa tus datos para empezar a gestionar tus finanzas
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit}>
                        <div className="flex flex-col gap-6">
                            <div className="grid gap-2">
                                <Label htmlFor="name">Nombre completo</Label>
                                <Input
                                    id="name"
                                    type="text"
                                    placeholder="John Doe"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    disabled={loading}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="m@example.com"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    disabled={loading}
                                />
                                <p className="text-[0.8rem] text-muted-foreground">
                                    Lo usaremos para identificarte.
                                </p>
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="password">Contraseña</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    disabled={loading}
                                />
                                <p className="text-[0.8rem] text-muted-foreground">
                                    Mínimo 8 caracteres.
                                </p>
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="confirm-password">Confirmar contraseña</Label>
                                <Input
                                    id="confirm-password"
                                    type="password"
                                    required
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    disabled={loading}
                                />
                                <p className="text-[0.8rem] text-muted-foreground">
                                    Repite la contraseña anterior.
                                </p>
                            </div>
                            <Button type="submit" className="w-full bg-amber-500 hover:bg-amber-600 text-white shadow-amber-200" disabled={loading}>
                                {loading ? "Creando cuenta..." : "Crear Cuenta"}
                            </Button>
                            <Button
                                variant="outline"
                                className="w-full"
                                type="button"
                                onClick={handleGoogleSignup}
                                disabled={loading}
                            >
                                Registrarse con Google
                            </Button>
                        </div>
                        <div className="mt-4 text-center text-sm">
                            ¿Ya tienes cuenta?{" "}
                            <a href="/login" className="text-amber-600 hover:text-amber-700 underline underline-offset-4 font-medium">
                                Iniciar sesión
                            </a>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
