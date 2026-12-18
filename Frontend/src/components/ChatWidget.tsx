import { useChat } from "@ai-sdk/react";
import { type UIMessage, DefaultChatTransport } from "ai";
import { useEffect, useRef, useState, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Send, Plus, Trash2, MessageSquare, GraduationCap, Loader2, X, MessageCircle, History } from "lucide-react";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import {
  listThreads,
  createThread,
  deleteThread,
  loadMessages,
  appendMessages,
  renameThread,
} from "@/lib/threads";

type ThreadRow = { id: string; title: string; updated_at: string };

export function ChatWidget({ compact = false }: { compact?: boolean }) {
  const [threads, setThreads] = useState<ThreadRow[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loadedThreadId, setLoadedThreadId] = useState<string | null>(null);
  const [initial, setInitial] = useState<UIMessage[]>([]);
  const [loadingThread, setLoadingThread] = useState(false);
  const [threadError, setThreadError] = useState<string | null>(null);
  const [storageUnavailable, setStorageUnavailable] = useState(false);
  const [localStorageMode, setLocalStorageMode] = useState(!isSupabaseConfigured());
  const [retryCount, setRetryCount] = useState(0);
  const savedCountRef = useRef(0);

  // Initial bootstrap
  useEffect(() => {
    let cancelled = false;
    const bootstrap = async () => {
      setThreadError(null);
      setStorageUnavailable(false);
      setLocalStorageMode(!isSupabaseConfigured());
      try {
        const t = await listThreads();
        if (cancelled) return;
        let selectedThread = t[0];
        if (t.length === 0) {
          const id = await createThread("Welcome");
          if (cancelled) return;
          selectedThread = { id, title: "Welcome", updated_at: new Date().toISOString() };
        }
        const messages = await loadMessages(selectedThread.id);
        if (cancelled) return;
        setThreads(t.length === 0 ? [selectedThread] : t);
        setInitial(messages);
        savedCountRef.current = messages.length;
        setLoadedThreadId(selectedThread.id);
        setActiveId(selectedThread.id);
      } catch (error) {
        if (!cancelled) {
          console.warn("Chat storage unavailable; starting a temporary conversation.", error);
          const id = "guest-" + Date.now();
          setInitial([]);
          savedCountRef.current = 0;
          setLoadedThreadId(id);
          setThreads([{ id, title: "Temporary chat", updated_at: new Date().toISOString() }]);
          setActiveId(id);
          setLocalStorageMode(false);
          setStorageUnavailable(true);
        }
      }
    };
    void bootstrap();
    return () => { cancelled = true; };
  }, [retryCount]);

  // Load messages on thread switch
  useEffect(() => {
    if (!activeId) return;
    let cancelled = false;
    if (loadedThreadId === activeId) {
      setLoadingThread(false);
      return () => { cancelled = true; };
    }
    if (activeId.startsWith("guest-")) {
      setInitial([]);
      savedCountRef.current = 0;
      setLoadedThreadId(activeId);
      setLoadingThread(false);
      return () => { cancelled = true; };
    }
    setLoadingThread(true);
    setThreadError(null);
    loadMessages(activeId)
      .then((msgs) => {
        if (cancelled) return;
        setInitial(msgs);
        savedCountRef.current = msgs.length;
        setLoadedThreadId(activeId);
      })
      .catch((error) => {
        if (!cancelled) {
          console.warn("Could not load conversation; starting a temporary conversation.", error);
          const id = "guest-" + Date.now();
          setInitial([]);
          savedCountRef.current = 0;
          setLoadedThreadId(id);
          setThreads([{ id, title: "Temporary chat", updated_at: new Date().toISOString() }]);
          setActiveId(id);
          setLocalStorageMode(false);
          setStorageUnavailable(true);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingThread(false);
      });
    return () => { cancelled = true; };
  }, [activeId, loadedThreadId, retryCount]);

  if (threadError) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-sm text-destructive">Chat could not connect to its conversation store.</p>
        <p className="max-w-sm text-xs text-muted-foreground">{threadError}</p>
        <Button size="sm" onClick={() => setRetryCount((count) => count + 1)}>Retry</Button>
      </div>
    );
  }

  if (!activeId || loadingThread) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="size-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <ChatShell
      key={activeId}
      threadId={activeId}
      initialMessages={initial}
      threads={threads}
      compact={compact}
      storageUnavailable={storageUnavailable}
      localStorageMode={localStorageMode}
      onRetryStorage={() => setRetryCount((count) => count + 1)}
      onNewThread={async () => {
        try {
          const id = await createThread();
          setStorageUnavailable(false);
          setLocalStorageMode(!isSupabaseConfigured());
          setThreads((p) => [{ id, title: "New chat", updated_at: new Date().toISOString() }, ...p]);
          setInitial([]);
          savedCountRef.current = 0;
          setLoadedThreadId(id);
          setActiveId(id);
        } catch (err) {
          console.warn("Could not create thread on database, creating guest thread:", err);
          const id = "guest-" + Date.now();
          setInitial([]);
          savedCountRef.current = 0;
          setLoadedThreadId(id);
          setThreads((p) => [{ id, title: "New chat", updated_at: new Date().toISOString() }, ...p]);
          setActiveId(id);
          setLocalStorageMode(false);
          setStorageUnavailable(true);
        }
      }}
      onSelect={async (id) => {
        if (id === activeId) return;
        setLoadingThread(true);
        try {
          const messages = await loadMessages(id);
          setInitial(messages);
          savedCountRef.current = messages.length;
          setLoadedThreadId(id);
          setActiveId(id);
        } catch (error) {
          console.warn("Could not load conversation; starting a temporary conversation.", error);
          const guestId = "guest-" + Date.now();
          setInitial([]);
          savedCountRef.current = 0;
          setLoadedThreadId(guestId);
          setThreads([{ id: guestId, title: "Temporary chat", updated_at: new Date().toISOString() }]);
          setActiveId(guestId);
          setLocalStorageMode(false);
          setStorageUnavailable(true);
        } finally {
          setLoadingThread(false);
        }
      }}
      onDelete={async (id) => {
        try {
          if (!id.startsWith("guest-")) {
            await deleteThread(id);
          }
        } catch (err) {
          console.warn("Could not delete thread on database:", err);
        }
        const next = threads.filter((t) => t.id !== id);
        setThreads(next);
        if (id === activeId) {
          if (next.length) setActiveId(next[0].id);
          else {
            try {
              const nid = await createThread();
              setInitial([]);
              savedCountRef.current = 0;
              setLoadedThreadId(nid);
              setThreads([{ id: nid, title: "New chat", updated_at: new Date().toISOString() }]);
              setActiveId(nid);
              setLocalStorageMode(!isSupabaseConfigured());
              setStorageUnavailable(false);
            } catch (err) {
              console.warn("Could not create a replacement chat thread:", err);
              const nid = "guest-" + Date.now();
              setInitial([]);
              savedCountRef.current = 0;
              setLoadedThreadId(nid);
              setThreads([{ id: nid, title: "New chat", updated_at: new Date().toISOString() }]);
              setActiveId(nid);
              setLocalStorageMode(false);
              setStorageUnavailable(true);
            }
          }
        }
      }}
      savedCountRef={savedCountRef}
      onTitleSet={(title) => {
        if (!activeId.startsWith("guest-")) {
          renameThread(activeId, title).catch((err) =>
            console.warn("Could not update conversation title:", err)
          );
        }
        setThreads((p) => p.map((t) => (t.id === activeId ? { ...t, title } : t)));
      }}
    />
  );
}

