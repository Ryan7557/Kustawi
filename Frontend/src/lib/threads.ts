import { getSupabaseClient, isSupabaseConfigured } from "@/integrations/supabase/client";
import type { UIMessage } from "ai";
import {
  appendLocalMessages,
  createLocalThread,
  deleteLocalThread,
  listLocalThreads,
  loadLocalMessages,
  renameLocalThread,
} from "@/lib/localThreads";

const VISITOR_KEY = "kit_visitor_id";

export function getVisitorId(): string {
  if (typeof window === "undefined") return "ssr";
  let id = localStorage.getItem(VISITOR_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(VISITOR_KEY, id);
  }
  return id;
}

export async function listThreads() {
  if (!isSupabaseConfigured()) return listLocalThreads();
  const visitorId = getVisitorId();
  const { data, error } = await getSupabaseClient()
    .from("chat_threads")
    .select("id,title,updated_at")
    .eq("visitor_id", visitorId)
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createThread(title = "New chat"): Promise<string> {
  if (!isSupabaseConfigured()) return createLocalThread(title);
  const visitorId = getVisitorId();
  const { data, error } = await getSupabaseClient()
    .from("chat_threads")
    .insert({ visitor_id: visitorId, title })
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}

export async function deleteThread(id: string) {
  if (id.startsWith("local-")) {
    deleteLocalThread(id);
    return;
  }
  const { error } = await getSupabaseClient().from("chat_threads").delete().eq("id", id);
  if (error) throw error;
}

export async function renameThread(id: string, title: string) {
  if (id.startsWith("local-")) {
    renameLocalThread(id, title);
    return;
  }
  await getSupabaseClient().from("chat_threads").update({ title }).eq("id", id);
}

export async function loadMessages(threadId: string): Promise<UIMessage[]> {
  if (threadId.startsWith("local-")) return loadLocalMessages(threadId);
  const { data, error } = await getSupabaseClient()
    .from("chat_messages")
    .select("id,role,parts,ordinal")
    .eq("thread_id", threadId)
    .order("ordinal", { ascending: true });
  if (error) throw error;
  return (data ?? []).map((m) => ({
    id: m.id,
    role: m.role as UIMessage["role"],
    parts: (m.parts as UIMessage["parts"]) ?? [],
  }));
}

export async function appendMessages(threadId: string, messages: UIMessage[], startOrdinal: number) {
  if (!messages.length) return;
  if (threadId.startsWith("local-")) {
    appendLocalMessages(threadId, messages, startOrdinal);
    return;
  }
  const rows = messages.map((m, i) => ({
    thread_id: threadId,
    role: m.role,
    parts: m.parts,
    ordinal: startOrdinal + i,
  }));
  const supabase = getSupabaseClient();
  await supabase.from("chat_messages").insert(rows);
  await supabase.from("chat_threads").update({ updated_at: new Date().toISOString() }).eq("id", threadId);
}
