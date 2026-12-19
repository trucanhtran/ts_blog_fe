"use client";

// import next
import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";

// import component
import { authErrorsFrom, type AuthErrors } from "@/components/auth/authErrors";
import { CloseIcon, UploadIcon } from "@/components/icons";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { TextAreaField, TextField } from "@/components/ui/TextField";

// import lib
import { USERNAME_PATTERN } from "@/lib/auth";
import { trapTabKey } from "@/lib/focus";
import { ACCEPTED_IMAGE_TYPES, uploadImage, validateImageFile } from "@/lib/uploads";
import { BIO_MAX, NAME_MAX, updateProfile } from "@/lib/users";

// import types
import type { CurrentUser, ProfileInput } from "@/types/user";

export interface EditProfileDialogProps {
  user: CurrentUser;
  onClose: () => void;
  onSaved: (user: CurrentUser) => void;
}

/** Avatar: unchanged, a new upload (id + preview), or removed. */
type AvatarState = { kind: "keep" } | { kind: "new"; id: string; url: string } | { kind: "remove" };

/** Modal form for PATCH /me: avatar, name, username and bio. */
export const EditProfileDialog = ({ user, onClose, onSaved }: EditProfileDialogProps) => {
  const t = useTranslations("profile.edit");
  const ta = useTranslations("auth");
  const id = useId();
  const ref = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(user.name);
  const [username, setUsername] = useState(user.username);
  const [bio, setBio] = useState(user.bio ?? "");
  const [avatar, setAvatar] = useState<AvatarState>({ kind: "keep" });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<AuthErrors & { avatar?: string }>({});

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLInputElement>("input[type=text]")?.focus();
    return () => previous?.focus?.();
  }, []);

  const avatarUrl =
    avatar.kind === "new" ? avatar.url : avatar.kind === "remove" ? null : user.avatar_url;
  const busy = uploading || saving;

  const pickAvatar = async (file: File | undefined) => {
    if (!file) return;
    const rejection = validateImageFile(file);
    if (rejection) {
      setErrors((prev) => ({ ...prev, avatar: t(`avatarErrors.${rejection}`) }));
      return;
    }
    setErrors((prev) => ({ ...prev, avatar: undefined }));
    setUploading(true);
    const previewUrl = URL.createObjectURL(file);
    try {
      const upload = await uploadImage(file, { previewUrl });
      setAvatar({ kind: "new", id: upload.signed_id, url: previewUrl });
    } catch {
      URL.revokeObjectURL(previewUrl);
      setErrors((prev) => ({ ...prev, avatar: t("avatarErrors.upload") }));
    } finally {
      setUploading(false);
    }
  };

  const validate = (): AuthErrors => {
    const next: AuthErrors = {};
    if (!name.trim()) next.name = ta("errors.required.name");
    if (!USERNAME_PATTERN.test(username.trim().toLowerCase())) {
      next.username = ta("errors.invalid.username");
    }
    return next;
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const invalid = validate();
    setErrors(invalid);
    if (Object.keys(invalid).length > 0) return;

    // Only what changed, so an unrelated field never fails the save.
    const input: ProfileInput = {};
    if (name.trim() !== user.name) input.name = name.trim();
    if (username.trim().toLowerCase() !== user.username) {
      input.username = username.trim().toLowerCase();
    }
    if (bio.trim() !== (user.bio ?? "")) input.bio = bio.trim() || null;
    if (avatar.kind === "new") input.avatar_id = avatar.id;
    if (avatar.kind === "remove") input.avatar_id = null;

    if (Object.keys(input).length === 0) {
      onClose();
      return;
    }

    setSaving(true);
    try {
      onSaved(await updateProfile(input));
    } catch (error) {
      setErrors(authErrorsFrom(error, ta));
      setSaving(false);
    }
  };

  const titleId = `${id}-title`;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/50 sm:items-center sm:px-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <form
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        noValidate
        onSubmit={(event) => void submit(event)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && !busy) {
            event.preventDefault();
            onClose();
            return;
          }
          trapTabKey(event, ref.current);
        }}
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-6 shadow-[0_8px_40px_rgba(0,0,0,.18)] sm:rounded-3xl"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id={titleId} className="text-xl font-bold text-ink">
            {t("title")}
          </h2>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("close")}
            onClick={onClose}
            disabled={busy}
          >
            <CloseIcon size={20} />
          </Button>
        </div>

        <div className="mt-5 flex items-center gap-4">
          <Avatar name={name || user.name} src={avatarUrl} size={88} tone="brand" decorative />
          <div className="flex flex-col items-start gap-2">
            <input
              ref={fileRef}
              id={`${id}-avatar`}
              type="file"
              accept={ACCEPTED_IMAGE_TYPES.join(",")}
              className="sr-only"
              tabIndex={-1}
              aria-hidden
              onChange={(event) => {
                void pickAvatar(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={() => fileRef.current?.click()}
              disabled={busy}
              aria-describedby={errors.avatar ? `${id}-avatar-error` : undefined}
            >
              <UploadIcon size={16} />
              {uploading ? t("uploading") : t("changeAvatar")}
            </Button>
            {avatarUrl && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setAvatar({ kind: "remove" })}
                disabled={busy}
              >
                {t("removeAvatar")}
              </Button>
            )}
          </div>
        </div>
        {errors.avatar && (
          <p id={`${id}-avatar-error`} className="mt-2 text-[13px] font-semibold text-brand-strong">
            {errors.avatar}
          </p>
        )}

        <div className="mt-5 flex flex-col gap-4">
          <TextField
            id={`${id}-name`}
            type="text"
            label={ta("name")}
            value={name}
            maxLength={NAME_MAX}
            autoComplete="name"
            error={errors.name}
            onChange={(event) => setName(event.target.value)}
          />
          <TextField
            id={`${id}-username`}
            type="text"
            label={ta("username")}
            value={username}
            maxLength={30}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            hint={ta("usernameHint")}
            error={errors.username}
            onChange={(event) => setUsername(event.target.value)}
          />
          <TextAreaField
            id={`${id}-bio`}
            label={t("bio")}
            value={bio}
            maxLength={BIO_MAX}
            placeholder={t("bioPlaceholder")}
            counter={`${bio.length}/${BIO_MAX}`}
            onChange={(event) => setBio(event.target.value)}
            className="[&_textarea]:min-h-[110px]"
          />
        </div>

        {errors.form && (
          <p role="alert" className="mt-4 text-sm font-semibold text-brand-strong">
            {errors.form}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            {t("cancel")}
          </Button>
          <Button type="submit" disabled={busy} className="font-bold">
            {saving ? t("saving") : t("save")}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default EditProfileDialog;
