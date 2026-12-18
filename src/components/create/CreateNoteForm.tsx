"use client";

// import next
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";

// import component
import { ImagePicker, type PickedImage } from "@/components/create/ImagePicker";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { TextAreaField, TextField } from "@/components/ui/TextField";

// import lib
import { getApiErrorList, getApiErrorMessage } from "@/lib/api";
import { createNote } from "@/lib/notes";
import { setPendingNote } from "@/lib/pendingNote";
import { FALLBACK_TOPICS, fetchTopics } from "@/lib/topics";
import { MAX_IMAGES, uploadImage, validateImageFile } from "@/lib/uploads";

// import types
import type { NoteDetail, NoteInput, TopicItem } from "@/types/note";
import type { UploadResult } from "@/types/upload";

export const TITLE_MAX = 100;
export const CONTENT_MAX = 10000;

export interface CreateNoteFormProps {
  /** Injected for tests; default to the real/mock services. */
  upload?: (
    file: File,
    options: { previewUrl: string; onProgress: (percent: number) => void }
  ) => Promise<UploadResult>;
  create?: (input: NoteInput) => Promise<NoteDetail>;
  loadTopics?: () => Promise<TopicItem[]>;
}

let keySeq = 0;
const objectUrl = (file: File): string =>
  typeof URL.createObjectURL === "function" ? URL.createObjectURL(file) : "";
const revoke = (url: string) => {
  if (url && typeof URL.revokeObjectURL === "function") URL.revokeObjectURL(url);
};

