import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { KeyRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Atur Ulang Kata Sandi — Erafone AI Sales Copilot" },
      { name: "description", content: "Buat kata sandi baru untuk akun Anda." },
      { property: "og:title", content: "Atur Ulang Kata Sandi — Erafone AI Sales Copilot" },
      { property: "og:description", content: "Buat kata sandi baru untuk akun Anda." },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      toast.error("Kata sandi minimal 8 karakter.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      toast.error("Tautan tidak valid atau sudah kedaluwarsa. Minta tautan baru dari halaman masuk.");
      return;
    }
    toast.success("Kata sandi berhasil diperbarui.");
    void navigate({ to: "/" });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-soft px-4">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 rounded-3xl border bg-card p-5 shadow-card">
        <div className="flex items-center gap-2">
          <KeyRound className="size-5 text-primary" />
          <h1 className="text-xl font-bold text-foreground">Kata sandi baru</h1>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pw">Kata sandi baru</Label>
          <Input id="pw" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-11" />
        </div>
        <Button type="submit" size="xl" className="w-full" disabled={busy}>Simpan kata sandi</Button>
      </form>
    </div>
  );
}
