import { Loader2, ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth/session";
import { LoginForm } from "./LoginForm";

/** Shows the sign-in screen in place of app content until a session with a role exists. */
export function AuthGate({ children }: { children: ReactNode }) {
  const { status, signOut } = useSession();
  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="size-8 animate-spin text-primary" aria-label="Memuat" />
      </div>
    );
  }
  if (status === "signed_out") return <LoginForm />;
  if (status === "no_role") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="max-w-sm text-center">
          <ShieldAlert className="mx-auto size-10 text-primary" />
          <h1 className="mt-3 text-xl font-bold text-foreground">Akun belum aktif</h1>
          <p className="mt-1 text-sm text-muted-foreground">Akun Anda belum diberi peran atau toko. Hubungi Admin.</p>
          <Button variant="outline" className="mt-4" onClick={() => void signOut()}>Keluar</Button>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
