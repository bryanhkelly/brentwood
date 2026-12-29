import { useEffect, useId, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline, Stack, Surface } from "../ui/layout";
import { Link } from "../ui/link";
import { DropdownMenu, type MenuItem } from "../ui/menu";
import { ProductIcon, type ProductIconName } from "../ui/product-icon";
import { Textarea } from "../ui/textarea";
import { Typography } from "../ui/typography";
import { ActionFooter } from "./action-footer";
import { ConversationThread, MessageComposer, type ConversationMessage } from "./communication-fields";
import { ContentTabs } from "./content-tabs";
import { Drawer } from "./drawer";
import { EmptyState } from "./empty-state";
import { MasterDetailWorkspace } from "./master-detail-workspace";
import { Notice } from "./notice";
import { PageFrame, PageTitle, type PageFrameOptions } from "./page-frame";
import { BackNavigation } from "./page-navigation";
import { PageSection } from "./page-section";
import { QueryState } from "./query-state";
import { RecordList, RecordRow } from "./record-list";
import { RecordFacts, type RecordFact } from "./record-layout";
import { queryProps, type ValueState } from "./window-state";
import { Avatar, StatusBadge, type StatusTone } from "./workspace-panel";

/** A class keeps one tone everywhere it appears. The label always carries the meaning. */
export type MessageClassTone = "blue" | "teal" | "green" | "amber" | "rose" | "orange";
export type MessageClassTag = { label: string; tone: MessageClassTone; onOpen?: () => void };
type Status = { label: string; tone: StatusTone };
type EmptyCopy = { title: string; description?: string };

export type MessageMailbox = {
  id: string;
  label: string;
  icon: ProductIconName;
  count?: number;
  /** Someone is waiting. Used for the safeguarding team's mailbox. */
  urgent?: boolean;
  /** Set apart above the ordinary mailboxes. */
  featured?: boolean;
};
export type MessageClassLink = { id: string; label: string; tone: MessageClassTone; unread?: number };

/** A child whose conversations with staff the reader may see as a guardian. */
export type MessageChildLink = { id: string; label: string };

export type MessageRow = {
  id: string;
  /** Who it is with, or who wrote the latest message. */
  name: string;
  photoSrc?: string;
  onOpenPerson?: () => void;
  subject?: string;
  preview?: string;
  time?: string;
  /** Group heading, such as Today. Rows with the same label must be adjacent. */
  dateLabel?: string;
  unread?: boolean;
  followUp?: boolean;
  classTag?: MessageClassTag;
  kindLabel?: string;
  status?: Status;
  /** Decorative icon in place of a person, for rows that name nobody. */
  icon?: ProductIconName;
};

export type MessageConversation = {
  kind: "conversation";
  id: string;
  title: string;
  context?: string;
  classTag?: MessageClassTag;
  kindLabel?: string;
  status?: Status;
  /** Standing information above the messages, such as emergency advice. */
  notice?: { tone: "info" | "attention" | "danger"; text: ReactNode };
  messages: readonly ConversationMessage[];
  onRetryMessage?: (id: string) => void;
  followUp?: { active: boolean; onToggle: () => void; pending?: boolean };
  menu?: { items: readonly MenuItem[]; onSelect: (id: string) => void };
  /** The one action that comes before replying. */
  primaryAction?: { label: string; onSelect: () => void; pending?: boolean };
  /** Application-owned controls after the messages, such as moderation. */
  controls?: ReactNode;
  /** `audience` says who can read the reply and `sendLabel` names them. */
  composer?: Pick<ComponentProps<typeof MessageComposer>, "value" | "onChange" | "onSend" | "state"> & {
    audience: string;
    sendLabel: string;
    label: string;
    context?: ReactNode;
  };
  /** Why nobody can write here. Shown in place of the composer. */
  readOnlyReason?: string;
};

export type MessagePane =
  | { kind: "none"; title?: string; description?: string }
  | { kind: "loading" }
  | { kind: "restricted" | "error"; message: string }
  /** Something sensitive that shows no name or detail until the reader opens it. */
  | { kind: "sealed"; title: string; description: string; actionLabel: string; onOpen: () => void; notice?: string }
  | MessageConversation;

export type MessagePost = {
  id: string;
  author: string;
  photoSrc?: string;
  onOpenAuthor?: () => void;
  time: string;
  title: string;
  body: string;
  unread?: boolean;
  status?: Status;
  /** Opens the thread. Omit for posts nobody can reply to. */
  open?: { label: string; onSelect: () => void };
  actions?: ReactNode;
};

/** A class read as a channel: posts in place, with one thread beside them. */
export type MessageChannel = {
  title: string;
  onOpenClass?: () => void;
  tabs: readonly { id: string; label: string }[];
  activeTab: string;
  onTabChange: (id: string) => void;
  posts: ValueState<readonly MessagePost[]>;
  onRetry?: () => void;
  empty: EmptyCopy;
  actions?: ReactNode;
};

