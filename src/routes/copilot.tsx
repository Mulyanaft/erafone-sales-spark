import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Bot, RotateCcw, Send, Sparkles } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { SalesShell } from "@/components/layout/SalesShell";
import { DemoModeNotice, PageHeader } from "@/components/common";
import { ProductRow } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import { generateDemoReply } from "@/lib/copilot/demo-engine";
import { knowledgeQuery, productsQuery, promosQuery } from "@/lib/data/queries";
import type { CopilotMessage } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/copilot")({
  validateSearch: (search: Record<string, unknown>): { q?: string } =>
    typeof search["q"] === "string" ? { q: search["q"] } : {},
  head: () => ({
    meta: [
      { title: "AI Sales Copilot — Erafone" },
      { name: "description", content: "Tanya apa saja tentang produk, promo, dan teknik penjualan." },
      { property: "og:title", content: "AI Sales Copilot — Erafone" },
      { property: "og:description", content: "Asisten AI untuk menjawab pertanyaan produk dan promo." },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(productsQuery()),
      context.queryClient.ensureQueryData(promosQuery()),
      context.queryClient.ensureQueryData(knowledgeQuery()),
    ]),
  component: CopilotPage,
});

const SUGGESTIONS = [
  "HP kamera bagus di bawah 6 juta",
  "HP gaming budget 5 juta",
  "Promo cicilan apa yang aktif?",
  "Bandingkan Nova 12 vs Zen G8 Gaming",
  "Prosedur klaim garansi",
  "Pelanggan bilang harganya mahal",
];

let idCounter = 0;
const newId = () => `m-${Date.now()}-${idCounter++}`;

function CopilotPage() {
  return (
    <SalesShell>
      <CopilotChat />
    </SalesShell>
  );
}

function CopilotChat() {
  const { q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: products } = useSuspenseQuery(productsQuery());
  const { data: promos } = useSuspenseQuery(promosQuery());
  const { data: knowledge } = useSuspenseQuery(knowledgeQuery());
  const [messages, setMessages] = useState<CopilotMessage[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const handledQ = useRef<string | null>(null);

  const send = (text: string) => {
    const content = text.trim();
    if (!content || thinking) return;
    setMessages((m) => [...m, { id: newId(), role: "user", content, createdAt: new Date().toISOString() }]);
    setInput("");
    setThinking(true);
    // Simulated latency — the real AI call will run on the server.
    window.setTimeout(() => {
      const reply = generateDemoReply(content, { products, promos, knowledge });
      setMessages((m) => [
        ...m,
        {
          id: newId(),
          role: "assistant",
          content: reply.content,
          ...(reply.productIds ? { productIds: reply.productIds } : {}),
          createdAt: new Date().toISOString(),
        },
      ]);
      setThinking(false);
    }, 700);
  };

  useEffect(() => {
    if (q && handledQ.current !== q) {
      handledQ.current = q;
      send(q);
      navigate({ search: {}, replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, thinking]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(input);
  };

  return (
    <div className="flex min-h-[calc(100dvh-11rem)] flex-col lg:min-h-[calc(100dvh-7rem)]">
      <PageHeader
        title="AI Sales Copilot"
        description="Tanyakan produk, promo, perbandingan, atau teknik penjualan."
        actions={
          messages.length > 0 && (
            <Button variant="outline" size="sm" onClick={() => setMessages([])}>
              <RotateCcw /> Percakapan baru
            </Button>
          )
        }
      />
      <DemoModeNotice>
        Mode demo: jawaban dibuat otomatis dari data contoh di perangkat, belum memakai model AI. Selalu verifikasi
        informasi sebelum disampaikan ke pelanggan.
      </DemoModeNotice>

      <div className="mt-4 flex-1 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center py-8 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-hero text-primary-foreground shadow-elevated">
              <Sparkles className="size-7" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-foreground">Siap membantu closing hari ini</h2>
            <p className="mt-1 text-sm text-muted-foreground">Pilih contoh pertanyaan atau ketik sendiri.</p>
            <div className="mt-5 grid w-full max-w-2xl gap-2 sm:grid-cols-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  className="rounded-xl border bg-card px-4 py-3 text-left text-sm font-medium text-foreground shadow-card transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => (
          <div key={m.id} className={cn("flex gap-2", m.role === "user" ? "justify-end" : "justify-start")}>
            {m.role === "assistant" && (
              <span className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                <Bot className="size-4" />
              </span>
            )}
            <div className={cn("max-w-[85%] space-y-2", m.role === "user" && "items-end")}>
              <div
                className={cn(
                  "whitespace-pre-line rounded-2xl px-4 py-3 text-sm leading-relaxed",
                  m.role === "user"
                    ? "rounded-br-md bg-primary text-primary-foreground"
                    : "rounded-bl-md border bg-card text-card-foreground shadow-card",
                )}
              >
                {m.content}
              </div>
              {m.productIds && m.productIds.length > 0 && (
                <div className="space-y-2">
                  {m.productIds
                    .map((id) => products.find((p) => p.id === id))
                    .filter((p) => p !== undefined)
                    .map((p) => (
                      <ProductRow key={p.id} product={p} />
                    ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {thinking && (
          <div className="flex gap-2">
            <span className="flex size-8 items-center justify-center rounded-full bg-secondary text-primary">
              <Bot className="size-4" />
            </span>
            <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border bg-card px-4 py-3" aria-label="Copilot sedang mengetik">
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-1.5 rounded-full bg-primary typing-dot" style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={onSubmit}
        className="sticky bottom-24 mt-4 flex gap-2 rounded-2xl border bg-card p-1.5 shadow-elevated lg:bottom-6"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ketik pertanyaan…"
          aria-label="Pertanyaan"
          className="min-w-0 flex-1 bg-transparent px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
        <Button type="submit" size="icon" disabled={!input.trim() || thinking} aria-label="Kirim">
          <Send />
        </Button>
      </form>
    </div>
  );
}
