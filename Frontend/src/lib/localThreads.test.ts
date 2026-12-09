import { beforeEach, describe, expect, it } from "vitest";
import {
  appendLocalMessages,
  createLocalThread,
  deleteLocalThread,
  listLocalThreads,
  loadLocalMessages,
  renameLocalThread,
} from "./localThreads";
import type { UIMessage } from "ai";

const message: UIMessage = {
  id: "message-1",
  role: "user",
  parts: [{ type: "text", text: "What courses do you offer?" }],
};

describe("local chat threads", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("persists thread metadata and messages across reads", () => {
    const id = createLocalThread("Welcome");
    appendLocalMessages(id, [message], 0);

    expect(listLocalThreads()).toEqual([
      expect.objectContaining({ id, title: "Welcome" }),
    ]);
    expect(loadLocalMessages(id)).toEqual([message]);
  });

  it("renames and deletes a thread", () => {
    const id = createLocalThread();
    renameLocalThread(id, "Course questions");
    expect(listLocalThreads()[0].title).toBe("Course questions");

    deleteLocalThread(id);
    expect(listLocalThreads()).toEqual([]);
  });

  it("rejects appending messages with an outdated ordinal", () => {
    const id = createLocalThread();
    appendLocalMessages(id, [message], 0);

    expect(() => appendLocalMessages(id, [message], 0)).toThrow(/changed before/);
    expect(loadLocalMessages(id)).toEqual([message]);
  });
});