/** Details about a person or class, opened beside the messages like a calendar event. */
export type MessageDetails = {
  title: string;
  subtitle?: string;
  person?: { photoSrc?: string };
  state?: { kind: "loading" } | { kind: "error"; message: string };
  facts?: readonly RecordFact[];
  /** People or classes that open in the same panel. */
  related?: {
    title: string;
    empty?: string;
    items: readonly { id: string; label: string; detail?: string; tone?: MessageClassTone; onOpen: () => void }[];
  };
  recent?: {
    title: string;
    empty?: string;
    items: readonly { id: string; label: string; detail?: string; onOpen: () => void }[];
  };
  actions?: ReactNode;
  back?: { label: string; onBack: () => void };
  onClose: () => void;
};

export type MessageRecipient = {
  id: string;
  name: string;
  detail?: string;
  /** Present for a class, which everyone in it reads. */
  classTone?: MessageClassTone;
};
export type MessageCompose = {
  onClose: () => void;
  recipient?: {
    name: string;
    onClear?: () => void;
    /** Who will be able to read it, said before anything is sent. */
    audience: { title: string; description: string; wide?: boolean };
  };
  query: string;
  onQueryChange: (query: string) => void;
  options: ValueState<readonly MessageRecipient[]>;
  onPick: (id: string) => void;
  recipientError?: string;
  /** Extra choice the recipient needs, such as which child a message is about. */
  recipientFields?: ReactNode;
  subject: string;
  onSubjectChange: (subject: string) => void;
  subjectError?: string;
  body: string;
  onBodyChange: (body: string) => void;
  bodyError?: string;
  sendLabel: string;
  onSend: () => void;
  pending?: boolean;
  error?: string;
  notice?: ReactNode;
};

export type MessagesPageProps = PageFrameOptions & {
  mailboxes: readonly MessageMailbox[];
  classes: readonly MessageClassLink[];
  /** A guardian's children, each opening what staff and that child write to each other. Omit for everyone else. */
  family?: readonly MessageChildLink[];
  view: string;
  onViewChange: (id: string) => void;
  onCompose?: () => void;
  /** Always in the same place for a learner. Omit for everyone else. */
  help?: { label: string; onSelect: () => void };
  /** Other places a reader looks for from here, such as People. */
  links?: readonly { id: string; label: string; icon: ProductIconName; onSelect: () => void }[];
  /** The list for the current mailbox. Not shown while a class is open. */
  list: {
    title: string;
    description?: string;
    footnote?: string;
    rows: ValueState<readonly MessageRow[]>;
    onRetry?: () => void;
    empty: EmptyCopy;
    /** Omit where the list cannot be searched. */
    search?: { value: string; onQueryChange: (query: string) => void };
  };
  channel?: MessageChannel;
  selected: string;
  onSelect: (id: string) => void;
  /** Closes the conversation or thread. On a phone this returns to the list. */
  onBack: () => void;
  mobileMode: "list" | "detail";
  pane: MessagePane;
  onRetryPane?: () => void;
  details?: MessageDetails;
  compose?: MessageCompose;
  /** Application-owned notices or review work above the workspace. */
  notices?: ReactNode;
};

const toneSurface: Record<MessageClassTone, string> = {
  blue: "bg-calendar-learning-background text-calendar-learning-foreground",
  teal: "bg-calendar-study-background text-calendar-study-foreground",
  green: "bg-calendar-community-background text-calendar-community-foreground",
  amber: "bg-calendar-assessment-background text-calendar-assessment-foreground",
  rose: "bg-calendar-observance-background text-calendar-observance-foreground",
  orange: "bg-calendar-service-background text-calendar-service-foreground",
};
const toneMark: Record<MessageClassTone, string> = {
  blue: "bg-calendar-learning-accent",
  teal: "bg-calendar-study-accent",
  green: "bg-calendar-community-accent",
  amber: "bg-calendar-assessment-accent",
  rose: "bg-calendar-observance-accent",
  orange: "bg-calendar-service-accent",
};

function ClassTag({ tag }: { tag: MessageClassTag }) {
  const classes = cn("relative z-10 inline-flex min-w-0 max-w-full items-center px-2 py-1", toneSurface[tag.tone]);
  const label = (
    <Typography variant="caption" tone="inherit" weight="strong" className="truncate">
      {tag.label}
    </Typography>
  );
  return tag.onOpen ? (
    <button
      type="button"
      className={cn(classes, "v7-focus-boundary hover:underline")}
      aria-label={`About ${tag.label}`}
      onClick={tag.onOpen}
    >
      {label}
    </button>
  ) : (
    <span className={classes}>{label}</span>
  );
}

function NameButton({ name, onOpen, children }: { name: string; onOpen?: () => void; children?: ReactNode }) {
  if (!onOpen) return <>{children ?? name}</>;
  return (
    <Link asChild variant="entity">
      <button type="button" className={children ? undefined : "inline-flex min-h-6 items-center"} onClick={onOpen}>
        {children ?? name}
        {children && <span className="sr-only">About {name}</span>}
      </button>
    </Link>
  );
}

