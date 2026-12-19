"use client";

// import next
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useState, type FormEvent } from "react";

// import component
import { NoteGrid } from "@/components/feed/NoteGrid";
import { CloseIcon, SearchIcon } from "@/components/icons";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { HighlightedText } from "@/components/ui/HighlightedText";

// import hooks
import { useFeed } from "@/hooks/useFeed";

// import lib
import { getApiErrorMessage } from "@/lib/api";
import { cn } from "@/lib/cn";
import { formatCount } from "@/lib/format";
import { profileHref, searchHref, type SearchTab } from "@/lib/paths";
import { matchesQuery } from "@/lib/search";
import { searchUsers } from "@/lib/users";

// import types
import { TOPIC_SLUGS, type Topic, type TopicSlug } from "@/types/note";
import type { Author } from "@/types/user";

const TABS: readonly SearchTab[] = ["notes", "people", "topics"];

const isTab = (value: string | null): value is SearchTab =>
  (TABS as readonly string[]).includes(value ?? "");
const isTopic = (value: string | null): value is TopicSlug =>
  (TOPIC_SLUGS as readonly string[]).includes(value ?? "");

/** `/explore?topic=…`: notes of one topic (no query). */
const topicHref = (slug: TopicSlug) => `/explore?topic=${slug}`;

interface PeopleState {
  people: Author[];
  cursor: string | null;
  status: "idle" | "loading" | "error";
  error: string | null;
}

const EMPTY_PEOPLE: PeopleState = { people: [], cursor: null, status: "loading", error: null };

/** People matching `query`, with "load more". */
const usePeopleSearch = (query: string, enabled: boolean) => {
  const [state, setState] = useState<PeopleState>(EMPTY_PEOPLE);

  const load = useCallback(
    async (cursor: string | null, signal: { cancelled: boolean }) => {
      setState((prev) => ({ ...prev, status: "loading", error: null }));
      try {
        const page = await searchUsers(query, { cursor });
        if (signal.cancelled) return;
        setState((prev) => ({
          people: cursor ? [...prev.people, ...page.data] : page.data,
          cursor: page.meta.next_cursor,
          status: "idle",
          error: null,
        }));
      } catch (error) {
        if (signal.cancelled) return;
        setState((prev) => ({ ...prev, status: "error", error: getApiErrorMessage(error) }));
      }
    },
    [query]
  );

  useEffect(() => {
    const signal = { cancelled: false };
    setState(EMPTY_PEOPLE);
    if (enabled && query) void load(null, signal);
    return () => {
      signal.cancelled = true;
    };
  }, [enabled, query, load]);

  return { ...state, loadMore: () => void load(state.cursor, { cancelled: false }) };
};

const PersonCard = ({ person, query }: { person: Author; query: string }) => (
  <Link
    href={profileHref(person.username)}
    className="flex min-w-0 items-center gap-3 rounded-[20px] border border-line p-4 text-ink hover:bg-surface hover:text-ink"
  >
    <Avatar name={person.name} src={person.avatar_url} seed={person.id} size={48} decorative />
    <span className="flex min-w-0 flex-col">
      <span className="truncate text-[15px] font-bold">
        <HighlightedText text={person.name} query={query} />
      </span>
      <span className="truncate text-[13px] text-muted">
        @<HighlightedText text={person.username} query={query} />
      </span>
    </span>
  </Link>
);

