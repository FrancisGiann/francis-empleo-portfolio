import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  ArrowUpRight,
  ExternalLink,
  FileText,
  Info,
  Mail,
  MessageCircle,
  RotateCcw,
  Send,
  Sparkles,
  Square,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { getProject, profile, projects } from "@/data/projects";
import {
  MAX_CHAT_MESSAGE_LENGTH,
  createBoundedChatRequest,
  validateChatInput,
  welcomeMessage,
  type ChatLink,
  type ChatMessage,
  type ChatPrompt,
} from "@/lib/portfolio-chat";
import portrait from "@/assets/portrait.jpg";
import pixelPortrait from "@/assets/pixel-portrait.jpg";

type ReplyMode = "ai" | "portfolio" | "unavailable";
type ReplyPayload = {
  mode: ReplyMode;
  text: string;
  links: ChatLink[];
  prompts: ChatPrompt[];
  notice?: string;
  retryable: boolean;
};

const MAX_VISIBLE_MESSAGES = 24;
const CLIENT_TIMEOUT_MS = 23_000;
const generalPrompts: ChatPrompt[] = [
  { label: "About Francis", question: "Can you tell me about yourself?" },
  { label: "Projects", question: "What projects have you worked on?" },
  { label: "Skills", question: "What skills do you have?" },
  { label: "Android apps", question: "What Android apps have you built?" },
];

const allowedProjectExternalUrls = new Set(
  projects.flatMap((project) =>
    [project.external?.demo, project.external?.repo].filter(
      (url): url is string => typeof url === "string" && url.length > 0,
    ),
  ),
);

function newMessage(
  role: ChatMessage["role"],
  text: string,
  extra: Partial<ChatMessage> = {},
): ChatMessage {
  return {
    id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    role,
    text,
    links: [],
    prompts: [],
    retryable: false,
    ...extra,
  };
}

function isReplyPayload(value: unknown): value is ReplyPayload {
  if (!value || typeof value !== "object") return false;
  const reply = value as Record<string, unknown>;
  return (
    (reply["mode"] === "ai" || reply["mode"] === "portfolio" || reply["mode"] === "unavailable") &&
    typeof reply["text"] === "string" &&
    reply["text"].length > 0 &&
    reply["text"].length <= 4000 &&
    Array.isArray(reply["links"]) &&
    Array.isArray(reply["prompts"]) &&
    typeof reply["retryable"] === "boolean" &&
    (reply["notice"] === undefined ||
      (typeof reply["notice"] === "string" && reply["notice"].length <= 240))
  );
}

function safeLinks(links: unknown): ChatLink[] {
  if (!Array.isArray(links)) return [];
  const safe: ChatLink[] = [];
  for (const value of links) {
    if (!value || typeof value !== "object" || Array.isArray(value)) continue;
    const link = value as Record<string, unknown>;
    if (
      typeof link["label"] !== "string" ||
      link["label"].length === 0 ||
      link["label"].length > 100
    )
      continue;
    if (typeof link["projectId"] === "string" && getProject(link["projectId"])) {
      safe.push({ label: link["label"], projectId: link["projectId"] });
      continue;
    }
    const href = link["href"];
    if (
      typeof href === "string" &&
      (href === `mailto:${profile.email}` ||
        href === profile.github ||
        href === profile.linkedin ||
        href === profile.resumeHref ||
        href === "/#about" ||
        href === "/#projects" ||
        href === "/#now" ||
        href === "/#contact" ||
        allowedProjectExternalUrls.has(href))
    ) {
      safe.push({ label: link["label"], href });
    }
  }
  return safe;
}

function LinkBadgeIcon({ href }: { href?: string }) {
  if (!href) return <ArrowUpRight aria-hidden className="h-3.5 w-3.5 shrink-0 opacity-75" />;
  if (href.startsWith("mailto:")) return <Mail aria-hidden className="h-3.5 w-3.5 shrink-0" />;
  if (href === profile.resumeHref) {
    return <FileText aria-hidden className="h-3.5 w-3.5 shrink-0" />;
  }
  if (href.startsWith("/#")) {
    return <ArrowUpRight aria-hidden className="h-3.5 w-3.5 shrink-0 opacity-75" />;
  }
  return <ExternalLink aria-hidden className="h-3.5 w-3.5 shrink-0 opacity-75" />;
}

