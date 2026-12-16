import { restoreContent } from "./assignment-state.ts";

/**
 * Class conversations. Every thread belongs to one Class: a private conversation between the Class's lead
 * instructor and one learner, or a Class discussion for the whole roster. Who may take part is resolved by the
 * caller from shared records (`ConversationScope`), so a substitution or a withdrawal changes access without
 * rewriting conversations.
 */
export type MessageRole = "learner" | "instructor";
/** A learner workspace (a persona or a created learner) or an instructor (`teacher` or a created staff id). */
export type MessageParticipant = { role: MessageRole; id: string };
export type ThreadPost = {
  id: string;
  sender: MessageParticipant;
  body: string;
  content?: string;
  hiddenReason?: string;
};
export type ReferenceThread = {
  id: string;
  classId: string;
  kind: "private" | "class_discussion";
  subject: string;
  /** The learner in a private conversation. */
  learnerId?: string;
  creator: MessageParticipant;
  locked: boolean;
  posts: ThreadPost[];
  /** Posts read, by participant key (`role:id`). */
  read: Record<string, number>;
};
/** The pilot's seeded welcome conversation is starting content; it keeps role-keyed read positions. */
export type MessageWorkspace = { threads: ReferenceThread[]; welcomeRead: Record<MessageRole, number> };
/** Who belongs to one Class's conversations, from the Class's current lead instructor and roster. */
export type ConversationScope = { classId: string; instructorId: string; learnerIds: readonly string[] };

export const initialMessages: MessageWorkspace = { threads: [], welcomeRead: { learner: 0, instructor: 0 } };

const learnerIdPattern = /^(?:dashboard|adult|olderAdult|teaching|learner-[1-9]\d*)$/;
const instructorIdPattern = /^(?:teacher|staff-[1-9]\d*)$/;
const classIdPattern = /^[a-z][a-z0-9-]{0,80}$/;

export function participantKey(participant: MessageParticipant) {
  return participant.role + ":" + participant.id;
}

function validParticipant(value: unknown): value is MessageParticipant {
  const participant = value as Partial<MessageParticipant> | null;
  return (
    !!participant &&
    typeof participant.id === "string" &&
    ((participant.role === "learner" && learnerIdPattern.test(participant.id)) ||
      (participant.role === "instructor" && instructorIdPattern.test(participant.id)))
  );
}

const threadNumber = (thread: { id: string }) => Number(thread.id.slice("thread-".length)) || 0;

function storedContent(raw: unknown, body: string) {
  const content = restoreContent(raw, body);
  return content ? JSON.stringify(content) : undefined;
}

/** Whether a participant belongs to the Class's conversations. */
export function conversationMember(scope: ConversationScope, actor: MessageParticipant) {
  return actor.role === "instructor" ? actor.id === scope.instructorId : scope.learnerIds.includes(actor.id);
}

/** The instructor sees every conversation of their Class; a learner sees their own and the Class discussions. */
export function canAccessThread(thread: ReferenceThread, scope: ConversationScope, actor: MessageParticipant) {
  return (
    thread.classId === scope.classId &&
    conversationMember(scope, actor) &&
    (actor.role === "instructor" || thread.kind === "class_discussion" || thread.learnerId === actor.id)
  );
}

/** Visible posts from others that the participant has not read. */
export function unreadPosts(thread: ReferenceThread, actor: MessageParticipant) {
  const key = participantKey(actor);
  return thread.posts
    .slice(thread.read[key] ?? 0)
    .filter((post) => participantKey(post.sender) !== key && !post.hiddenReason).length;
}

/**
 * Starts a conversation. A learner writes privately to the Class's instructor; the instructor writes privately
 * to one rostered learner (`learnerId`) or opens a Class discussion. Invalid commands change nothing.
 */
export function createThread(
  state: MessageWorkspace,
  scope: ConversationScope,
  actor: MessageParticipant,
  kind: ReferenceThread["kind"],
  subject: string,
  body: string,
  learnerId?: string,
  content?: string,
): MessageWorkspace {
  subject = subject.trim();
  body = body.trim();
  if (!conversationMember(scope, actor) || subject.length < 3 || subject.length > 160) return state;
  if (body.length < 3 || body.length > 4000) return state;
  const learner =
    kind === "private" ? (actor.role === "learner" ? actor.id : learnerId) : actor.role === "instructor" ? "" : null;
  if (learner === null || learner === undefined) return state;
  if (kind === "private" && !scope.learnerIds.includes(learner)) return state;
  const id = "thread-" + (Math.max(0, ...state.threads.map(threadNumber)) + 1);
  const formatted = storedContent(content, body);
  const thread: ReferenceThread = {
    id,
    classId: scope.classId,
    kind,
    subject,
    ...(kind === "private" ? { learnerId: learner } : {}),
    creator: actor,
    locked: false,
    posts: [{ id: id + "-1", sender: actor, body, ...(formatted ? { content: formatted } : {}) }],
    read: { [participantKey(actor)]: 1 },
  };
  return { ...state, threads: [...state.threads, thread] };
}

export function postThread(
  state: MessageWorkspace,
  scope: ConversationScope,
  actor: MessageParticipant,
  id: string,
  body: string,
  content?: string,
): MessageWorkspace {
  const thread = state.threads.find((row) => row.id === id);
  body = body.trim();
  if (!thread || thread.locked || !canAccessThread(thread, scope, actor) || !body || body.length > 4000) return state;
  const formatted = storedContent(content, body);
  const posts = [
    ...thread.posts,
    { id: id + "-" + (thread.posts.length + 1), sender: actor, body, ...(formatted ? { content: formatted } : {}) },
  ];
  return {
    ...state,
    threads: state.threads.map((row) =>
      row.id === id ? { ...row, posts, read: { ...row.read, [participantKey(actor)]: posts.length } } : row,
    ),
  };
}

