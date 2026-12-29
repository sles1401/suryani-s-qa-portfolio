import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Play, Terminal, Clock, Copy, History, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import PageLayout from "@/components/layout/PageLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePageMeta } from "@/hooks/use-page-meta";
import { useToast } from "@/hooks/use-toast";
import {
  ENDPOINTS,
  runSimulatedRequest,
  tokenizeJson,
  type HttpMethod,
  type SimResponse,
} from "@/lib/api-console";

const tokenClass: Record<string, string> = {
  key: "text-primary",
  string: "text-emerald-700 dark:text-emerald-300",
  number: "text-sky-700 dark:text-sky-300",
  bool: "text-amber-700 dark:text-amber-300",
  null: "text-muted-foreground",
  punct: "text-foreground/75",
};

const JsonView = ({ value }: { value: unknown }) => {
  const text = value === null ? "null" : JSON.stringify(value, null, 2);
  const tokens = useMemo(() => tokenizeJson(text ?? ""), [text]);
  return (
    <pre
      data-testid="response-body"
      className="overflow-x-auto rounded-lg border border-border/60 bg-muted/40 p-4 font-mono text-xs leading-relaxed"
    >
      <code>
        {tokens.map((tk, i) => (
          <span key={i} className={tokenClass[tk.kind]}>
            {tk.text}
          </span>
        ))}
      </code>
    </pre>
  );
};

const DEFAULT_HEADERS = '{\n  "Authorization": "Bearer sim-token"\n}';

type ScenarioKey = "happy" | "400" | "401" | "422" | "204";

type HistoryEntry = {
  id: string;
  method: HttpMethod;
  path: string;
  headers: string;
  body: string;
  response: SimResponse;
};