function ChatShell({
  threadId,
  initialMessages,
  threads,
  compact,
  storageUnavailable,
  localStorageMode,
  onRetryStorage,
  onNewThread,
  onSelect,
  onDelete,
  savedCountRef,
  onTitleSet,
}: {
  threadId: string;
  initialMessages: UIMessage[];
  threads: ThreadRow[];
  compact: boolean;
  storageUnavailable: boolean;
  localStorageMode: boolean;
  onRetryStorage: () => void;
  onNewThread: () => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  savedCountRef: React.MutableRefObject<number>;
  onTitleSet: (title: string) => void;
}) {
  const transport = useMemo(() => {
    const apiBase = import.meta.env.VITE_API_BASE_URL?.replace(/\/api\/admin\/?$/, "").replace(/\/$/, "");
    const api =
      import.meta.env.VITE_CHAT_API_URL ||
      (apiBase ? `${apiBase}/api/chat` : import.meta.env.DEV ? "http://localhost:5000/api/chat" : "/api/chat");
    return new DefaultChatTransport({ api });
  }, []);
  
  const chatObj = useChat({
    id: threadId,
    messages: initialMessages,
    transport,
  });
  
  const { messages, status, error, sendMessage } = chatObj;




  const [input, setInput] = useState("");
  const [saveError, setSaveError] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const titleSetRef = useRef(initialMessages.some((m) => m.role === "user"));

  // Persist new messages
  useEffect(() => {
    // Only save when streaming is done or ready
    if (status !== "ready" && status !== "error") return;
    const saved = savedCountRef.current;
    const newOnes = messages.slice(saved);
    if (newOnes.length === 0) return;
    if (!threadId.startsWith("guest-")) {
      appendMessages(threadId, newOnes, saved)
        .then(() => {
          savedCountRef.current = messages.length;
          setSaveError(false);
        })
        .catch((err) => {
          console.warn("Could not save chat messages:", err);
          setSaveError(true);
        });
    } else {
      savedCountRef.current = messages.length;
    }
    // First user message becomes title
    if (!titleSetRef.current) {
      const firstUser = messages.find((m) => m.role === "user");
      if (firstUser) {
        const text = textOf(firstUser).slice(0, 60) || "New chat";
        onTitleSet(text);
        titleSetRef.current = true;
      }
    }
  }, [status, messages, threadId, savedCountRef, onTitleSet]);

  // Focus & scroll
  useEffect(() => {
    inputRef.current?.focus();
  }, [threadId, status]);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, status]);

  const busy = status === "submitted" || status === "streaming";

  const submit = async () => {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    
    await sendMessage({ text });
  };

  return (
    <div className={cn("flex h-full overflow-hidden bg-background text-foreground", compact ? "" : "border rounded-2xl shadow-xl")}>
      {!compact && (
        <aside className="hidden md:flex w-64 flex-col border-r bg-muted/30">
          <div className="p-3">
            <Button onClick={onNewThread} className="w-full gap-2 bg-primary text-primary-foreground" size="sm">
              <Plus className="size-4" /> New chat
            </Button>
          </div>
          <ScrollArea className="flex-1">
            <ul className="space-y-1 px-2 pb-3">
              {threads.map((t) => (
                <li key={t.id} className="flex items-center gap-1">
                  <button
                    onClick={() => onSelect(t.id)}
                    className={cn(
                      "flex-1 text-left text-sm px-2 py-2 rounded-md truncate hover:bg-accent",
                      t.id === threadId && "bg-accent font-medium",
                    )}
                  >
                    <MessageSquare className="inline size-3.5 mr-2 -mt-0.5 text-muted-foreground" />
                    {t.title}
                  </button>
                  <button
                    onClick={() => onDelete(t.id)}
                    className="p-1.5 rounded-md text-muted-foreground hover:bg-accent hover:text-destructive"
                    aria-label="Delete thread"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </ScrollArea>
        </aside>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center justify-between gap-2 px-4 py-3 border-b bg-gradient-to-r from-primary/10 to-transparent">
          <div className="flex items-center gap-2 min-w-0">
            <div className="size-9 rounded-full bg-primary text-primary-foreground grid place-items-center flex-shrink-0">
              <GraduationCap className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-sm">KIT Student Care</p>
              <p className="text-xs text-muted-foreground truncate">Ask about courses, fees, campuses</p>
            </div>
          </div>
          {compact && (
            <div className="flex items-center gap-1">
              <Button
                onClick={() => setHistoryOpen((open) => !open)}
                size="sm"
                variant="ghost"
                className="gap-1"
                aria-expanded={historyOpen}
                aria-controls="chat-history"
              >
                <History className="size-3.5" /> History
              </Button>
              <Button onClick={onNewThread} size="sm" variant="ghost" className="gap-1">
                <Plus className="size-3.5" /> New
              </Button>
            </div>
          )}
        </header>

        {compact && historyOpen && (
          <nav id="chat-history" aria-label="Conversation history" className="max-h-40 shrink-0 overflow-y-auto border-b bg-muted/30 p-2">
            <ul className="space-y-1">
              {threads.map((thread) => (
                <li key={thread.id} className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(thread.id);
                      setHistoryOpen(false);
                    }}
                    aria-current={thread.id === threadId ? "page" : undefined}
                    className={cn(
                      "min-w-0 flex-1 truncate rounded-md px-3 py-2 text-left text-sm hover:bg-accent",
                      thread.id === threadId && "bg-accent font-medium",
                    )}
                  >
                    {thread.title}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(thread.id)}
                    aria-label={`Delete ${thread.title}`}
                    className="shrink-0 rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {storageUnavailable && (
          <div role="status" className="flex items-center justify-between gap-3 border-b bg-muted/50 px-4 py-2">
            <p className="text-xs text-muted-foreground">
              Conversation storage is unavailable. This temporary chat won’t be saved after you close it.
            </p>
            <Button onClick={onRetryStorage} size="sm" variant="outline" className="shrink-0">
              Retry
            </Button>
          </div>
        )}
        {localStorageMode && (
          <div role="status" className="border-b bg-muted/50 px-4 py-2">
            <p className="text-xs text-muted-foreground">
              Chats are saved in this browser only and won’t sync to other devices.
            </p>
          </div>
        )}
        {saveError && (
          <div role="alert" className="border-b bg-destructive/10 px-4 py-2">
            <p className="text-xs text-destructive">This conversation could not be saved. Check your browser storage and try again.</p>
          </div>
        )}

        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {messages.length === 0 && (
            <EmptyState onPick={(q) => { void sendMessage({ text: q }); }} />
          )}
          {messages.map((m) => (
            <Message key={m.id} m={m} />
          ))}
          {status === "submitted" && (
            <div className="text-sm text-muted-foreground italic animate-pulse">Thinking…</div>
          )}
          {error && (
            <div className="text-sm text-destructive">Error: {error.message}</div>
          )}
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); submit(); }}
          className="border-t bg-background p-3"
        >
          <div className="flex items-end gap-2">
            <Textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submit();
                }
              }}
              placeholder="Ask about a course, fees, campuses…"
              rows={1}
              className="resize-none min-h-[44px] max-h-32 bg-transparent text-foreground"
            />
            <Button type="submit" size="icon" disabled={busy || !input.trim()} className="flex-shrink-0 bg-primary">
              {busy ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function EmptyState({ onPick }: { onPick: (q: string) => void }) {
  const suggestions = [
    "What courses do you offer?",
    "I want a career in IT — which course should I pick?",
    "How much does the Diploma in IT cost?",
    "Which campus is in Harare?",
  ];
  return (
    <div className="py-6 space-y-4">
      <div className="text-center space-y-1">
        <p className="font-medium">Welcome to KIT 👋</p>
        <p className="text-sm text-muted-foreground">I can help you choose a course, see roadmaps, fees and find a campus.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {suggestions.map((s) => (
          <button
            key={s}
            onClick={() => onPick(s)}
            className="text-left text-sm rounded-lg border bg-card px-3 py-2 hover:bg-accent transition"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

function Message({ m }: { m: UIMessage }) {
  const isUser = m.role === "user";
  const parts = m.parts;
  
  return (
    <div className={cn("flex", isUser ? "justify-end" : "justify-start")}>
      <div className={cn(
        "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm",
        isUser ? "bg-primary text-primary-foreground rounded-br-sm" : "bg-muted text-foreground rounded-bl-sm",
      )}>
        {parts.map((part, i) => {
          if (part.type === "text") {
            return (
              <div key={i} className="prose prose-sm dark:prose-invert max-w-none [&>*]:my-1 [&_p]:my-1">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{part.text}</ReactMarkdown>
              </div>
            );
          }
          if (part.type?.startsWith("tool-")) {
            const tp = part as unknown as { type: string; state?: string; input?: unknown };
            const toolName = tp.type.replace("tool-", "");
            return (
              <div key={i} className="my-1 text-xs italic opacity-70 flex items-center gap-1">
                <Loader2 className={cn("size-3", tp.state === "output-available" ? "hidden" : "animate-spin")} />
                Looking up {toolName}…
              </div>
            );
          }
          return null;
        })}
      </div>
    </div>
  );
}

function textOf(m: UIMessage): string {
  return m.parts.map((p) => (p.type === "text" ? p.text : "")).join(" ").trim();
}

// Global Floating Chat Wrapper
export function FloatingChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setHasScrolled(true);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      {isOpen && (
        <div className="fixed bottom-20 right-4 w-[350px] h-[500px] sm:w-[400px] sm:h-[600px] z-50 flex flex-col bg-background rounded-2xl shadow-2xl border overflow-hidden animate-in slide-in-from-bottom-5">
          <div className="flex justify-between items-center p-2 bg-muted/50 border-b">
            <span className="font-semibold px-2">Chat with Us</span>
            <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="h-8 w-8 rounded-full">
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex-1 overflow-hidden">
            <ChatWidget compact={true} />
          </div>
        </div>
      )}
      {hasScrolled && !isOpen && (
        <div
          aria-hidden="true"
          className="fixed bottom-8 right-[5.5rem] z-50 whitespace-nowrap rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-primary shadow-lg ring-1 ring-border animate-in fade-in slide-in-from-right-2"
        >
          Click Me if you want to chat
          <span className="absolute -right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 rotate-45 bg-white" />
        </div>
      )}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Close chat" : "Open chat"}
        aria-expanded={isOpen}
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-xl bg-primary text-primary-foreground hover:bg-primary/90 z-50 p-0"
      >
        {isOpen ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </Button>
    </>
  );
}
