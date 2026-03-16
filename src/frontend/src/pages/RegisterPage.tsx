import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "@tanstack/react-router";
import { Eye, EyeOff, Gift, Leaf, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { useRegisterUser } from "../hooks/useQueries";

export function RegisterPage() {
  const { isAuthenticated, login, isLoggingIn, user, refetchUser } = useAuth();
  const router = useRouter();
  const registerMutation = useRegisterUser();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    referralCode: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [pendingRegister, setPendingRegister] = useState(false);
  const formRef = useRef(form);
  formRef.current = form;

  useEffect(() => {
    if (user) router.navigate({ to: "/" });
  }, [user, router]);

  useEffect(() => {
    if (!isAuthenticated || !pendingRegister || user) return;
    const f = formRef.current;
    void (async () => {
      try {
        await registerMutation.mutateAsync({
          name: f.name,
          email: f.email,
          password: f.password,
          referralCode: f.referralCode || null,
        });
        await refetchUser();
        toast.success("Welcome to Kirana Mart!");
        router.navigate({ to: "/membership" });
      } catch {
        toast.error("Registration failed. You may already have an account.");
        setPendingRegister(false);
      }
    })();
  }, [
    isAuthenticated,
    pendingRegister,
    user,
    refetchUser,
    registerMutation,
    router,
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (isAuthenticated) {
      void (async () => {
        try {
          await registerMutation.mutateAsync({
            name: form.name,
            email: form.email,
            password: form.password,
            referralCode: form.referralCode || null,
          });
          await refetchUser();
          toast.success("Welcome to Kirana Mart!");
          router.navigate({ to: "/membership" });
        } catch {
          toast.error("Registration failed. You may already have an account.");
        }
      })();
    } else {
      setPendingRegister(true);
      login();
    }
  };

  const isSubmitting =
    (pendingRegister && isLoggingIn) || registerMutation.isPending;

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
              Create Account
            </CardTitle>
            <CardDescription>
              Join Kirana Mart and start saving today
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  placeholder="Rahul Sharma"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  data-ocid="auth.name_input"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="rahul@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  data-ocid="auth.email_input"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password *</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a strong password"
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                    data-ocid="auth.password_input"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="referral" className="flex items-center gap-1.5">
                  <Gift className="w-3.5 h-3.5 text-amber-500" />
                  Referral Code{" "}
                  <span className="text-muted-foreground font-normal">
                    (optional)
                  </span>
                </Label>
                <Input
                  id="referral"
                  placeholder="Enter referral code"
                  value={form.referralCode}
                  onChange={(e) =>
                    setForm({ ...form, referralCode: e.target.value })
                  }
                  data-ocid="auth.referral_input"
                />
              </div>
              <Button
                type="submit"
                className="w-full bg-primary text-primary-foreground h-11"
                disabled={isSubmitting}
                data-ocid="auth.register_submit_button"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  "Create Account & Connect Wallet"
                )}
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => router.navigate({ to: "/login" })}
                  className="text-primary font-medium hover:underline"
                >
                  Sign in
                </button>
              </p>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