const ApiConsole = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [endpointPath, setEndpointPath] = useState(ENDPOINTS[0].path);
  const [method, setMethod] = useState<HttpMethod>("GET");
  const [headers, setHeaders] = useState(DEFAULT_HEADERS);
  const [body, setBody] = useState("");
  const [response, setResponse] = useState<SimResponse | null>(null);
  const [sending, setSending] = useState(false);
  const [tested, setTested] = useState<ScenarioKey[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  usePageMeta({
    title: t(
      "Mini API Console — Simulasi Pengujian API | Suryani Lestari",
      "Mini API Console — Simulated API Testing | Suryani Lestari"
    ),
    description: t(
      "Konsol API simulasi untuk berlatih metode request, header, payload, dan status code tanpa memanggil jaringan.",
      "A simulated API console for practicing request methods, headers, payloads, and status codes — no network calls."
    ),
    path: "/api-console",
  });

  const endpoint = ENDPOINTS.find((e) => e.path === endpointPath) ?? ENDPOINTS[0];

  useEffect(() => {
    if (!endpoint.methods.includes(method)) setMethod(endpoint.methods[0]);
  }, [endpoint, method]);

  const recordRun = (
    reqMethod: HttpMethod,
    reqPath: string,
    reqHeaders: string,
    reqBody: string,
    res: SimResponse
  ) => {
    setResponse(res);
    setHistory((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
        method: reqMethod,
        path: reqPath,
        headers: reqHeaders,
        body: reqBody,
        response: res,
      },
      ...prev,
    ].slice(0, 5));

    const key: ScenarioKey | null =
      res.status === 200 || res.status === 201
        ? "happy"
        : res.status === 400
          ? "400"
          : res.status === 401
            ? "401"
            : res.status === 422
              ? "422"
              : res.status === 204
                ? "204"
                : null;
    if (key) {
      setTested((prev) => (prev.includes(key) ? prev : [...prev, key]));
    }
  };

  const send = async () => {
    setSending(true);
    setResponse(null);
    await new Promise((r) => setTimeout(r, 350));
    const res = runSimulatedRequest(method, endpoint.path, headers, body);
    recordRun(method, endpoint.path, headers, body, res);
    setSending(false);
  };

  const statusTone = (status: number) =>
    status < 300
      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40"
      : status < 400
        ? "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/40"
        : "bg-destructive/15 text-destructive-text border-destructive/40";

  return (
    <PageLayout>
      <section className="py-16 lg:py-24 hero-gradient">
        <div className="container mx-auto px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 text-xs font-medium tracking-wider uppercase text-primary bg-accent rounded-full mb-6">
              <Terminal className="h-3.5 w-3.5" />
              {t("Modul Interaktif", "Interactive Module")}
            </span>
            <h1 className="font-display text-4xl md:text-5xl font-semibold text-foreground mb-5">
              {t("Mini API Console", "Mini API Console")}
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              {t(
                "Simulasi pengujian API: pilih metode HTTP dan endpoint, kirim header serta body JSON, lalu periksa response beserta status code dan waktu respons. Semua response disimulasikan secara lokal — tidak ada layanan nyata yang dipanggil.",
                "A simulated API testing sandbox: pick an HTTP method and endpoint, send JSON headers and a body, then inspect the response with its status code and timing. All responses are simulated locally — no real service is called."
              )}
            </p>
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="container mx-auto px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Request builder */}
            <div className="rounded-2xl border border-border/50 bg-card p-6 shadow-card">
              <h2 className="font-display text-xl font-semibold text-foreground mb-6">
                {t("Request", "Request")}
              </h2>

              <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
                <div className="space-y-2">
                  <Label htmlFor="method">{t("Metode", "Method")}</Label>
                  <Select value={method} onValueChange={(v) => setMethod(v as HttpMethod)}>
                    <SelectTrigger id="method" aria-label={t("Metode HTTP", "HTTP method")}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {endpoint.methods.map((m) => (
                        <SelectItem key={m} value={m}>
                          {m}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="endpoint">{t("Endpoint", "Endpoint")}</Label>
                  <Select value={endpointPath} onValueChange={setEndpointPath}>
                    <SelectTrigger id="endpoint" aria-label={t("Endpoint simulasi", "Simulated endpoint")}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ENDPOINTS.map((e) => (
                        <SelectItem key={e.path} value={e.path}>
                          {e.path}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="mt-5 space-y-2">
                <Label htmlFor="headers">{t("Headers (JSON)", "Headers (JSON)")}</Label>
                <Textarea
                  id="headers"
                  rows={4}
                  value={headers}
                  onChange={(e) => setHeaders(e.target.value)}
                  className="bg-background font-mono text-xs"
                  spellCheck={false}
                />
              </div>

              <div className="mt-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Label htmlFor="body">{t("Body (JSON)", "Body (JSON)")}</Label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setHeaders(DEFAULT_HEADERS);
                        if (endpoint.sampleBody) {
                          setBody(JSON.stringify(endpoint.sampleBody, null, 2));
                        }
                      }}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      {t("Isi contoh valid", "Insert valid sample")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeaders("{}")}
                      className="text-xs font-medium text-muted-foreground hover:text-foreground hover:underline"
                    >
                      {t("Uji tanpa token (401)", "Test missing token (401)")}
                    </button>
                  </div>
                </div>
                <Textarea
                  id="body"
                  rows={7}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder={method === "GET" ? t("Tidak diperlukan untuk GET", "Not required for GET") : "{ }"}
                  className="bg-background font-mono text-xs"
                  spellCheck={false}
                />
              </div>

              <Button onClick={send} disabled={sending} className="mt-6 w-full" size="lg">
                <Play className="mr-2 h-4 w-4" />
                {sending ? t("Mengirim...", "Sending...") : t("Kirim Request", "Send Request")}
              </Button>
            </div>

            {/* Response panel */}
            <div className="rounded-2xl border border-border/50 bg-card p-6 shadow-card">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-xl font-semibold text-foreground">
                  {t("Response", "Response")}
                </h2>
                {response && (
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      data-testid="response-status"
                      className={statusTone(response.status)}
                    >
                      {response.status} {response.statusText}
                    </Badge>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {response.durationMs} ms
                    </span>
                  </div>
                )}
              </div>

              {!response ? (
                <p className="rounded-lg border border-dashed border-border/60 p-8 text-center text-sm text-muted-foreground">
                  {sending
                    ? t("Menunggu response...", "Waiting for response...")
                    : t(
                        "Kirim request untuk melihat response di sini.",
                        "Send a request to see the response here."
                      )}
                </p>
              ) : (
                <div className="space-y-5">
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {t("Header Response", "Response Headers")}
                    </p>
                    <ul className="space-y-1 font-mono text-xs text-muted-foreground">
                      {Object.entries(response.headers).map(([k, v]) => (
                        <li key={k}>
                          <span className="text-primary">{k}</span>: {v}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {t("Body", "Body")}
                      </p>
                      <button
                        type="button"
                        className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                        onClick={() => {
                          navigator.clipboard?.writeText(JSON.stringify(response.body, null, 2));
                          toast({ title: t("Response disalin", "Response copied") });
                        }}
                      >
                        <Copy className="h-3 w-3" />
                        {t("Salin", "Copy")}
                      </button>
                    </div>
                    <JsonView value={response.body} />
                  </div>
                  <div className="rounded-lg border border-border/60 bg-muted/30 p-4">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {t("Checklist Asersi QA", "QA Assertion Checklist")}
                    </p>
                    <ul className="space-y-1.5 text-xs">
                      <li className="flex items-center gap-2 text-foreground">
                        {response.status < 400 ? (
                          <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-300" />
                        ) : (
                          <XCircle aria-hidden="true" className="h-3.5 w-3.5 text-destructive-text" />
                        )}
                        <span>
                          {t("Status HTTP", "HTTP Status")}: {response.status} ({response.status < 400 ? "2xx/3xx PASS" : "4xx/5xx ERROR"})
                        </span>
                      </li>
                      <li className="flex items-center gap-2 text-foreground">
                        <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-300" />
                        <span>
                          {t("Waktu respons < 500 ms", "Response time < 500 ms")} ({response.durationMs} ms)
                        </span>
                      </li>
                      <li className="flex items-center gap-2 text-foreground">
                        <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-300" />
                        <span>Content-Type: application/json</span>
                      </li>
                    </ul>
                  </div>
                </div>
              )}

              <div className="mt-6 rounded-xl border border-border/60 bg-muted/20 p-4">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {t(
                      "Skenario yang tercakup (klik untuk langsung mengisi & uji):",
                      "Covered scenarios (click to autofill & run):"
                    )}
                  </p>
                  <Badge
                    variant="outline"
                    className={
                      tested.length === 5
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        : "border-border text-muted-foreground"
                    }
                  >
                    {tested.length}/5 {t("teruji", "tested")}
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    {
                      key: "happy" as ScenarioKey,
                      label: t("Happy Path (201)", "Happy Path (201)"),
                      path: "/api/v1/users",
                      method: "POST" as HttpMethod,
                      headers: DEFAULT_HEADERS,
                      body: JSON.stringify(ENDPOINTS[0].sampleBody, null, 2),
                    },
                    {
                      key: "400" as ScenarioKey,
                      label: t("400 JSON tidak valid", "400 Invalid JSON"),
                      path: "/api/v1/users",
                      method: "POST" as HttpMethod,
                      headers: DEFAULT_HEADERS,
                      body: "{invalid-json",
                    },
                    {
                      key: "401" as ScenarioKey,
                      label: t("401 Tanpa Authorization", "401 Missing Auth"),
                      path: "/api/v1/users",
                      method: "POST" as HttpMethod,
                      headers: "{}",
                      body: JSON.stringify(ENDPOINTS[0].sampleBody, null, 2),
                    },
                    {
                      key: "422" as ScenarioKey,
                      label: t("422 Body kosong", "422 Empty Body"),
                      path: "/api/v1/users",
                      method: "POST" as HttpMethod,
                      headers: DEFAULT_HEADERS,
                      body: "",
                    },
                    {
                      key: "204" as ScenarioKey,
                      label: t("204 DELETE", "204 DELETE"),
                      path: "/api/v1/users/42",
                      method: "DELETE" as HttpMethod,
                      headers: DEFAULT_HEADERS,
                      body: "",
                    },
                  ].map((sc) => {
                    const done = tested.includes(sc.key);
                    return (
                      <Button
                        key={sc.label}
                        type="button"
                        variant="outline"
                        size="sm"
                        className={`h-auto py-1.5 text-xs ${
                          done ? "border-primary/50 bg-accent/40 text-foreground" : ""
                        }`}
                        onClick={() => {
                          setEndpointPath(sc.path);
                          setMethod(sc.method);
                          setHeaders(sc.headers);
                          setBody(sc.body);
                          const res = runSimulatedRequest(sc.method, sc.path, sc.headers, sc.body);
                          recordRun(sc.method, sc.path, sc.headers, sc.body, res);
                        }}
                      >
                        {done && (
                          <CheckCircle2 aria-hidden="true" className="mr-1.5 h-3.5 w-3.5 text-primary" />
                        )}
                        {sc.label}
                      </Button>
                    );
                  })}
                </div>
              </div>

              {history.length > 0 && (
                <div className="mt-4 rounded-xl border border-border/60 bg-muted/20 p-4">
                  <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <History aria-hidden="true" className="h-3.5 w-3.5 text-primary" />
                    {t("Riwayat Request Sesi (5 Terakhir)", "Session Request History (Last 5)")}
                  </p>
                  <ul className="space-y-1.5">
                    {history.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setEndpointPath(item.path);
                            setMethod(item.method);
                            setHeaders(item.headers);
                            setBody(item.body);
                            setResponse(item.response);
                          }}
                          className="flex w-full items-center justify-between gap-2 rounded-lg border border-border/50 bg-background px-3 py-2 text-left text-xs transition-colors hover:border-primary/50"
                        >
                          <span className="truncate font-mono text-foreground">
                            <span className="font-semibold text-primary">{item.method}</span> {item.path}
                          </span>
                          <span className="flex shrink-0 items-center gap-2">
                            <Badge variant="outline" className={statusTone(item.response.status)}>
                              {item.response.status}
                            </Badge>
                            <span className="text-muted-foreground tabular-nums">
                              {item.response.durationMs} ms
                            </span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </PageLayout>
  );
};

export default ApiConsole;
