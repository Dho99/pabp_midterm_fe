import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginFormValues } from "@/schemas";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { GraduationCap, Loader2, Eye, EyeOff, Mail, Lock } from "lucide-react";
import { toast } from "sonner";

export default function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });

    const onSubmit = async (values: LoginFormValues) => {
        try {
            await login(values.email, values.password);
            toast.success("Login berhasil!");
            navigate("/");
        } catch (error: unknown) {
            const err = error as {
                response?: { data?: { error?: string; message?: string } };
            };
            toast.error(
                err.response?.data?.error ||
                    err.response?.data?.message ||
                    "Login gagal. Periksa kredensial Anda.",
            );
        }
    };

    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background p-4 sm:p-6">
            <div className="pointer-events-none absolute inset-0">
                <div className="absolute -left-24 -top-20 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
                <div className="absolute -right-16 top-1/3 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
                <div className="absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-primary/5 blur-3xl" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(15,23,42,0.06),_transparent_35%)]" />
            </div>

            <Card className="relative w-full max-w-md border-border bg-card shadow-[0_12px_35px_-18px_rgba(15,23,42,0.35)]">
                <CardHeader className="space-y-3 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary shadow-md shadow-primary/20">
                        <GraduationCap className="h-7 w-7 text-primary-foreground" />
                    </div>
                    <CardTitle className="text-2xl font-semibold tracking-tight text-foreground">
                        SIMAK <span className="text-primary">Lite</span>
                    </CardTitle>
                    <CardDescription className="text-sm text-muted-foreground">
                        Masuk untuk melanjutkan ke dashboard akademik Anda
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className="space-y-4"
                        noValidate
                    >
                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-foreground">
                                Email
                            </Label>
                            <div className="relative">
                                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="admin@example.com"
                                    className="h-11 border-input bg-muted/40 pl-9 text-foreground placeholder:text-muted-foreground focus-visible:border-primary"
                                    {...register("email")}
                                />
                            </div>
                            {errors.email && (
                                <p className="text-xs text-destructive">
                                    {errors.email.message}
                                </p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label
                                htmlFor="password"
                                className="text-foreground"
                            >
                                Password
                            </Label>
                            <div className="relative">
                                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    className="h-11 border-input bg-muted/40 pl-9 pr-10 text-foreground placeholder:text-muted-foreground focus-visible:border-primary"
                                    {...register("password")}
                                />
                                <button
                                    type="button"
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-4 w-4" />
                                    ) : (
                                        <Eye className="h-4 w-4" />
                                    )}
                                </button>
                            </div>
                            {errors.password && (
                                <p className="text-xs text-destructive">
                                    {errors.password.message}
                                </p>
                            )}
                        </div>
                        <Button
                            type="submit"
                            className="h-11 w-full bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Memproses...
                                </>
                            ) : (
                                "Masuk"
                            )}
                        </Button>
                    </form>

                    <p className="text-center text-sm text-muted-foreground">
                        Belum punya akun?{" "}
                        <Link
                            to="/register"
                            className="font-medium text-primary transition-colors hover:text-primary/80"
                        >
                            Daftar sekarang
                        </Link>
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
