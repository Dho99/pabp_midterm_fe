import {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
    useRef,
    type ReactNode,
} from "react";
import api from "@/lib/axios";
import type { AuthUser } from "@/types";

interface AuthContextType {
    user: AuthUser | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const isChecking = useRef(false); // Gunakan ref untuk locking

    const checkAuth = useCallback(async () => {
        if (isChecking.current) return;

        isChecking.current = true; // Kunci proses
        try {
            const response = await api.get("/auth/refresh");
            if (response.data) {
                setUser(response.data);
            }
        } catch {
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        checkAuth();
    }, [checkAuth]);

    const login = async (email: string, password: string) => {
        const response = await api.post("/auth/login", {
            data: { email, password },
        });
        if (response.data) {
            //     try {
            //         const refreshRes = await api.get("/auth/refresh");
            //         if (refreshRes.data) {
            setUser(response.data);
            //         }
            //     } catch {
            //         setUser({ id: "", email, username: "" });
            //     }
        }
    };

    const logout = async () => {
        await api
            .post("/auth/logout")
            .then(() => {
                setUser(null);
                window.location.href = "/login";
            })
            .catch((err) => {
                console.error("Logout failed:", err);
            });
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated: !!user,
                isLoading,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