function FormattedMessageText({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);
  return (
    <div className="space-y-2.5 text-sm leading-relaxed">
      {blocks.map((block, blockIndex) => {
        const lines = block.split("\n").filter((line) => line.trim().length > 0);
        const bulletLines = lines.filter((line) => /^[-•]\s+/.test(line.trim()));
        if (bulletLines.length > 0 && bulletLines.length === lines.length) {
          return (
            <ul key={blockIndex} className="space-y-1.5 pl-1">
              {lines.map((line, lineIndex) => (
                <li key={lineIndex} className="flex items-start gap-2">
                  <span
                    aria-hidden
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/80"
                  />
                  <span className="min-w-0 break-words">{line.trim().replace(/^[-•]\s+/, "")}</span>
                </li>
              ))}
            </ul>
          );
        }

        if (bulletLines.length > 0) {
          const firstBulletIndex = lines.findIndex((line) => /^[-•]\s+/.test(line.trim()));
          const intro = lines.slice(0, firstBulletIndex).join(" ");
          const listItems = lines.slice(firstBulletIndex);
          return (
            <div key={blockIndex} className="space-y-2">
              {intro ? <p className="break-words">{intro}</p> : null}
              <ul className="space-y-1.5 pl-1">
                {listItems.map((line, lineIndex) => (
                  <li key={lineIndex} className="flex items-start gap-2">
                    <span
                      aria-hidden
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/80"
                    />
                    <span className="min-w-0 break-words">
                      {line.trim().replace(/^[-•]\s+/, "")}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          );
        }

        return (
          <p key={blockIndex} className="whitespace-pre-wrap break-words">
            {block}
          </p>
        );
      })}
    </div>
  );
}

function safePrompts(prompts: unknown): ChatPrompt[] {
  if (!Array.isArray(prompts)) return [];
  const safe: ChatPrompt[] = [];
  for (const value of prompts) {
    if (!value || typeof value !== "object" || Array.isArray(value)) continue;
    const prompt = value as Record<string, unknown>;
    const label = prompt["label"];
    const question = prompt["question"];
    if (
      typeof label === "string" &&
      label.length > 0 &&
      label.length <= 48 &&
      typeof question === "string" &&
      question.length > 0 &&
      question.length <= MAX_CHAT_MESSAGE_LENGTH
    ) {
      safe.push({ label, question });
    }
  }
  return safe;
}

function appendToHistory(previous: ChatMessage[], message: ChatMessage) {
  return [...previous, message].slice(-MAX_VISIBLE_MESSAGES);
}

export function PortfolioChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage]);
  const [draft, setDraft] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");
  const [lastReplyMode, setLastReplyMode] = useState<ReplyMode | null>(null);
  const [notice, setNotice] = useState("");
  const [pendingQuestion, setPendingQuestion] = useState("");
  const [showInfo, setShowInfo] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const transcriptRef = useRef<HTMLDivElement>(null);
  const activeControllerRef = useRef<AbortController | null>(null);
  const activeRequestIdRef = useRef(0);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const routeProjectId = useMemo(() => {
    const match = /^\/projects\/([^/]+)$/.exec(pathname);
    const id = match?.[1];
    return id && getProject(id) ? id : undefined;
  }, [pathname]);
  const routeProject = routeProjectId ? getProject(routeProjectId) : undefined;

  useEffect(() => {
    const scrollToLatest = () => {
      const transcript = transcriptRef.current;
      if (transcript) transcript.scrollTop = transcript.scrollHeight;
    };
    scrollToLatest();
    let frame = window.requestAnimationFrame(() => {
      frame = window.requestAnimationFrame(scrollToLatest);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [messages, isPending, open]);

  useEffect(
    () => () => {
      activeRequestIdRef.current += 1;
      activeControllerRef.current?.abort();
      activeControllerRef.current = null;
    },
    [],
  );

  function appendReply(reply: ReplyPayload) {
    setLastReplyMode(reply.mode);
    setNotice(reply.notice ?? "");
    setMessages((previous) =>
      appendToHistory(
        previous,
        newMessage("assistant", reply.text, {
          links: safeLinks(reply.links),
          prompts: safePrompts(reply.prompts),
          retryable: reply.retryable,
        }),
      ),
    );
  }

  async function sendQuestion(rawQuestion: string, retry = false) {
    if (activeControllerRef.current) return;
    const validation = validateChatInput(rawQuestion);
    if (!validation.ok) {
      setError(
        validation.reason === "empty"
          ? "Write a question before sending."
          : `Keep your message under ${MAX_CHAT_MESSAGE_LENGTH + 1} characters.`,
      );
      textareaRef.current?.focus();
      return;
    }

    setError("");
    setNotice("");
    const question = validation.value;
    const userMessage = retry
      ? [...messages].reverse().find((message) => message.role === "user")
      : newMessage("user", question);
    if (!userMessage) return;

    if (!retry) {
      setDraft("");
      setMessages((previous) => appendToHistory(previous, userMessage));
    } else {
      setMessages((previous) => {
        const last = previous.at(-1);
        return last?.role === "assistant" && last.retryable ? previous.slice(0, -1) : previous;
      });
    }
    setPendingQuestion(question);
    setIsPending(true);

    const context = messages.filter((message) => message.id !== "welcome");
    if (retry && context.at(-1)?.role === "assistant" && context.at(-1)?.retryable) context.pop();
    if (!retry) context.push(userMessage);
    const requestBody = createBoundedChatRequest(context, routeProjectId);

    const controller = new AbortController();
    const requestId = activeRequestIdRef.current + 1;
    activeRequestIdRef.current = requestId;
    activeControllerRef.current = controller;
    let timedOut = false;
    const timeout = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, CLIENT_TIMEOUT_MS);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: requestBody,
        signal: controller.signal,
      });
      let payload: unknown;
      try {
        payload = await response.json();
      } catch {
        throw new Error("The chat server returned an unreadable response.");
      }
      if (requestId !== activeRequestIdRef.current) return;
      if (!response.ok) {
        const serverError =
          payload &&
          typeof payload === "object" &&
          typeof (payload as { error?: unknown }).error === "string"
            ? (payload as { error: string }).error
            : "Chat could not reach the AI service. Please try again.";
        setError(serverError);
        setNotice("No message was sent to Francis.");
        setLastReplyMode("unavailable");
        setMessages((previous) =>
          appendToHistory(
            previous,
            newMessage("assistant", serverError, { retryable: true, prompts: generalPrompts }),
          ),
        );
        return;
      }
      if (!isReplyPayload(payload)) throw new Error("The chat server returned an invalid reply.");
      appendReply({
        ...payload,
        links: safeLinks(payload.links),
        prompts: safePrompts(payload.prompts),
      });
    } catch (caught) {
      if (requestId !== activeRequestIdRef.current) return;
      if (caught instanceof DOMException && caught.name === "AbortError") {
        appendReply({
          mode: "unavailable",
          text: timedOut
            ? "That response took too long. Please try again."
            : "I stopped the response. You can retry when you're ready.",
          links: [],
          prompts: generalPrompts,
          notice: timedOut
            ? "The request timed out. No message was sent to Francis."
            : "No message was sent to Francis.",
          retryable: true,
        });
        return;
      }
      const message =
        caught instanceof Error
          ? caught.message
          : "Chat is temporarily unavailable. Please try again.";
      setError(message);
      appendReply({
        mode: "unavailable",
        text: "I couldn't complete that response. Please try again.",
        links: [],
        prompts: generalPrompts,
        notice: "No message was sent to Francis.",
        retryable: true,
      });
    } finally {
      window.clearTimeout(timeout);
      if (requestId === activeRequestIdRef.current) {
        activeControllerRef.current = null;
        setIsPending(false);
        setPendingQuestion("");
      }
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendQuestion(draft);
  }

  function handleComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing &&
      event.nativeEvent.keyCode !== 229
    ) {
      event.preventDefault();
      void sendQuestion(draft);
    }
  }

  function stopResponse() {
    const controller = activeControllerRef.current;
    if (!controller) return;
    activeRequestIdRef.current += 1;
    activeControllerRef.current = null;
    controller.abort();
    setIsPending(false);
    setPendingQuestion("");
    appendReply({
      mode: "unavailable",
      text: "I stopped the response. You can retry when you're ready.",
      links: [],
      prompts: generalPrompts,
      notice: "No message was sent to Francis.",
      retryable: true,
    });
  }

  function resetConversation() {
    activeRequestIdRef.current += 1;
    activeControllerRef.current?.abort();
    activeControllerRef.current = null;
    setMessages([welcomeMessage]);
    setDraft("");
    setError("");
    setNotice("");
    setLastReplyMode(null);
    setIsPending(false);
    setPendingQuestion("");
    textareaRef.current?.focus();
  }

  const modeLabel =
    lastReplyMode === "ai"
      ? "Gemini live"
      : lastReplyMode === "portfolio"
        ? "Portfolio guide"
        : lastReplyMode === "unavailable"
          ? "Offline fallback"
          : "AI assistant";

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <button
            type="button"
            aria-label={
              routeProject
                ? `Ask Francis — AI assistant about ${routeProject.title}`
                : "Ask Francis — AI portfolio assistant"
            }
            className="chat-launcher group fixed bottom-4 right-4 z-40 rounded-none text-left sm:bottom-5 sm:right-5"
          >
            <span
              aria-hidden
              className="chat-launcher-tab absolute -top-[12px] left-2.5 z-10 inline-flex max-w-[10rem] items-center gap-1 border-2 border-primary bg-primary px-1.5 py-[2px] font-pixel text-[8px] uppercase leading-none tracking-wider text-primary-foreground sm:max-w-[12.5rem] sm:text-[9px]"
            >
              <span className="shrink-0 leading-none">▶</span>
              <span className="truncate">{routeProject ? routeProject.title : "TALK"}</span>
            </span>

            <span className="relative flex items-center gap-2.5 overflow-hidden bg-card px-2.5 py-2 sm:gap-3 sm:px-3 sm:py-2.5">
              <span
                aria-hidden
                className="chat-launcher-texture pointer-events-none absolute inset-0 opacity-75"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute inset-[3px] border border-primary/20"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute left-1 top-1 h-1 w-1 bg-primary/70"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute right-1 top-1 h-1 w-1 bg-primary/70"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute bottom-1 left-1 h-1 w-1 bg-primary/70"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute bottom-1 right-1 h-1 w-1 bg-primary/70"
              />

              <span className="relative shrink-0">
                <span className="chat-launcher-frame block h-10 w-10 overflow-hidden border-2 border-primary bg-background p-[2px] sm:h-11 sm:w-11">
                  <img
                    src={pixelPortrait}
                    alt=""
                    width={40}
                    height={40}
                    className="chat-launcher-sprite h-full w-full object-cover object-top"
                  />
                </span>
                <span aria-hidden className="absolute -bottom-1 -right-1 z-10 flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping bg-emerald-400 opacity-75 motion-reduce:hidden" />
                  <span className="relative inline-flex h-3 w-3 border border-card bg-emerald-500" />
                </span>
              </span>

              <span className="relative flex min-w-0 flex-col">
                <span className="flex items-center gap-1.5">
                  <span className="font-sans text-[13px] font-bold leading-none tracking-tight text-foreground sm:text-sm">
                    Ask Francis
                  </span>
                  <span className="hidden items-center gap-1 border border-primary/40 bg-primary/10 px-1 py-[2px] font-pixel text-[8px] uppercase leading-none tracking-wider text-primary sm:inline-flex">
                    <span aria-hidden className="h-1 w-1 bg-primary" />
                    AI
                  </span>
                </span>
                <span className="mt-1 flex max-w-[9.5rem] items-center gap-1 font-pixel text-[10px] leading-tight text-muted-foreground sm:max-w-[12.5rem]">
                  <span aria-hidden className="shrink-0 text-primary">
                    &gt;
                  </span>
                  <span className="truncate">
                    {routeProject ? `About ${routeProject.title}` : "Ask me anything"}
                  </span>
                  <span
                    aria-hidden
                    className="pixel-cursor inline-block h-[10px] w-[5px] shrink-0 bg-primary/85"
                  />
                </span>
              </span>

              <span
                aria-hidden
                className="chat-launcher-action relative ml-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center border-2 border-primary bg-primary text-primary-foreground group-hover:bg-primary/90 sm:h-10 sm:w-10"
              >
                <svg
                  viewBox="0 0 16 16"
                  className="h-4 w-4 transition-transform duration-150 group-hover:scale-110 motion-reduce:transform-none motion-reduce:transition-none sm:h-[18px] sm:w-[18px]"
                  fill="currentColor"
                  shapeRendering="crispEdges"
                >
                  <rect x="3" y="2" width="10" height="1" />
                  <rect x="2" y="3" width="1" height="1" />
                  <rect x="13" y="3" width="1" height="1" />
                  <rect x="1" y="4" width="1" height="6" />
                  <rect x="14" y="4" width="1" height="6" />
                  <rect x="2" y="10" width="1" height="3" />
                  <rect x="3" y="13" width="1" height="1" />
                  <rect x="4" y="12" width="1" height="1" />
                  <rect x="5" y="11" width="1" height="1" />
                  <rect x="6" y="11" width="7" height="1" />
                  <rect x="13" y="10" width="1" height="1" />
                  <rect x="4" y="6" width="2" height="2" />
                  <rect x="7" y="6" width="2" height="2" />
                  <rect x="10" y="6" width="2" height="2" />
                </svg>
              </span>
            </span>
          </button>
        </DialogTrigger>
        <DialogContent
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            textareaRef.current?.focus();
          }}
          className="fixed left-auto top-auto right-3 bottom-3 flex h-[min(45rem,calc(100dvh-1.5rem))] w-[min(28.5rem,calc(100vw-1.5rem))] translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-2xl border border-border/80 bg-background/95 p-0 shadow-2xl shadow-black/20 backdrop-blur-xl duration-200 sm:right-5 sm:bottom-5 [&>button:last-child]:right-3 [&>button:last-child]:top-3.5 [&>button:last-child]:z-10 [&>button:last-child]:flex [&>button:last-child]:h-9 [&>button:last-child]:w-9 [&>button:last-child]:items-center [&>button:last-child]:justify-center [&>button:last-child]:rounded-lg [&>button:last-child]:border [&>button:last-child]:border-border/70 [&>button:last-child]:bg-background/80 [&>button:last-child]:text-muted-foreground [&>button:last-child]:opacity-100 [&>button:last-child]:transition-colors [&>button:last-child]:hover:border-primary/40 [&>button:last-child]:hover:bg-muted [&>button:last-child]:hover:text-foreground [&>button:last-child]:focus-visible:ring-2 [&>button:last-child]:focus-visible:ring-ring"
        >
          <div
            aria-hidden
            className="h-1 w-full shrink-0 bg-gradient-to-r from-primary/60 via-primary to-primary/60"
          />
          <DialogHeader className="shrink-0 border-b border-border/70 bg-card/85 px-4 py-3 pr-14 text-left backdrop-blur-md">
            <div className="flex min-h-10 items-center gap-3">
              <div className="relative shrink-0">
                <img
                  src={portrait}
                  alt=""
                  className="h-10 w-10 rounded-full border border-primary/30 object-cover ring-2 ring-primary/15"
                  width={40}
                  height={40}
                />
                <span
                  aria-hidden
                  className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-card ${
                    lastReplyMode === "unavailable" ? "bg-amber-500" : "bg-emerald-500"
                  }`}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <DialogTitle className="truncate font-heading text-sm font-bold sm:text-base">
                    {profile.name}
                  </DialogTitle>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-primary/25 bg-primary/10 px-2 py-0.5 font-pixel text-[9px] uppercase tracking-wider text-primary">
                    <Sparkles aria-hidden className="h-2.5 w-2.5" />
                    AI
                  </span>
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                  <span>{modeLabel}</span>
                  {routeProject ? (
                    <>
                      <span aria-hidden className="text-border">
                        ·
                      </span>
                      <span className="truncate font-medium text-primary">
                        Viewing {routeProject.title}
                      </span>
                    </>
                  ) : null}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowInfo((prev) => !prev)}
                  aria-expanded={showInfo}
                  aria-label="How this chat works"
                  title="How this chat works"
                  className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    showInfo
                      ? "border-primary/40 bg-primary/10 text-primary"
                      : "border-transparent text-muted-foreground hover:border-border/70 hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <Info aria-hidden className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={resetConversation}
                  aria-label="Reset chat"
                  title="Reset chat"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-transparent text-muted-foreground transition-colors hover:border-border/70 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <RotateCcw aria-hidden className="h-4 w-4" />
                </button>
              </div>
            </div>
            <DialogDescription className="sr-only">
              AI portfolio assistant for Francis Giann Empleo. Toggle the info button for data and
              privacy details.
            </DialogDescription>
          </DialogHeader>

          {showInfo && (
            <div className="shrink-0 border-b border-border/70 bg-muted/50 px-4 py-2.5 text-xs leading-relaxed text-muted-foreground">
              <p>
                Live replies use Google's Gemini API. On the free tier, Google may use messages to
                improve its products. Nothing is sent directly to Francis.{" "}
                <a
                  href="https://ai.google.dev/gemini-api/docs/pricing#gemini-2.5-flash-lite"
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-primary underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Pricing &amp; terms
                </a>
              </p>
            </div>
          )}

          <div
            ref={transcriptRef}
            role="log"
            aria-label="Chat conversation"
            aria-live="polite"
            aria-relevant="additions text"
            aria-atomic="false"
            className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain bg-gradient-to-b from-muted/20 via-background to-muted/10 px-4 py-4 sm:px-5"
          >
            {messages.map((message, index) => (
              <div
                key={message.id}
                className={`flex items-end gap-2 ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {message.role === "assistant" && (
                  <img
                    src={portrait}
                    alt=""
                    className="mb-1 hidden h-6 w-6 shrink-0 rounded-full border border-border/80 object-cover sm:block"
                    width={24}
                    height={24}
                  />
                )}
                <article
                  aria-label={
                    message.role === "user" ? "Your message" : "Portfolio assistant reply"
                  }
                  className={`max-w-[88%] space-y-3 px-4 py-3 ${
                    message.role === "user"
                      ? "rounded-2xl rounded-br-sm bg-primary text-primary-foreground shadow-sm shadow-primary/15"
                      : "rounded-2xl rounded-bl-sm border border-border/80 bg-card/95 text-card-foreground shadow-xs"
                  }`}
                >
                  <FormattedMessageText text={message.text} />

                  {message.role === "assistant" && message.links.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 border-t border-border/60 pt-2.5">
                      {message.links.map((link) =>
                        link.projectId && getProject(link.projectId) ? (
                          <Link
                            key={`${link.label}-${link.projectId}`}
                            to="/projects/$projectId"
                            params={{ projectId: link.projectId }}
                            viewTransition={{ types: ["route"] }}
                            onClick={() => setOpen(false)}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-primary/25 bg-primary/5 px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:border-primary/50 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <span>{link.label}</span>
                            <ArrowUpRight aria-hidden className="h-3.5 w-3.5 shrink-0 opacity-75" />
                          </Link>
                        ) : link.href && link.href.startsWith("/#") ? (
                          <a
                            key={`${link.label}-${link.href}`}
                            href={link.href}
                            onClick={() => setOpen(false)}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-primary/25 bg-primary/5 px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:border-primary/50 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <span>{link.label}</span>
                            <LinkBadgeIcon href={link.href} />
                          </a>
                        ) : link.href ? (
                          <a
                            key={`${link.label}-${link.href}`}
                            href={link.href}
                            target={link.href.startsWith("https:") ? "_blank" : undefined}
                            rel={link.href.startsWith("https:") ? "noreferrer" : undefined}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-primary/25 bg-primary/5 px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:border-primary/50 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <span>{link.label}</span>
                            <LinkBadgeIcon href={link.href} />
                          </a>
                        ) : null,
                      )}
                    </div>
                  )}

                  {message.role === "assistant" &&
                    index === messages.length - 1 &&
                    message.retryable && (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => {
                          const previousUser = messages
                            .slice(0, index)
                            .reverse()
                            .find((item) => item.role === "user");
                          if (previousUser) void sendQuestion(previousUser.text, true);
                        }}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                      >
                        <RotateCcw aria-hidden className="h-3.5 w-3.5" />
                        Try again
                      </button>
                    )}

                  {message.role === "assistant" &&
                    index === messages.length - 1 &&
                    message.prompts.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {message.prompts.map((prompt) => (
                          <button
                            key={`${prompt.label}-${prompt.question}`}
                            type="button"
                            disabled={isPending}
                            onClick={() => void sendQuestion(prompt.question)}
                            className="inline-flex min-h-9 items-center gap-1 rounded-full border border-border/80 bg-background/90 px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:bg-primary/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                          >
                            <MessageCircle
                              aria-hidden
                              className="h-3 w-3 shrink-0 text-primary/70"
                            />
                            {prompt.label}
                          </button>
                        ))}
                      </div>
                    )}
                </article>
              </div>
            ))}
            {isPending && (
              <div className="flex items-end gap-2" role="status" aria-live="polite">
                <img
                  src={portrait}
                  alt=""
                  className="mb-1 hidden h-6 w-6 shrink-0 rounded-full border border-border/80 object-cover sm:block"
                  width={24}
                  height={24}
                />
                <div className="inline-flex items-center gap-2.5 rounded-2xl rounded-bl-sm border border-border/80 bg-card/95 px-4 py-3 text-xs font-medium text-muted-foreground shadow-xs">
                  <span className="inline-flex items-center gap-1" aria-hidden>
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.24s] motion-reduce:animate-none" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.12s] motion-reduce:animate-none" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary motion-reduce:animate-none" />
                  </span>
                  <span>Thinking…</span>
                </div>
              </div>
            )}
            <div aria-hidden className="h-px" />
          </div>

          <div className="shrink-0 border-t border-border/70 bg-card/60 px-4 pb-[max(0.875rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md sm:px-5">
            {notice && (
              <p className="mb-2 rounded-lg border border-border/70 bg-muted/50 px-2.5 py-1.5 text-[11px] leading-relaxed text-muted-foreground">
                {notice}
              </p>
            )}
            {error && (
              <p
                role="alert"
                className="mb-2 rounded-lg border border-destructive/30 bg-destructive/10 px-2.5 py-1.5 text-xs leading-relaxed text-destructive"
              >
                {error}
              </p>
            )}
            <form
              onSubmit={handleSubmit}
              className="flex items-end gap-2 rounded-xl border border-input bg-background/95 p-1.5 shadow-xs transition-colors focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-ring/20"
            >
              <label htmlFor="portfolio-chat-composer" className="sr-only">
                Your question
              </label>
              <textarea
                ref={textareaRef}
                id="portfolio-chat-composer"
                value={draft}
                onChange={(event) => {
                  setDraft(event.currentTarget.value);
                  if (error) setError("");
                }}
                onKeyDown={handleComposerKeyDown}
                maxLength={MAX_CHAT_MESSAGE_LENGTH}
                rows={2}
                placeholder={
                  routeProject
                    ? `Ask about ${routeProject.title} or anything else…`
                    : "Ask about Francis, projects, or stack…"
                }
                className="min-h-10 max-h-32 min-w-0 flex-1 resize-none border-0 bg-transparent px-2.5 py-1.5 text-sm leading-relaxed placeholder:text-muted-foreground focus:outline-none focus:ring-0 disabled:opacity-60"
                aria-describedby="portfolio-chat-hint"
                disabled={isPending}
              />
              {isPending ? (
                <button
                  type="button"
                  onClick={stopResponse}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label={`Stop reply to: ${pendingQuestion}`}
                >
                  <Square aria-hidden className="h-4 w-4 fill-current" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs transition-all hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Send question"
                >
                  <Send aria-hidden className="h-4 w-4" />
                </button>
              )}
            </form>
            <div
              id="portfolio-chat-hint"
              className="mt-1.5 flex items-center justify-between gap-2 px-1 text-[11px] text-muted-foreground"
            >
              <span>Enter to send · Shift+Enter for new line</span>
              {draft.length > 0 && (
                <span>
                  {draft.length}/{MAX_CHAT_MESSAGE_LENGTH}
                </span>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