/** /explore: search notes, people and topics, or browse notes by topic. */
export const SearchView = () => {
  const t = useTranslations("explore");
  const tt = useTranslations("topics");
  const tc = useTranslations("common");
  const ts = useTranslations("search");
  const locale = useLocale();
  const router = useRouter();
  const params = useSearchParams();

  const query = (params.get("q") ?? "").trim();
  const tabParam = params.get("tab");
  const tab: SearchTab = isTab(tabParam) ? tabParam : "notes";
  const topicParam = params.get("topic");
  const topic: Topic = isTopic(topicParam) ? topicParam : "all";

  const [draft, setDraft] = useState(query);
  useEffect(() => setDraft(query), [query]);

  const feed = useFeed({ query, topic, enabled: tab === "notes" });
  const people = usePeopleSearch(query, Boolean(query) && tab !== "topics");
  const topics = query
    ? TOPIC_SLUGS.filter((slug) => matchesQuery(`${tt(slug)} ${slug}`, query))
    : [];

  const submit = (event: FormEvent) => {
    event.preventDefault();
    router.push(searchHref(draft, tab));
  };

  const heading = query
    ? t("resultsFor", { query })
    : topic !== "all"
      ? t("topicTitle", { topic: tt(topic) })
      : t("title");

  return (
    <div className="px-2 pb-12 sm:px-4 md:px-6">
      <form
        role="search"
        onSubmit={submit}
        className="mt-2 flex h-12 items-center gap-1 rounded-full border-2 border-ink bg-white pl-1 pr-0.5 md:hidden"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center text-ink">
          <SearchIcon size={20} />
        </span>
        <label htmlFor="explore-search" className="sr-only">
          {ts("label")}
        </label>
        <input
          id="explore-search"
          type="search"
          enterKeyHint="search"
          value={draft}
          placeholder={ts("placeholder")}
          onChange={(event) => setDraft(event.target.value)}
          className="min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-muted focus:outline-none"
        />
        {draft && (
          <button
            type="button"
            aria-label={t("clear")}
            onClick={() => {
              setDraft("");
              router.push("/explore");
            }}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink"
          >
            <CloseIcon size={14} />
          </button>
        )}
      </form>

      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 px-1 pb-1 pt-4 md:pt-2">
        <h1 className="text-[22px] font-extrabold text-ink md:text-[26px]">{heading}</h1>
        {query && tab === "notes" && feed.total !== null && (
          <span className="text-sm text-muted">
            {t("noteCount", { count: feed.total, n: formatCount(feed.total, locale) })}
          </span>
        )}
      </div>

      {query ? (
        <div
          role="group"
          aria-label={t("tabsLabel")}
          className="mt-3 flex gap-2 border-b border-line"
        >
          {TABS.map((key) => (
            <Link
              key={key}
              href={searchHref(query, key)}
              aria-current={tab === key ? "page" : undefined}
              replace
              className={cn(
                "-mb-px flex h-12 items-center border-b-[3px] px-4 text-base transition-colors",
                tab === key
                  ? "border-brand font-bold text-ink hover:text-ink"
                  : "border-transparent font-medium text-muted hover:text-ink"
              )}
            >
              {t(`tabs.${key}`)}
            </Link>
          ))}
        </div>
      ) : (
        <div
          role="group"
          aria-label={t("topicsLabel")}
          className="scrollbar-none -mx-2 flex gap-2 overflow-x-auto px-3 py-2.5 sm:-mx-4 sm:px-4 md:-mx-6 md:px-6"
        >
          <Chip selected={topic === "all"} onClick={() => router.replace("/explore")}>
            {tt("all")}
          </Chip>
          {TOPIC_SLUGS.map((slug) => (
            <Chip
              key={slug}
              selected={topic === slug}
              onClick={() => router.replace(topicHref(slug))}
            >
              {tt(slug)}
            </Chip>
          ))}
        </div>
      )}

      {query && tab === "notes" && (topics.length > 0 || people.people.length > 0) && (
        <section
          aria-label={t("related")}
          className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {topics.slice(0, 1).map((slug) => (
            <Link
              key={slug}
              href={topicHref(slug)}
              className="flex flex-col justify-center rounded-[20px] bg-tint px-5 py-4 text-brand-deep hover:text-brand-deep"
            >
              <span className="text-lg font-extrabold">#{tt(slug)}</span>
              <span className="text-[13px]">{t("seeTopic")}</span>
            </Link>
          ))}
          {people.people.slice(0, topics.length > 0 ? 3 : 4).map((person) => (
            <PersonCard key={person.id} person={person} query={query} />
          ))}
        </section>
      )}

      <div className="mt-4">
        {tab === "notes" && (
          <NoteGrid
            feed={feed}
            label={heading}
            empty={query ? t("emptyNotes", { query }) : t("emptyBrowse")}
            highlight={query}
          />
        )}

        {tab === "people" && (
          <section aria-label={t("tabs.people")} aria-busy={people.status === "loading"}>
            {people.people.length > 0 && (
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {people.people.map((person) => (
                  <li key={person.id}>
                    <PersonCard person={person} query={query} />
                  </li>
                ))}
              </ul>
            )}
            {people.status === "loading" && (
              <p role="status" className="py-10 text-center text-sm text-muted">
                {tc("loading")}
              </p>
            )}
            {people.status === "idle" && people.people.length === 0 && (
              <p className="py-16 text-center text-base text-muted">
                {t("emptyPeople", { query })}
              </p>
            )}
            {people.status === "error" && (
              <div role="alert" className="flex flex-col items-center gap-3 py-10 text-center">
                <p className="text-base text-ink">{people.error ?? tc("error")}</p>
                <Button variant="secondary" onClick={people.loadMore}>
                  {tc("retry")}
                </Button>
              </div>
            )}
            {people.status === "idle" && people.cursor && (
              <div className="flex justify-center py-6">
                <Button variant="secondary" onClick={people.loadMore}>
                  {t("loadMore")}
                </Button>
              </div>
            )}
          </section>
        )}

        {tab === "topics" &&
          (topics.length > 0 ? (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {topics.map((slug) => (
                <li key={slug}>
                  <Link
                    href={topicHref(slug)}
                    className="flex flex-col rounded-[20px] bg-tint px-5 py-4 text-brand-deep hover:text-brand-deep"
                  >
                    <span className="text-lg font-extrabold">
                      #<HighlightedText text={tt(slug)} query={query} />
                    </span>
                    <span className="text-[13px]">{t("seeTopic")}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-16 text-center text-base text-muted">{t("emptyTopics", { query })}</p>
          ))}
      </div>
    </div>
  );
};

export default SearchView;
