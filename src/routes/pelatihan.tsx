import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { CheckCircle2, Clock, GraduationCap, ListChecks, PlayCircle } from "lucide-react";
import { toast } from "sonner";
import { SalesShell } from "@/components/layout/SalesShell";
import { PageHeader, SampleBadge, StatCard } from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useSession } from "@/lib/auth/session";
import { trainingProgressQuery, trainingQuery } from "@/lib/data/queries";

export const Route = createFileRoute("/pelatihan")({
  head: () => ({
    meta: [
      { title: "Training Center — Erafone AI Sales Copilot" },
      { name: "description", content: "Modul pelatihan penjualan dan pengetahuan produk untuk tim sales." },
      { property: "og:title", content: "Training Center — Erafone AI Sales Copilot" },
      { property: "og:description", content: "Modul pelatihan penjualan dan pengetahuan produk." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(trainingQuery()),
  component: TrainingPage,
});

function TrainingPage() {
  const { user } = useSession();
  const { data: modules } = useSuspenseQuery(trainingQuery());
  const { data: progress = [] } = useQuery(trainingProgressQuery(user.id));
  const pct = (id: string) => progress.find((p) => p.moduleId === id)?.progress ?? 0;
  const completed = modules.filter((m) => pct(m.id) === 100).length;
  const totalMinutes = modules.reduce((s, m) => s + m.durationMinutes, 0);

  return (
    <SalesShell>
      <PageHeader eyebrow={<SampleBadge />} title="Training Center" description="Tingkatkan skill penjualan dan pengetahuan produk Anda." />
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <StatCard icon={GraduationCap} label="Modul" value={modules.length} />
        <StatCard icon={CheckCircle2} label="Selesai" value={completed} />
        <StatCard icon={Clock} label="Total menit" value={totalMinutes} />
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        {modules.map((m) => {
          const value = pct(m.id);
          return (
            <article key={m.id} className="flex flex-col rounded-2xl border bg-card p-4 shadow-card">
              <div className="flex items-center gap-2">
                <Badge variant="soft">{m.category}</Badge>
                <Badge variant="muted">{m.level}</Badge>
                {value === 100 && <Badge variant="success">Selesai</Badge>}
              </div>
              <h3 className="mt-2 text-lg font-bold text-foreground">{m.title}</h3>
              <p className="text-sm text-muted-foreground">{m.description}</p>
              <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Clock className="size-3.5" /> {m.durationMinutes} menit</span>
                <span className="flex items-center gap-1"><PlayCircle className="size-3.5" /> {m.lessons.length} materi</span>
                <span className="flex items-center gap-1"><ListChecks className="size-3.5" /> {m.quizQuestions} soal</span>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <Progress value={value} className="h-2 flex-1" />
                <span className="w-9 text-right text-xs font-bold text-foreground">{value}%</span>
              </div>
              <Button
                className="mt-4"
                variant={value === 100 ? "outline" : "default"}
                onClick={() => toast.info("Konten modul akan tersedia setelah materi diunggah Admin.")}
              >
                {value === 0 ? "Mulai belajar" : value === 100 ? "Ulangi modul" : "Lanjutkan"}
              </Button>
            </article>
          );
        })}
      </div>
    </SalesShell>
  );
}
