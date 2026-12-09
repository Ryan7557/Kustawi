import type { UIMessage } from "ai";

export type LocalThread = {
  id: string;
  title: string;
  updated_at: string;
  messages: UIMessage[];
};

const STORAGE_KEY = "kit_chat_threads_v1";

function readThreads(): LocalThread[] {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];

  const parsed: unknown = JSON.parse(raw);
  if (
    !Array.isArray(parsed) ||
    parsed.some(
      (thread) =>
        !thread ||
        typeof thread.id !== "string" ||
        typeof thread.title !== "string" ||
        typeof thread.updated_at !== "string" ||
        !Array.isArray(thread.messages)
    )
  ) {
    throw new Error("Saved local chat data is invalid. Clear this site's chat data to continue.");
  }

  return parsed as LocalThread[];
}

function writeThreads(threads: LocalThread[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(threads));
}

export function listLocalThreads(): Omit<LocalThread, "messages">[] {
  return readThreads()
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .map(({ id, title, updated_at }) => ({ id, title, updated_at }));
}

export function createLocalThread(title = "New chat"): string {
  const id = `local-${crypto.randomUUID()}`;
  const threads = readThreads();
  threads.unshift({ id, title, updated_at: new Date().toISOString(), messages: [] });
  writeThreads(threads);
  return id;
}

export function deleteLocalThread(id: string): void {
  writeThreads(readThreads().filter((thread) => thread.id !== id));
}

export function renameLocalThread(id: string, title: string): void {
  const threads = readThreads();
  const thread = threads.find((item) => item.id === id);
  if (!thread) throw new Error(`Local chat thread "${id}" was not found.`);
  thread.title = title;
  thread.updated_at = new Date().toISOString();
  writeThreads(threads);
}

export function loadLocalMessages(id: string): UIMessage[] {
  const thread = readThreads().find((item) => item.id === id);
  if (!thread) throw new Error(`Local chat thread "${id}" was not found.`);
  return thread.messages;
}

export function appendLocalMessages(id: string, messages: UIMessage[], startOrdinal: number): void {
  if (!messages.length) return;
  const threads = readThreads();
  const thread = threads.find((item) => item.id === id);
  if (!thread) throw new Error(`Local chat thread "${id}" was not found.`);
  if (thread.messages.length !== startOrdinal) {
    throw new Error(`Local chat thread "${id}" changed before the new messages could be saved.`);
  }
  thread.messages.push(...messages);
  thread.updated_at = new Date().toISOString();
  writeThreads(threads);
}
