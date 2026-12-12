import { restoreContent } from "./assignment-state.ts";

export type MessageActor = "learner" | "instructor";
function storedContent(raw: unknown, body: string) {
  const content = restoreContent(raw, body);
  return content ? JSON.stringify(content) : undefined;
}
export type ReferenceThread = {
  id: string;
  kind: "private" | "class_discussion";
  subject: string;
  creator: MessageActor;
  locked: boolean;
  posts: { id: string; sender: MessageActor; body: string; content?: string; hiddenReason?: string }[];
  read: Record<MessageActor, number>;
};
export type MessageWorkspace = { threads: ReferenceThread[]; welcomeRead: Record<MessageActor, number> };
export const initialMessages: MessageWorkspace = { threads: [], welcomeRead: { learner: 0, instructor: 0 } };

export function createThread(
  state: MessageWorkspace,
  actor: MessageActor,
  kind: ReferenceThread["kind"],
  subject: string,
  body: string,
  recipient: string,
  content?: string,
): MessageWorkspace {
  subject = subject.trim();
  body = body.trim();
  if (
    !["learner", "instructor"].includes(actor) ||
    subject.length < 3 ||
    subject.length > 160 ||
    body.length < 3 ||
    body.length > 4000
  )
    return state;
  if (
    kind === "private"
      ? recipient !== (actor === "learner" ? "instructor" : "learner")
      : kind !== "class_discussion" || actor !== "instructor"
  )
    return state;
  const id = "thread-" + (state.threads.length + 1);
  const formatted = storedContent(content, body);
  const thread: ReferenceThread = {
    id,
    kind,
    subject,
    creator: actor,
    locked: false,
    posts: [{ id: id + "-1", sender: actor, body, ...(formatted ? { content: formatted } : {}) }],
    read: { learner: actor === "learner" ? 1 : 0, instructor: actor === "instructor" ? 1 : 0 },
  };
  return { ...state, threads: [...state.threads, thread] };
}

export function postThread(
  state: MessageWorkspace,
  actor: MessageActor,
  id: string,
  body: string,
  content?: string,
): MessageWorkspace {
  const thread = state.threads.find((row) => row.id === id);
  body = body.trim();
  if (!thread || thread.locked || !["learner", "instructor"].includes(actor) || !body || body.length > 4000)
    return state;
  const formatted = storedContent(content, body);
  const posts = [
    ...thread.posts,
    { id: id + "-" + (thread.posts.length + 1), sender: actor, body, ...(formatted ? { content: formatted } : {}) },
  ];
  return {
    ...state,
    threads: state.threads.map((row) =>
      row.id === id ? { ...row, posts, read: { ...row.read, [actor]: posts.length } } : row,
    ),
  };
}

export function markThreadRead(
  state: MessageWorkspace,
  actor: MessageActor,
  id: string,
  welcomeCount: number,
): MessageWorkspace {
  if (!["learner", "instructor"].includes(actor)) return state;
  if (id === "welcome") {
    if (state.welcomeRead[actor] >= welcomeCount) return state;
    return { ...state, welcomeRead: { ...state.welcomeRead, [actor]: welcomeCount } };
  }
  const thread = state.threads.find((row) => row.id === id);
  if (!thread || thread.read[actor] >= thread.posts.length) return state;
  return {
    ...state,
    threads: state.threads.map((row) =>
      row.id === id ? { ...row, read: { ...row.read, [actor]: row.posts.length } } : row,
    ),
  };
}

export function lockDiscussion(
  state: MessageWorkspace,
  actor: MessageActor,
  id: string,
  locked: boolean,
): MessageWorkspace {
  const thread = state.threads.find((row) => row.id === id);
  if (actor !== "instructor" || thread?.kind !== "class_discussion" || thread.locked === locked) return state;
  return { ...state, threads: state.threads.map((row) => (row.id === id ? { ...row, locked } : row)) };
}

export function hideDiscussionPost(
  state: MessageWorkspace,
  actor: MessageActor,
  id: string,
  postId: string,
  reason: string,
): MessageWorkspace {
  const thread = state.threads.find((row) => row.id === id);
  const post = thread?.posts.find((row) => row.id === postId);
  reason = reason.trim();
  if (
    actor !== "instructor" ||
    thread?.kind !== "class_discussion" ||
    !post ||
    post.hiddenReason ||
    !reason ||
    reason.length > 1000
  )
    return state;
  return {
    ...state,
    threads: state.threads.map((row) =>
      row.id === id
        ? { ...row, posts: row.posts.map((item) => (item.id === postId ? { ...item, hiddenReason: reason } : item)) }
        : row,
    ),
  };
}

export function restoreMessageWorkspace(raw: unknown, welcomeCount: number): MessageWorkspace {
  if (!raw || typeof raw !== "object") return initialMessages;
  const value = raw as Partial<MessageWorkspace>;
  const count = (v: unknown, limit: number) =>
    typeof v === "number" && Number.isInteger(v) ? Math.max(0, Math.min(v, limit)) : 0;
  const threads: ReferenceThread[] = [];
  for (const row of Array.isArray(value.threads) ? value.threads : []) {
    if (
      !row ||
      row.id !== "thread-" + (threads.length + 1) ||
      !["private", "class_discussion"].includes(row.kind) ||
      !["learner", "instructor"].includes(row.creator) ||
      (row.kind === "class_discussion" && row.creator !== "instructor") ||
      typeof row.subject !== "string" ||
      row.subject.trim().length < 3 ||
      !Array.isArray(row.posts)
    )
      break;
    const posts: ReferenceThread["posts"] = [];
    for (const post of row.posts) {
      if (
        !post ||
        post.id !== row.id + "-" + (posts.length + 1) ||
        !["learner", "instructor"].includes(post.sender) ||
        typeof post.body !== "string" ||
        !post.body.trim()
      )
        break;
      const body = post.body.trim().slice(0, 4000);
      const content = storedContent(post.content, body);
      posts.push({
        id: post.id,
        sender: post.sender,
        body,
        ...(content ? { content } : {}),
        ...(row.kind === "class_discussion" && typeof post.hiddenReason === "string" && post.hiddenReason.trim()
          ? { hiddenReason: post.hiddenReason.slice(0, 1000) }
          : {}),
      });
    }
    if (!posts.length || posts[0]?.sender !== row.creator) break;
    threads.push({
      id: row.id,
      kind: row.kind,
      subject: row.subject.slice(0, 160),
      creator: row.creator,
      locked: row.kind === "class_discussion" && row.locked === true,
      posts,
      read: { learner: count(row.read?.learner, posts.length), instructor: count(row.read?.instructor, posts.length) },
    });
  }
  return {
    threads,
    welcomeRead: {
      learner: count(value.welcomeRead?.learner, welcomeCount),
      instructor: count(value.welcomeRead?.instructor, welcomeCount),
    },
  };
}