/** /create: images (uploaded right away), title, content, topic → "Đăng" or "Lưu nháp". */
export const CreateNoteForm = ({
  upload = uploadImage,
  create = createNote,
  loadTopics = fetchTopics,
}: CreateNoteFormProps) => {
  const t = useTranslations("create");
  const tt = useTranslations("topics");
  const router = useRouter();
  const { showToast } = useToast();

  const [images, setImages] = useState<PickedImage[]>([]);
  const [rejections, setRejections] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [topic, setTopic] = useState("");
  const [topics, setTopics] = useState<readonly TopicItem[]>(FALLBACK_TOPICS);
  const [submitting, setSubmitting] = useState<"publish" | "draft" | null>(null);
  const [formErrors, setFormErrors] = useState<string[]>([]);

  // Object URLs back the previews; keep them alive after a successful submit (mock notes
  // display them), revoke them otherwise.
  const imagesRef = useRef(images);
  imagesRef.current = images;
  const submitted = useRef(false);
  useEffect(
    () => () => {
      if (!submitted.current) imagesRef.current.forEach((image) => revoke(image.previewUrl));
    },
    []
  );

  useEffect(() => {
    let alive = true;
    loadTopics()
      .then((list) => {
        if (alive && list.length > 0) setTopics(list);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [loadTopics]);

  const patch = useCallback((key: string, changes: Partial<PickedImage>) => {
    setImages((prev) =>
      prev.map((image) => (image.key === key ? { ...image, ...changes } : image))
    );
  }, []);

  const startUpload = useCallback(
    (image: PickedImage) => {
      patch(image.key, { status: "uploading", progress: 0, error: undefined });
      upload(image.file, {
        previewUrl: image.previewUrl,
        onProgress: (progress) => patch(image.key, { progress: Math.min(100, progress) }),
      })
        .then((result) => patch(image.key, { status: "done", progress: 100, result }))
        .catch((error: unknown) =>
          patch(image.key, {
            status: "error",
            error: getApiErrorList(error)[0] ?? t("images.uploadError"),
          })
        );
    },
    [patch, upload, t]
  );

  const addFiles = (files: File[]) => {
    const messages: string[] = [];
    const accepted: PickedImage[] = [];
    let room = MAX_IMAGES - images.length;
    let skipped = 0;

    for (const file of files) {
      const problem = validateImageFile(file);
      if (problem) {
        messages.push(t(`images.reject.${problem}`, { name: file.name }));
        continue;
      }
      if (room <= 0) {
        skipped += 1;
        continue;
      }
      room -= 1;
      accepted.push({
        key: `img-${(keySeq += 1)}`,
        file,
        previewUrl: objectUrl(file),
        status: "uploading",
        progress: 0,
      });
    }
    if (skipped > 0) messages.push(t("images.reject.count", { max: MAX_IMAGES, count: skipped }));

    setRejections(messages);
    if (accepted.length === 0) return;
    setImages((prev) => [...prev, ...accepted]);
    accepted.forEach(startUpload);
  };

  const removeImage = (key: string) => {
    const image = images.find((item) => item.key === key);
    if (image) revoke(image.previewUrl);
    setImages((prev) => prev.filter((item) => item.key !== key));
  };

  const moveImage = (key: string, direction: -1 | 1) => {
    setImages((prev) => {
      const from = prev.findIndex((item) => item.key === key);
      const to = from + direction;
      if (from < 0 || to < 0 || to >= prev.length) return prev;
      const next = [...prev];
      [next[from], next[to]] = [next[to], next[from]];
      return next;
    });
  };

  const retryImage = (key: string) => {
    const image = images.find((item) => item.key === key);
    if (image) startUpload(image);
  };

  const uploading = images.filter((image) => image.status === "uploading").length;
  const failed = images.filter((image) => image.status === "error").length;
  const titleMissing = title.trim().length === 0;
  const blocked = uploading > 0 || failed > 0 || titleMissing || submitting !== null;

  const status = submitting
    ? t(submitting === "publish" ? "status.publishing" : "status.saving")
    : uploading > 0
      ? t("status.uploading", { count: uploading })
      : failed > 0
        ? t("status.failed", { count: failed })
        : titleMissing
          ? t("status.needTitle")
          : "";

  const submit = async (published: boolean) => {
    if (blocked) return;
    setSubmitting(published ? "publish" : "draft");
    setFormErrors([]);
    try {
      const note = await create({
        title: title.trim(),
        content,
        published,
        topic: topic || null,
        image_ids: images.flatMap((image) => (image.result ? [image.result.signed_id] : [])),
      });
      submitted.current = true;
      showToast(published ? t("published") : t("draftSaved"));
      setPendingNote(note.id);
      router.replace("/");
    } catch (error) {
      const list = getApiErrorList(error);
      setFormErrors(list.length > 0 ? list : [getApiErrorMessage(error, t("submitError"))]);
      setSubmitting(null);
    }
  };

  return (
    <div className="mx-auto max-w-[1180px] px-4 pb-16 md:px-8 md:pt-2">
      <header className="flex flex-wrap items-center gap-3 border-b border-line py-4 md:py-5">
        <h1 className="min-w-[160px] flex-1 text-2xl font-extrabold text-ink">{t("title")}</h1>
        <p aria-live="polite" className="w-full text-[13px] text-muted sm:order-none sm:w-auto">
          {status}
        </p>
        <Button
          variant="secondary"
          size="lg"
          className="font-bold"
          disabled={blocked}
          onClick={() => void submit(false)}
        >
          {t("saveDraft")}
        </Button>
        <Button
          size="lg"
          className="px-7 font-bold"
          disabled={blocked}
          onClick={() => void submit(true)}
        >
          {t("publish")}
        </Button>
      </header>

      <form
        noValidate
        onSubmit={(event) => event.preventDefault()}
        className="mt-6 flex flex-wrap items-start gap-8 md:mt-7 md:gap-10"
      >
        <div className="min-w-0 flex-[1_1_420px]">
          <ImagePicker
            images={images}
            rejections={rejections}
            onAdd={addFiles}
            onRemove={removeImage}
            onMove={moveImage}
            onRetry={retryImage}
          />
        </div>

        <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-[22px]">
          {formErrors.length > 0 && (
            <ul
              role="alert"
              className="flex flex-col gap-1 rounded-2xl bg-tint px-4 py-3 text-sm font-semibold text-brand-deep"
            >
              {formErrors.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          )}
          <TextField
            id="note-title"
            label={t("fields.title")}
            value={title}
            maxLength={TITLE_MAX}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t("fields.titlePlaceholder")}
            hint={t("fields.titleHint")}
            counter={
              <span aria-label={t("fields.counter", { count: title.length, max: TITLE_MAX })}>
                {title.length}/{TITLE_MAX}
              </span>
            }
            required
            aria-required
          />
          <TextAreaField
            id="note-content"
            label={t("fields.content")}
            value={content}
            maxLength={CONTENT_MAX}
            onChange={(e) => setContent(e.target.value)}
            placeholder={t("fields.contentPlaceholder")}
            counter={
              <span aria-label={t("fields.counter", { count: content.length, max: CONTENT_MAX })}>
                {content.length}/{CONTENT_MAX}
              </span>
            }
          />
          <div className="flex flex-col">
            <label htmlFor="note-topic" className="mb-1.5 text-sm font-bold text-ink">
              {t("fields.topic")}
            </label>
            <select
              id="note-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="h-12 w-full rounded-[14px] border border-[#A8A29E] bg-white px-4 text-[15px] text-ink focus:outline-none focus-visible:border-brand-strong focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-brand-strong"
            >
              <option value="">{t("fields.noTopic")}</option>
              {topics.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {tt.has(item.slug) ? tt(item.slug as "travel") : item.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreateNoteForm;
