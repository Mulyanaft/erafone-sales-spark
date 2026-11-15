import { Loader2, LogIn } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { LogoMark } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"login" | "forgot">("login");

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) toast.error(error.message === "Invalid login credentials" ? "Email atau kata sandi salah." : error.message);
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) toast.error(error.message);
      else {
        toast.success("Tautan atur ulang kata sandi telah dikirim ke email Anda.");
        setMode("login");
      }
    }
    setBusy(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-soft px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <LogoMark className="size-14 rounded-2xl" />
          <h1 className="mt-4 text-2xl font-extrabold text-foreground">Erafone AI Sales Copilot</h1>
          <p className="mt-1 text-sm text-muted-foreground">Aplikasi internal tim toko. Masuk dengan akun yang diberikan Admin.</p>
        </div>
        <form onSubmit={onSubmit} className="space-y-4 rounded-3xl border bg-card p-5 shadow-card">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="h-11" />
          </div>
          {mode === "login" && (
            <div className="space-y-1.5">
              <Label htmlFor="password">Kata sandi</Label>
              <Input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="h-11" />
            </div>
          )}
          <Button type="submit" size="xl" className="w-full" disabled={busy}>
            {busy ? <Loader2 className="animate-spin" /> : <LogIn />}
            {mode === "login" ? "Masuk" : "Kirim tautan atur ulang"}
          </Button>
          <button
            type="button"
            onClick={() => setMode(mode === "login" ? "forgot" : "login")}
            className="w-full text-center text-sm font-medium text-primary"
          >
            {mode === "login" ? "Lupa kata sandi?" : "Kembali ke halaman masuk"}
          </button>
        </form>
        <p className="mt-4 text-center text-xs text-muted-foreground">Belum punya akun? Hubungi Admin toko Anda.</p>
      </div>
    </div>
  );
}
