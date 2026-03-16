import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { UserProfile } from "../backend";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  isAdmin: boolean;
  refetchUser: () => Promise<void>;
  login: () => void;
  logout: () => void;
  isLoggingIn: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { actor, isFetching } = useActor();
  const { login, clear, identity, isLoggingIn, isInitializing } =
    useInternetIdentity();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isUserLoading, setIsUserLoading] = useState(false);

  const refetchUser = useCallback(async () => {
    if (!actor || isFetching) return;
    setIsUserLoading(true);
    try {
      const [profile, adminStatus] = await Promise.all([
        actor.getMe(),
        actor.isCallerAdmin().catch(() => false),
      ]);
      setUser(profile);
      setIsAdmin(adminStatus);
    } catch {
      setUser(null);
      setIsAdmin(false);
    } finally {
      setIsUserLoading(false);
    }
  }, [actor, isFetching]);

  useEffect(() => {
    if (actor && !isFetching) {
      refetchUser();
    }
  }, [actor, isFetching, refetchUser]);

  const logout = useCallback(() => {
    clear();
    setUser(null);
    setIsAdmin(false);
  }, [clear]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading: isUserLoading || isFetching || isInitializing,
        isAdmin,
        refetchUser,
        login,
        logout,
        isLoggingIn,
        isAuthenticated: !!identity,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