function NavigationItem({
  current,
  label,
  mark,
  count,
  urgent,
  featured,
  onSelect,
}: {
  current: boolean;
  label: string;
  mark: ReactNode;
  count?: number;
  urgent?: boolean;
  featured?: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      aria-current={current ? "page" : undefined}
      onClick={onSelect}
      className={cn(
        "flex min-h-11 w-full min-w-0 items-center gap-[var(--space-compact)] px-3 text-start v7-focus-boundary",
        current ? "bg-accent text-primary-hover" : "text-foreground hover:bg-muted",
        featured && "border border-border",
      )}
    >
      {mark}
      <Typography
        tone="inherit"
        weight={current || featured ? "strong" : "normal"}
        className="min-w-0 flex-1 truncate whitespace-nowrap"
      >
        {label}
      </Typography>
      {count !== undefined && (count > 0 || featured) && (
        <span className={cn(urgent && "bg-destructive px-2 text-destructive-foreground")}>
          <Typography variant="caption" tone="inherit" weight="strong">
            {count}
            {featured && <span className="sr-only"> waiting</span>}
          </Typography>
        </span>
      )}
    </button>
  );
}

const navigationRow =
  "flex w-max min-w-full gap-1 @min-[60rem]/workspace-split:w-full @min-[60rem]/workspace-split:flex-col";

function NavigationGroup({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <>
      <Typography
        id={id}
        as="h2"
        variant="caption"
        tone="muted"
        weight="strong"
        className="shrink-0 self-center whitespace-nowrap px-[var(--space-compact)] @min-[60rem]/workspace-split:self-auto @min-[60rem]/workspace-split:pt-[var(--space-compact)]"
      >
        {title}
      </Typography>
      <ul aria-labelledby={id} className={cn(navigationRow, "min-w-0")}>
        {children}
      </ul>
    </>
  );
}