export function markThreadRead(
  state: MessageWorkspace,
  scope: ConversationScope,
  actor: MessageParticipant,
  id: string,
): MessageWorkspace {
  const thread = state.threads.find((row) => row.id === id);
  const key = participantKey(actor);
  if (!thread || !canAccessThread(thread, scope, actor) || (thread.read[key] ?? 0) >= thread.posts.length) return state;
  return {
    ...state,
    threads: state.threads.map((row) =>
      row.id === id ? { ...row, read: { ...row.read, [key]: row.posts.length } } : row,
    ),
  };
}

/** Marks the pilot's seeded welcome conversation read for its learner or instructor. */
export function markWelcomeRead(state: MessageWorkspace, role: MessageRole, welcomeCount: number): MessageWorkspace {
  if (state.welcomeRead[role] >= welcomeCount) return state;
  return { ...state, welcomeRead: { ...state.welcomeRead, [role]: welcomeCount } };
}

export function lockDiscussion(
  state: MessageWorkspace,
  scope: ConversationScope,
  actor: MessageParticipant,
  id: string,
  locked: boolean,
): MessageWorkspace {
  const thread = state.threads.find((row) => row.id === id);
  if (
    actor.role !== "instructor" ||
    !thread ||
    thread.kind !== "class_discussion" ||
    !canAccessThread(thread, scope, actor) ||
    thread.locked === locked
  )
    return state;
  return { ...state, threads: state.threads.map((row) => (row.id === id ? { ...row, locked } : row)) };
}

export function hideDiscussionPost(
  state: MessageWorkspace,
  scope: ConversationScope,
  actor: MessageParticipant,
  id: string,
  postId: string,
  reason: string,
): MessageWorkspace {
  const thread = state.threads.find((row) => row.id === id);
  const post = thread?.posts.find((row) => row.id === postId);
  reason = reason.trim();
  if (
    actor.role !== "instructor" ||
    !thread ||
    thread.kind !== "class_discussion" ||
    !canAccessThread(thread, scope, actor) ||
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

/**
 * Restores conversations in id order. Malformed threads end the sequence; membership against current Classes
 * is checked by the caller, which drops threads of Classes that no longer exist.
 */
export function restoreMessageWorkspace(raw: unknown, welcomeCount: number): MessageWorkspace {
  if (!raw || typeof raw !== "object") return initialMessages;
  const value = raw as Partial<MessageWorkspace>;
  const count = (v: unknown, limit: number) =>
    typeof v === "number" && Number.isInteger(v) ? Math.max(0, Math.min(v, limit)) : 0;
  const threads: ReferenceThread[] = [];
  for (const row of Array.isArray(value.threads) ? value.threads : []) {
    // Ids increase; gaps are conversations of Classes that no longer exist.
    if (
      !row ||
      typeof row.id !== "string" ||
      !/^thread-[1-9]\d*$/.test(row.id) ||
      threadNumber(row) <= Math.max(0, ...threads.map(threadNumber)) ||
      typeof row.classId !== "string" ||
      !classIdPattern.test(row.classId) ||
      !["private", "class_discussion"].includes(row.kind) ||
      !validParticipant(row.creator) ||
      (row.kind === "class_discussion" && row.creator.role !== "instructor") ||
      (row.kind === "private" && (typeof row.learnerId !== "string" || !learnerIdPattern.test(row.learnerId))) ||
      (row.kind === "private" && row.creator.role === "learner" && row.creator.id !== row.learnerId) ||
      typeof row.subject !== "string" ||
      row.subject.trim().length < 3 ||
      !Array.isArray(row.posts)
    )
      break;
    const posts: ThreadPost[] = [];
    for (const post of row.posts) {
      if (
        !post ||
        post.id !== row.id + "-" + (posts.length + 1) ||
        !validParticipant(post.sender) ||
        (row.kind === "private" && post.sender.role === "learner" && post.sender.id !== row.learnerId) ||
        typeof post.body !== "string" ||
        !post.body.trim()
      )
        break;
      const body = post.body.trim().slice(0, 4000);
      const content = storedContent(post.content, body);
      posts.push({
        id: post.id,
        sender: { role: post.sender.role, id: post.sender.id },
        body,
        ...(content ? { content } : {}),
        ...(row.kind === "class_discussion" && typeof post.hiddenReason === "string" && post.hiddenReason.trim()
          ? { hiddenReason: post.hiddenReason.slice(0, 1000) }
          : {}),
      });
    }
    if (!posts.length || participantKey(posts[0]!.sender) !== participantKey(row.creator)) break;
    const read: Record<string, number> = {};
    for (const [key, position] of Object.entries((row.read ?? {}) as Record<string, unknown>)) {
      const [role, id] = key.split(":");
      if (validParticipant({ role, id })) read[key] = count(position, posts.length);
    }
    threads.push({
      id: row.id,
      classId: row.classId,
      kind: row.kind,
      subject: row.subject.slice(0, 160),
      ...(row.kind === "private" ? { learnerId: row.learnerId } : {}),
      creator: { role: row.creator.role, id: row.creator.id },
      locked: row.kind === "class_discussion" && row.locked === true,
      posts,
      read,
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
