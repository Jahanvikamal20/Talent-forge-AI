import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, Loader2, Eye, EyeOff } from "lucide-react";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

export function AuthModal({ open, onClose }: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: "", password: "", firstName: "", lastName: "" });
  const queryClient = useQueryClient();

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async () => {
    setError("");
    if (!form.email || !form.password) { setError("Email and password are required"); return; }
    if (form.password.length < 6) { setError("Password must be at least 6 characters"); return; }

    setLoading(true);
    try {
      const url = mode === "login" ? "/api/login" : "/api/register";
      const body: any = { email: form.email, password: form.password };
      if (mode === "register") {
        body.firstName = form.firstName;
        body.lastName = form.lastName;
      }

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) { setError(data.message || "Something went wrong"); return; }

      // Refresh auth state — React Query will auto-redirect via App.tsx
      await queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      onClose();
    } catch {
      setError("Network error — is the server running?");
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e: React.KeyboardEvent) => { if (e.key === "Enter") submit(); };

  const switchMode = () => {
    setMode(mode === "login" ? "register" : "login");
    setError("");
    setForm({ email: "", password: "", firstName: "", lastName: "" });
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden border border-border">
        {/* Header */}
        <div className="bg-gradient-to-br from-primary/10 to-secondary/10 px-8 pt-8 pb-6 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-primary/15 mb-3">
            <Sparkles className="w-6 h-6 text-primary" />
          </div>
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground mt-1">
            {mode === "login"
              ? "Sign in to access your resumes and interviews"
              : "Start analyzing resumes and practising interviews for free"}
          </p>
        </div>

        {/* Form */}
        <div className="px-8 py-6 space-y-4">
          {mode === "register" && (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">First name</Label>
                <Input placeholder="John" value={form.firstName} onChange={set("firstName")} onKeyDown={handleKey} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Last name</Label>
                <Input placeholder="Doe" value={form.lastName} onChange={set("lastName")} onKeyDown={handleKey} />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Email</Label>
            <Input
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={set("email")}
              onKeyDown={handleKey}
              autoComplete="email"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Password</Label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder={mode === "register" ? "Min 6 characters" : "Your password"}
                value={form.password}
                onChange={set("password")}
                onKeyDown={handleKey}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <Button onClick={submit} disabled={loading} className="w-full h-11 text-sm font-semibold">
            {loading ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" />{mode === "login" ? "Signing in…" : "Creating account…"}</>
            ) : (
              mode === "login" ? "Sign in" : "Create account"
            )}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            {mode === "login" ? "Don't have an account? " : "Already have an account? "}
            <button onClick={switchMode} className="text-primary font-medium hover:underline">
              {mode === "login" ? "Sign up free" : "Sign in"}
            </button>
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