function Navigation({
  mailboxes,
  classes,
  family,
  view,
  onViewChange,
  onCompose,
  help,
  links,
}: Pick<
  MessagesPageProps,
  "mailboxes" | "classes" | "family" | "view" | "onViewChange" | "onCompose" | "help" | "links"
>) {
  const strip = useRef<HTMLElement>(null);
  // On a narrow screen this is one sideways row; keep the open mailbox, class or child in it.
  const places = mailboxes.length + classes.length + (family?.length ?? 0);
  useLayoutEffect(() => {
    const nav = strip.current;
    const item = nav?.querySelector<HTMLElement>("[aria-current=page]");
    if (!nav || !item || nav.scrollWidth <= nav.clientWidth) return;
    const outer = nav.getBoundingClientRect();
    const inner = item.getBoundingClientRect();
    if (inner.left < outer.left || inner.right > outer.right)
      nav.scrollLeft += inner.left - outer.left - (outer.width - inner.width) / 2;
  }, [view, places]);
  return (
    <div className="flex min-h-full flex-col gap-[var(--space-standard)] bg-muted/40 p-3">
      <div className="flex items-center justify-between gap-3 @min-[60rem]/workspace-split:flex-col @min-[60rem]/workspace-split:items-stretch">
        {/* The page's own heading stays put above; this one leaves with the pane on a phone. */}
        <Typography as="div" variant="page" aria-hidden="true">
          Messages
        </Typography>
        {onCompose && (
          <Button onClick={onCompose}>
            <ProductIcon name="edit" />
            New message
          </Button>
        )}
      </div>
      <nav
        ref={strip}
        aria-label="Messages"
        className="min-w-0 overflow-x-auto @min-[60rem]/workspace-split:overflow-visible"
      >
        <div className={navigationRow}>
          <ul className={cn(navigationRow, "min-w-0")}>
            {mailboxes.map((item) => (
              <li key={item.id}>
                <NavigationItem
                  {...item}
                  current={view === item.id}
                  mark={<ProductIcon name={item.icon} />}
                  onSelect={() => onViewChange(item.id)}
                />
              </li>
            ))}
          </ul>
          {!!classes.length && (
            <NavigationGroup title="Classes">
              {classes.map((item) => (
                <li key={item.id}>
                  <NavigationItem
                    label={item.label}
                    count={item.unread}
                    current={view === item.id}
                    mark={<span aria-hidden="true" className={cn("size-3 shrink-0", toneMark[item.tone])} />}
                    onSelect={() => onViewChange(item.id)}
                  />
                </li>
              ))}
            </NavigationGroup>
          )}
          {!!family?.length && (
            <NavigationGroup title="Your children">
              {family.map((item) => (
                <li key={item.id}>
                  <NavigationItem
                    label={item.label}
                    current={view === item.id}
                    mark={<ProductIcon name="user" />}
                    onSelect={() => onViewChange(item.id)}
                  />
                </li>
              ))}
            </NavigationGroup>
          )}
          {!!links?.length && (
            <ul className={cn(navigationRow, "min-w-0 border-border @min-[60rem]/workspace-split:border-t")}>
              {links.map((item) => (
                <li key={item.id}>
                  <NavigationItem
                    current={false}
                    label={item.label}
                    mark={<ProductIcon name={item.icon} />}
                    onSelect={item.onSelect}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </nav>
      {help && (
        <div className="mt-auto hidden @min-[60rem]/workspace-split:block">
          <HelpButton help={help} />
        </div>
      )}
    </div>
  );
}

function HelpButton({ help }: { help: NonNullable<MessagesPageProps["help"]> }) {
  return (
    <Button variant="outline" onClick={help.onSelect}>
      <ProductIcon name="security" />
      {help.label}
    </Button>
  );
}

const unreadMark = (
  <span className="inline-flex shrink-0 items-center">
    <span aria-hidden="true" className="size-2 rounded-full bg-primary" />
    <span className="sr-only">Unread</span>
  </span>
);

function Row({ row, selected, onSelect }: { row: MessageRow; selected: boolean; onSelect: () => void }) {
  const weight = row.unread ? "strong" : "normal";
  const portrait = <Avatar name={row.name} photoSrc={row.photoSrc} fallbackIcon={row.icon} />;
  return (
    <div
      className={cn(
        "relative flex min-w-0 items-start gap-[var(--space-standard)] border-b border-border border-s-[3px] px-[var(--space-standard)] py-3",
        selected ? "border-s-primary bg-accent/60" : "border-s-transparent hover:bg-muted/40",
      )}
    >
      <span className="relative z-10 inline-flex shrink-0">
        <NameButton name={row.name} onOpen={row.onOpenPerson}>
          {portrait}
        </NameButton>
      </span>
      <div className="min-w-0 flex-1">
        <button
          type="button"
          aria-pressed={selected}
          onClick={onSelect}
          className="block w-full min-w-0 text-start focus-visible:outline-none after:absolute after:inset-0 after:-outline-offset-2 focus-visible:after:outline-2 focus-visible:after:outline-ring"
        >
          <span className="flex items-baseline justify-between gap-[var(--space-compact)]">
            <Typography weight={weight} className="min-w-0 truncate">
              {row.name}
            </Typography>
            {row.time && (
              <Typography variant="caption" tone="muted" className="shrink-0">
                {row.time}
              </Typography>
            )}
          </span>
          {row.subject && (
            <span className="flex items-center justify-between gap-[var(--space-compact)]">
              <Typography weight={weight} className="min-w-0 truncate">
                {row.subject}
              </Typography>
              {row.unread && unreadMark}
            </span>
          )}
          {row.preview && (
            <Typography variant="caption" tone="muted" className="block truncate">
              {row.preview}
            </Typography>
          )}
        </button>
        {(row.classTag || row.kindLabel || row.followUp || row.status) && (
          <div className="mt-1 flex min-w-0 flex-wrap items-center gap-[var(--space-compact)]">
            {row.classTag && <ClassTag tag={row.classTag} />}
            {row.kindLabel && (
              <Typography variant="caption" tone="muted">
                {row.kindLabel}
              </Typography>
            )}
            {row.followUp && (
              <span className="inline-flex text-status-warning-accent">
                <ProductIcon name="milestone" size="compact" />
                <span className="sr-only">Follow up</span>
              </span>
            )}
            {row.status && <StatusBadge tone={row.status.tone}>{row.status.label}</StatusBadge>}
          </div>
        )}
      </div>
    </div>
  );
}

/** The narrow copy of the sidebar's help action, at the foot of whichever pane is showing. */
function HelpBar({ help, besideList }: { help: MessagesPageProps["help"]; besideList?: boolean }) {
  if (!help) return null;
  return (
    <div
      className={cn(
        "sticky bottom-0 z-20 mt-auto shrink-0 border-t border-border bg-card p-3 @min-[60rem]/workspace-split:hidden",
        besideList && "@min-[44rem]/workspace-split:hidden",
      )}
    >
      <HelpButton help={help} />
    </div>
  );
}

function MailboxList({
  list,
  selected,
  onSelect,
  help,
}: Pick<MessagesPageProps, "list" | "selected" | "onSelect" | "help">) {
  const { rows } = list;
  return (
    <div className="flex min-h-full min-w-0 flex-col">
      <div className="sticky top-0 z-20 border-b border-border bg-card p-[var(--space-standard)]">
        <PageSection title={list.title} description={list.description} gap="compact">
          {list.search && (
            <Field label="Search by name, class or subject" visuallyHiddenLabel>
              <Input
                type="search"
                placeholder="Search by name, class or subject"
                value={list.search.value}
                onChange={(event) => list.search?.onQueryChange(event.target.value)}
              />
            </Field>
          )}
        </PageSection>
      </div>
      <div className={rows.kind === "ready" ? "contents" : "p-[var(--space-standard)]"}>
        <QueryState {...queryProps(rows, "Loading messages.", false, list.onRetry)}>
          {rows.kind === "ready" &&
            (rows.value.length ? (
              <ul aria-label={list.title}>
                {rows.value.map((row, index) => (
                  <li key={row.id} data-conversation-id={row.id}>
                    {row.dateLabel && row.dateLabel !== rows.value[index - 1]?.dateLabel && (
                      <div className="border-b border-border px-[var(--space-standard)] pb-1 pt-3">
                        <Typography as="h3" variant="caption" tone="muted" weight="strong">
                          {row.dateLabel}
                        </Typography>
                      </div>
                    )}
                    <Row row={row} selected={row.id === selected} onSelect={() => onSelect(row.id)} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-[var(--space-relaxed)]">
                <EmptyState presentation="page" {...list.empty} />
              </div>
            ))}
        </QueryState>
      </div>
      {list.footnote && (
        <div className="p-[var(--space-standard)]">
          <Typography as="p" variant="caption" tone="muted">
            {list.footnote}
          </Typography>
        </div>
      )}
      <HelpBar help={help} />
    </div>
  );
}

function ChannelFeed({
  channel,
  selected,
  help,
}: {
  channel: MessageChannel;
  selected: string;
  help: MessagesPageProps["help"];
}) {
  const feed = (
    <div className={channel.posts.kind === "ready" ? "contents" : "p-[var(--space-standard)]"}>
      <QueryState {...queryProps(channel.posts, "Loading posts.", false, channel.onRetry)}>
        {channel.posts.kind === "ready" &&
          (channel.posts.value.length ? (
            <ul aria-label="Posts">
              {channel.posts.value.map((post) => (
                <li key={post.id} data-conversation-id={post.id}>
                  <article
                    className={cn(
                      "flex min-w-0 items-start gap-[var(--space-standard)] border-b border-border p-[var(--space-standard)]",
                      post.id === selected && "bg-accent/60",
                    )}
                  >
                    <NameButton name={post.author} onOpen={post.onOpenAuthor}>
                      <Avatar name={post.author} photoSrc={post.photoSrc} />
                    </NameButton>
                    <Stack gap="compact" align="start" className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                      <Inline>
                        <Typography weight="strong">
                          <NameButton name={post.author} onOpen={post.onOpenAuthor} />
                        </Typography>
                        <Typography variant="caption" tone="muted">
                          {post.time}
                        </Typography>
                        {post.unread && unreadMark}
                        {post.status && <StatusBadge tone={post.status.tone}>{post.status.label}</StatusBadge>}
                      </Inline>
                      <Typography as="h3" weight="strong">
                        {post.title}
                      </Typography>
                      <Typography as="p" className="max-w-[70ch] whitespace-pre-wrap">
                        {post.body}
                      </Typography>
                      {(post.open || post.actions) && (
                        <Inline>
                          {post.open && (
                            <Button
                              variant="ghost"
                              size="sm"
                              aria-pressed={post.id === selected}
                              aria-label={`${post.open.label}: ${post.title}`}
                              onClick={post.open.onSelect}
                            >
                              <span className="text-primary">{post.open.label}</span>
                            </Button>
                          )}
                          {post.actions}
                        </Inline>
                      )}
                    </Stack>
                  </article>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-[var(--space-relaxed)]">
              <EmptyState presentation="page" {...channel.empty} />
            </div>
          ))}
      </QueryState>
    </div>
  );
  return (
    <div className="flex min-h-full min-w-0 flex-col">
      <Inline justify="between" className="mx-[var(--space-standard)] mt-[var(--space-standard)]">
        <Typography as="h2" variant="section">
          <NameButton name={channel.title} onOpen={channel.onOpenClass} />
        </Typography>
        {channel.actions}
      </Inline>
      <ContentTabs
        label={`${channel.title} posts`}
        selected={channel.activeTab}
        onChange={channel.onTabChange}
        tabs={channel.tabs.map((tab) => ({ ...tab, content: tab.id === channel.activeTab ? feed : null }))}
      />
      <HelpBar help={help} />
    </div>
  );
}

function ConversationPane({
  pane,
  heading,
  back,
  thread,
}: {
  pane: MessageConversation;
  heading: React.RefObject<HTMLHeadingElement | null>;
  back: ReactNode;
  /** Beside a class feed, where the post is already on screen. */
  thread: boolean;
}) {
  const history = useRef<HTMLElement>(null);
  const [hasNewMessages, setHasNewMessages] = useState(false);
  const following = useRef(true);
  const previous = useRef<{ id: string; last?: string; ids: Set<string> } | null>(null);
  const anchors = useRef<readonly { id: string; offset: number }[]>([]);
  function rememberVisibleMessages(element: HTMLElement) {
    const viewport = element.getBoundingClientRect();
    anchors.current = Array.from(element.querySelectorAll<HTMLElement>("[data-conversation-message-id]")).flatMap(
      (message) => {
        const bounds = message.getBoundingClientRect();
        const id = message.dataset.conversationMessageId;
        return id !== undefined && bounds.bottom > viewport.top && bounds.top < viewport.bottom
          ? [{ id, offset: bounds.top - viewport.top }]
          : [];
      },
    );
  }
  function jumpToLatest() {
    const element = history.current;
    if (!element) return;
    element.scrollTop = element.scrollHeight;
    following.current = true;
    setHasNewMessages(false);
    // The button goes away, so keep the keyboard in the conversation.
    element.focus({ preventScroll: true });
  }
  // Polling must not displace the reader. Compare message identities, not the
  // count: a fixed-size history window may drop an old message on every append.
  useLayoutEffect(() => {
    const element = history.current;
    if (!element) return;
    const before = previous.current;
    const lastMessage = pane.messages.at(-1);
    const last = lastMessage?.id;
    const added = last !== undefined && before?.last !== last && !before?.ids.has(last);
    if (!before || before.id !== pane.id || following.current || (added && lastMessage?.own)) {
      element.scrollTop = element.scrollHeight;
      following.current = true;
      setHasNewMessages(false);
    } else {
      const visible = new Map(
        Array.from(element.querySelectorAll<HTMLElement>("[data-conversation-message-id]")).map((message) => [
          message.dataset.conversationMessageId,
          message,
        ]),
      );
      // Use the first surviving message previously visible, rather than the
      // height delta (which is wrong if both ends of the window changed).
      for (const anchor of anchors.current) {
        const message = visible.get(anchor.id);
        if (!message) continue;
        element.scrollTop += message.getBoundingClientRect().top - element.getBoundingClientRect().top - anchor.offset;
        break;
      }
      if (added) setHasNewMessages(true);
    }
    previous.current = { id: pane.id, last, ids: new Set(pane.messages.map((message) => message.id)) };
    rememberVisibleMessages(element);
  }, [pane.id, pane.messages]);
  return (
    <>
      {/* The actions move to their own line before the title is squeezed. */}
      <header className="flex shrink-0 flex-wrap items-start gap-[var(--space-compact)] border-b border-border p-[var(--space-standard)]">
        <div className="flex min-w-0 flex-[1_1_12rem] items-start gap-[var(--space-compact)]">
          {back}
          <Stack gap="compact" className="min-w-0 flex-1">
            <h2
              ref={heading}
              tabIndex={-1}
              data-type="section"
              className="v7-type v7-focus-boundary [overflow-wrap:anywhere]"
            >
              {pane.title}
            </h2>
            {(pane.context || pane.classTag || pane.kindLabel || pane.status) && (
              <Inline>
                {pane.classTag && !thread && <ClassTag tag={pane.classTag} />}
                {(pane.context || pane.kindLabel) && (
                  <Typography variant="caption" tone="muted">
                    {[pane.kindLabel, pane.context].filter(Boolean).join(" � ")}
                  </Typography>
                )}
                {pane.status && <StatusBadge tone={pane.status.tone}>{pane.status.label}</StatusBadge>}
              </Inline>
            )}
          </Stack>
        </div>
        <Inline>
          {pane.primaryAction && (
            <Button onClick={pane.primaryAction.onSelect} loading={pane.primaryAction.pending}>
              {pane.primaryAction.label}
            </Button>
          )}
          {pane.followUp && (
            <Button
              variant={pane.followUp.active ? "outline-selected" : "ghost"}
              size="icon"
              aria-label="Follow up"
              title="Follow up"
              aria-pressed={pane.followUp.active}
              disabled={pane.followUp.pending}
              onClick={pane.followUp.onToggle}
            >
              <ProductIcon name="milestone" />
            </Button>
          )}
          {!!pane.menu?.items.length && (
            <DropdownMenu
              iconOnly
              appearance="ghost"
              label="More actions"
              items={pane.menu.items}
              onSelect={pane.menu.onSelect}
            />
          )}
        </Inline>
      </header>
      {pane.notice && (
        <div className="shrink-0">
          <Notice tone={pane.notice.tone} announcement="off">
            {pane.notice.text}
          </Notice>
        </div>
      )}
      <section
        ref={history}
        aria-label="Conversation content"
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- independently scrollable history
        tabIndex={0}
        className="min-h-32 flex-1 overflow-y-auto overscroll-contain p-[var(--space-standard)] v7-focus-boundary [overflow-anchor:none]"
        onScroll={(event) => {
          const element = event.currentTarget;
          following.current = element.scrollHeight - element.clientHeight - element.scrollTop <= 48;
          if (following.current) setHasNewMessages(false);
          rememberVisibleMessages(element);
        }}
      >
        <Stack>
          <ConversationThread presentation="flat" messages={pane.messages} onRetry={pane.onRetryMessage} />
          {pane.controls}
        </Stack>
      </section>
      <div aria-live="polite" className="shrink-0">
        {hasNewMessages && (
          <Inline justify="center">
            <Button size="sm" variant="outline" onClick={jumpToLatest}>
              New messages: jump to latest
            </Button>
          </Inline>
        )}
      </div>
      <div className="shrink-0 border-t border-border bg-card p-[var(--space-standard)]">
        {pane.composer ? (
          <MessageComposer
            compact
            submitPresentation="label"
            label={pane.composer.label}
            value={pane.composer.value}
            onChange={pane.composer.onChange}
            onSend={pane.composer.onSend}
            state={pane.composer.state}
            sendLabel={pane.composer.sendLabel}
            context={
              <Stack gap="compact">
                {pane.composer.context}
                <Surface tone="subtle" padding="compact">
                  <Inline wrap={false}>
                    <ProductIcon name="people" size="compact" />
                    <Typography variant="caption">{pane.composer.audience}</Typography>
                  </Inline>
                </Surface>
              </Stack>
            }
          />
        ) : (
          <Surface tone="subtle" padding="standard">
            <Inline wrap={false}>
              <ProductIcon name="security" />
              <Typography>{pane.readOnlyReason ?? "You can read this conversation, but not reply."}</Typography>
            </Inline>
          </Surface>
        )}
      </div>
    </>
  );
}

function DetailsDrawer({ details }: { details: MessageDetails }) {
  const list = (
    section: NonNullable<MessageDetails["related"] | MessageDetails["recent"]>,
    tone?: (id: string) => MessageClassTone | undefined,
  ) => (
    <PageSection title={section.title} headingLevel="h3" gap="compact">
      <RecordList
        label={section.title}
        presentation="plain"
        empty={<Typography tone="muted">{section.empty ?? "None"}</Typography>}
      >
        {section.items.map((item) => {
          const mark = tone?.(item.id);
          return (
            <RecordRow
              key={item.id}
              title={item.label}
              detail={item.detail}
              onOpen={item.onOpen}
              leading={mark && <span aria-hidden="true" className={cn("block size-3", toneMark[mark])} />}
            />
          );
        })}
      </RecordList>
    </PageSection>
  );
  const tones = new Map(details.related?.items.map((item) => [item.id, item.tone]));
  return (
    <Drawer
      open
      title={details.title}
      description={details.subtitle}
      onClose={details.onClose}
      footer={details.actions && <ActionFooter layout="dialog">{details.actions}</ActionFooter>}
    >
      <Stack gap="relaxed">
        {details.back && <BackNavigation label={details.back.label} onBack={details.back.onBack} />}
        {details.person && <Avatar name={details.title} photoSrc={details.person.photoSrc} size="profile" />}
        <QueryState
          state={
            details.state?.kind === "loading"
              ? { kind: "loading", message: "Loading details." }
              : details.state?.kind === "error"
                ? { kind: "error", message: details.state.message }
                : { kind: "ready" }
          }
        >
          <Stack gap="relaxed">
            {!!details.facts?.length && <RecordFacts items={details.facts} columns={1} />}
            {details.related && list(details.related, (id) => tones.get(id))}
            {details.recent && list(details.recent)}
          </Stack>
        </QueryState>
      </Stack>
    </Drawer>
  );
}

function ComposeDrawer({ compose }: { compose: MessageCompose }) {
  const formId = useId();
  const { recipient, options } = compose;
  return (
    <Drawer
      open
      title="New message"
      onClose={compose.onClose}
      pending={compose.pending}
      footer={
        <ActionFooter layout="dialog">
          <Button type="button" variant="outline" disabled={compose.pending} onClick={compose.onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId} loading={compose.pending}>
            {compose.sendLabel}
          </Button>
        </ActionFooter>
      }
    >
      <form
        id={formId}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (!compose.pending) compose.onSend();
        }}
      >
        <Stack gap="relaxed">
          {compose.notice}
          {compose.error && <Notice tone="danger">{compose.error}</Notice>}
          {recipient ? (
            <Stack gap="compact">
              <Typography variant="label">To</Typography>
              <Surface tone="panel" padding="compact">
                <Inline justify="between" wrap={false}>
                  <Typography weight="strong" className="min-w-0 truncate">
                    {recipient.name}
                  </Typography>
                  {recipient.onClear && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Change who this goes to"
                      disabled={compose.pending}
                      onClick={recipient.onClear}
                    >
                      <ProductIcon name="close" />
                    </Button>
                  )}
                </Inline>
              </Surface>
              <Notice tone={recipient.audience.wide ? "attention" : "info"}>
                <Typography as="p" tone="inherit" weight="strong">
                  {recipient.audience.title}
                </Typography>
                <Typography as="p" tone="inherit">
                  {recipient.audience.description}
                </Typography>
              </Notice>
              {compose.recipientFields}
            </Stack>
          ) : (
            <Stack gap="compact">
              <Field label="To" required error={compose.recipientError}>
                <Input
                  autoComplete="off"
                  placeholder="Type a name or a class"
                  value={compose.query}
                  onChange={(event) => compose.onQueryChange(event.target.value)}
                />
              </Field>
              <QueryState {...queryProps(options, "Finding people.")}>
                {options.kind === "ready" &&
                  (options.value.length ? (
                    <div className="max-h-80 overflow-y-auto">
                      <RecordList label="People and classes" presentation="plain">
                        {options.value.map((option) => (
                          <RecordRow
                            key={option.id}
                            title={option.name}
                            detail={option.detail}
                            onOpen={() => compose.onPick(option.id)}
                            leading={
                              option.classTone ? (
                                <span
                                  className={cn(
                                    "inline-flex size-11 items-center justify-center",
                                    toneSurface[option.classTone],
                                  )}
                                >
                                  <ProductIcon name="class" />
                                </span>
                              ) : (
                                <Avatar name={option.name} />
                              )
                            }
                          />
                        ))}
                      </RecordList>
                    </div>
                  ) : (
                    <Typography tone="muted">
                      {compose.query.trim()
                        ? "No one you can message matches that name."
                        : "There is no one you can message yet."}
                    </Typography>
                  ))}
              </QueryState>
            </Stack>
          )}
          <Field label="Subject" required error={compose.subjectError}>
            <Input
              disabled={compose.pending}
              value={compose.subject}
              onChange={(event) => compose.onSubjectChange(event.target.value)}
            />
          </Field>
          <Field label="Message" required error={compose.bodyError}>
            <Textarea
              rows={6}
              disabled={compose.pending}
              value={compose.body}
              onChange={(event) => compose.onBodyChange(event.target.value)}
            />
          </Field>
        </Stack>
      </form>
    </Drawer>
  );
}

/**
 * Every message in one place: mailboxes for what needs attention and classes read as channels, showing the
 * same conversations. The route owns authorization, selection, drafts, delivery and persistence. It decides
 * who gets a safety mailbox or a help action; this page never infers either.
 */
export function MessagesPage(props: MessagesPageProps) {
  const { channel, pane, selected, mobileMode } = props;
  const titleId = useId();
  const workspace = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const intent = useRef<"list" | "detail" | null>(null);
  const last = useRef(selected);
  const paneId = pane.kind === "conversation" ? pane.id : undefined;
  useEffect(() => {
    if (intent.current === "detail" && paneId === selected) {
      heading.current?.focus({ preventScroll: true });
      intent.current = null;
    } else if (intent.current === "list") {
      const rows = workspace.current?.querySelectorAll<HTMLElement>("[data-conversation-id]");
      const prior = Array.from(rows ?? []).find((row) => row.dataset.conversationId === last.current);
      prior?.querySelector<HTMLElement>("button[aria-pressed]")?.focus();
      intent.current = null;
    }
  }, [selected, paneId, mobileMode]);
  const select = (id: string) => {
    intent.current = "detail";
    last.current = id;
    props.onSelect(id);
  };
  const thread = !!channel;
  const back = (
    <div className={cn("shrink-0", !thread && "@min-[44rem]/workspace-split:hidden")}>
      <BackNavigation
        label={thread ? "Close thread" : "Back to messages"}
        presentation="icon"
        onBack={() => {
          intent.current = "list";
          last.current = selected;
          props.onBack();
        }}
      />
    </div>
  );
  const opened = channel && {
    ...channel,
    posts:
      channel.posts.kind === "ready"
        ? {
            ...channel.posts,
            value: channel.posts.value.map((post) =>
              post.open
                ? {
                    ...post,
                    open: {
                      ...post.open,
                      onSelect: () => {
                        intent.current = "detail";
                        last.current = post.id;
                        post.open?.onSelect();
                      },
                    },
                  }
                : post,
            ),
          }
        : channel.posts,
  };
  const detail =
    thread && pane.kind === "none" ? undefined : (
      <div className="flex h-full min-h-0 min-w-0 flex-col">
        {pane.kind === "conversation" ? (
          <ConversationPane pane={pane} heading={heading} back={back} thread={thread} />
        ) : pane.kind === "sealed" ? (
          <>
            {pane.notice && (
              <Notice tone="attention" announcement="off">
                {pane.notice}
              </Notice>
            )}
            <div className="p-3">{back}</div>
            <div className="m-auto w-full max-w-[44ch] p-[var(--space-relaxed)]">
              <EmptyState
                presentation="page"
                title={pane.title}
                description={pane.description}
                actions={
                  <Button
                    onClick={() => {
                      intent.current = "detail";
                      pane.onOpen();
                    }}
                  >
                    {pane.actionLabel}
                  </Button>
                }
              />
            </div>
          </>
        ) : pane.kind === "none" ? (
          <div className="m-auto w-full p-[var(--space-relaxed)]">
            <EmptyState
              presentation="page"
              title={pane.title ?? "Choose a conversation"}
              description={pane.description ?? "It opens here."}
            />
          </div>
        ) : (
          <div className="p-[var(--space-standard)]">
            {back}
            <QueryState {...queryProps(pane, "Loading conversation.", false, props.onRetryPane)}>{null}</QueryState>
          </div>
        )}
        <HelpBar help={props.help} besideList />
      </div>
    );
  return (
    <PageFrame id={props.frameId} width="dashboard" aria-labelledby={titleId}>
      <div className="sr-only">
        <PageTitle id={titleId}>Messages</PageTitle>
      </div>
      <Stack>
        {props.notices}
        <div ref={workspace} className="min-w-0">
          <MasterDetailWorkspace
            title="Messages"
            presentation="conversation"
            emphasis={thread ? "queue" : "detail"}
            mobileMode={mobileMode}
            navigation={
              <Navigation
                mailboxes={props.mailboxes}
                classes={props.classes}
                family={props.family}
                view={props.view}
                onViewChange={props.onViewChange}
                onCompose={props.onCompose}
                help={props.help}
                links={props.links}
              />
            }
            list={
              opened ? (
                <ChannelFeed channel={opened} selected={selected} help={props.help} />
              ) : (
                <MailboxList list={props.list} selected={selected} onSelect={select} help={props.help} />
              )
            }
            detail={detail}
          />
        </div>
      </Stack>
      {props.details && <DetailsDrawer details={props.details} />}
      {props.compose && <ComposeDrawer compose={props.compose} />}
    </PageFrame>
  );
}
