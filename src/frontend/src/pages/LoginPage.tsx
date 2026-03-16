import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useRouter } from "@tanstack/react-router";
import { Leaf, Loader2, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";
import { useAuth } from "../context/AuthContext";

export function LoginPage() {
  const { login, isAuthenticated, isLoggingIn, user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated && user) router.navigate({ to: "/" });
    else if (isAuthenticated && !isLoading)
      router.navigate({ to: "/register" });
  }, [isAuthenticated, user, isLoading, router]);

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Card className="border-border shadow-green">
          <CardHeader className="text-center pb-4">
            <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4">
              <Leaf className="w-7 h-7 text-white" />
            </div>
            <CardTitle className="font-display text-2xl">
              Welcome Back
            </CardTitle>
            <CardDescription>
              Sign in to your Kirana Mart account
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-secondary/60 rounded-xl p-4 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium">
                  Secure Internet Identity Login
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Kirana Mart uses Internet Identity for secure, password-free
                  authentication. Your credentials never leave your device.
                </p>
              </div>
            </div>
            <Button
              className="w-full bg-primary text-primary-foreground h-11"
              onClick={login}
              disabled={isLoggingIn}
              data-ocid="auth.login_submit_button"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Connecting...
                </>
              ) : (
                "Sign in with Internet Identity"
              )}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Don't have an account?{" "}
              <button
                type="button"
                onClick={() => router.navigate({ to: "/register" })}
                className="text-primary font-medium hover:underline"
              >
                Create one
              </button>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
