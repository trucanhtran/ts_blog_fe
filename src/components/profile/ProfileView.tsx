"use client";

// import next
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";

// import component
import { LogoMark } from "@/components/brand/Logo";
import { NoteGrid } from "@/components/feed/NoteGrid";
import { LogOutIcon, ShareIcon } from "@/components/icons";
import { EditProfileDialog } from "@/components/profile/EditProfileDialog";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { Avatar } from "@/components/ui/Avatar";
import { Button, ButtonLink } from "@/components/ui/Button";

// import hooks
import { useFeed } from "@/hooks/useFeed";

// import lib
import { getApiStatus } from "@/lib/api";
import { cn } from "@/lib/cn";
import { formatCount } from "@/lib/format";
import { profileHref } from "@/lib/paths";
import { fetchMyLikes, fetchProfile, fetchUserNotes } from "@/lib/users";

// import types
import type { FetchNotesParams } from "@/lib/notes";
import type { CurrentUser, Profile } from "@/types/user";

type ProfileTab = "notes" | "likes";

type LoadState =
  | { status: "loading" }
  | { status: "ready"; profile: Profile }
  | { status: "missing" }
  | { status: "error" };

/** /u/[username]: header with counts, then the user's notes (and your likes, on your own). */
export const ProfileView = ({ username }: { username: string }) => {
  const t = useTranslations("profile");
  const tc = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();
  const ta = useTranslations("account");
  const { user: me, setUser, signOut } = useAuth();
  const { showToast } = useToast();

  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [tab, setTab] = useState<ProfileTab>("notes");
  const [editing, setEditing] = useState(false);

  const load = useCallback(async () => {
    setState({ status: "loading" });
    try {
      setState({ status: "ready", profile: await fetchProfile(username) });
    } catch (error) {
      setState({ status: getApiStatus(error) === 404 ? "missing" : "error" });
    }
  }, [username]);

  useEffect(() => {
    void load();
  }, [load]);

  const profile = state.status === "ready" ? state.profile : null;
  const own = Boolean(me && profile && me.id === profile.id);
  // Keep showing the header from before an edit until the page catches up.
  const shown = own && me && profile ? { ...profile, ...me } : profile;

  useEffect(() => {
    if (!own) setTab("notes");
  }, [own]);

  const fetchNotes = useCallback(
    // Depends on `own` too: the author's own list includes their drafts.
    (params: FetchNotesParams) =>
      tab === "likes" && own
        ? fetchMyLikes(params)
        : fetchUserNotes({ id: profile?.id ?? 0, username }, params),
    [tab, own, profile?.id, username]
  );
  const feed = useFeed({ fetcher: fetchNotes, enabled: profile !== null });

  const share = async () => {
    const url = `${window.location.origin}${profileHref(username)}`;
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: shown?.name, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      showToast(t("linkCopied"));
    } catch {
      // Share sheet dismissed or clipboard blocked: nothing to report.
    }
  };

  const saved = (user: CurrentUser) => {
    setUser(user);
    setEditing(false);
    showToast(t("edit.saved"));
    if (user.username !== username) router.replace(profileHref(user.username));
  };

  if (state.status === "loading") {
    return (
      <p role="status" className="py-20 text-center text-base text-muted">
        {tc("loading")}
      </p>
    );
  }

  if (state.status === "missing" || state.status === "error") {
    return (
      <section className="mx-auto flex max-w-sm flex-col items-center px-6 py-20 text-center">
        <LogoMark size={56} tone="pink" />
        <h1 className="mt-4 text-xl font-bold text-ink">
          {state.status === "missing" ? t("missingTitle") : tc("error")}
        </h1>
        {state.status === "missing" ? (
          <p className="mt-2 text-[15px] text-muted">{t("missingBody", { username })}</p>
        ) : (
          <Button variant="secondary" className="mt-4" onClick={() => void load()}>
            {tc("retry")}
          </Button>
        )}
        <ButtonLink href="/" variant="secondary" className="mt-6">
          {t("backHome")}
        </ButtonLink>
      </section>
    );
  }

  const person = shown!;
  const tabs: { key: ProfileTab; label: string }[] = [
    { key: "notes", label: t("tabs.notes", { count: profile!.posts_count }) },
    ...(own ? [{ key: "likes" as const, label: t("tabs.likes") }] : []),
  ];

  return (
    <div className="px-2 pb-12 sm:px-4 md:px-6">
      <section className="flex flex-col items-center gap-2 px-4 pb-2 pt-6 text-center md:pt-8">
        <Avatar
          name={person.name}
          src={person.avatar_url}
          seed={person.id}
          size={120}
          tone={own ? "brand" : "auto"}
          decorative
        />
        <h1 className="mt-2 text-[28px] font-extrabold leading-9 text-ink md:text-[32px] md:leading-10">
          {person.name}
        </h1>
        <p className="text-[15px] text-muted">@{person.username}</p>
        {person.bio && (
          <p className="mt-1 max-w-[460px] whitespace-pre-line text-[15px] leading-[23px] text-ink">
            {person.bio}
          </p>
        )}
        <p className="mt-1 flex flex-wrap justify-center gap-x-5 gap-y-1 text-[15px] text-ink">
          <span>
            {t.rich("stats.notes", {
              count: profile!.posts_count,
              n: formatCount(profile!.posts_count, locale),
              b: (chunks) => <strong>{chunks}</strong>,
            })}
          </span>
          <span>
            {t.rich("stats.likes", {
              count: profile!.likes_count,
              n: formatCount(profile!.likes_count, locale),
              b: (chunks) => <strong>{chunks}</strong>,
            })}
          </span>
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2.5">
          <Button variant="secondary" size="lg" className="font-bold" onClick={() => void share()}>
            <ShareIcon size={18} />
            {t("share")}
          </Button>
          {own && (
            <Button
              variant="secondary"
              size="lg"
              className="font-bold"
              onClick={() => setEditing(true)}
            >
              {t("editProfile")}
            </Button>
          )}
          {own && (
            // Desktop signs out from the account menu in the top bar.
            <Button
              variant="secondary"
              size="lg"
              className="font-bold md:hidden"
              onClick={() =>
                void signOut()
                  .catch(() => undefined)
                  .then(() => {
                    showToast(ta("signedOut"));
                    router.replace("/");
                  })
              }
            >
              <LogOutIcon size={18} />
              {ta("signOut")}
            </Button>
          )}
        </div>
      </section>

      <div
        role="group"
        aria-label={t("tabsLabel")}
        className="mb-4 mt-6 flex justify-center gap-2 border-b border-line"
      >
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={tab === key}
            onClick={() => setTab(key)}
            className={cn(
              "-mb-px h-12 border-b-[3px] px-4 text-base transition-colors",
              tab === key
                ? "border-brand font-bold text-ink"
                : "border-transparent font-medium text-muted hover:text-ink"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <NoteGrid
        feed={feed}
        label={tab === "likes" ? t("tabs.likes") : t("notesLabel", { name: person.name })}
        empty={tab === "likes" ? t("emptyLikes") : own ? t("emptyOwn") : t("empty")}
      />

      {editing && me && (
        <EditProfileDialog user={me} onClose={() => setEditing(false)} onSaved={saved} />
      )}
    </div>
  );
};

export default ProfileView;
