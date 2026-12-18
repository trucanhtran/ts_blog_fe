import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CreateNoteForm } from "@/components/create/CreateNoteForm";
import { takePendingNote } from "@/lib/pendingNote";
import { router } from "@/test/navigation";
import { renderWithProviders } from "@/test/render";
import type { UploadResult } from "@/types/upload";

const image = (name: string, type = "image/png", size = 1024) => {
  const file = new File(["x"], name, { type });
  Object.defineProperty(file, "size", { value: size });
  return file;
};

const addFiles = (files: File[]) =>
  fireEvent.change(screen.getByTestId("image-input"), { target: { files } });

/** An upload double whose requests stay pending until the test settles them. */
const pendingUploads = () => {
  const calls: {
    file: File;
    onProgress: (p: number) => void;
    resolve: (r: UploadResult) => void;
    reject: (e: unknown) => void;
  }[] = [];
  const upload = vi.fn(
    (file: File, options: { onProgress: (p: number) => void }) =>
      new Promise<UploadResult>((resolve, reject) => {
        calls.push({ file, onProgress: options.onProgress, resolve, reject });
      })
  );
  const done = (i: number) =>
    calls[i].resolve({
      signed_id: `sid-${calls[i].file.name}`,
      url: "https://img.test/x.jpg",
      width: 1080,
      height: 1440,
      content_type: "image/png",
      byte_size: 1024,
    });
  return { upload, calls, done };
};

const setup = (overrides: Partial<Parameters<typeof CreateNoteForm>[0]> = {}) => {
  const uploads = pendingUploads();
  const create = vi.fn().mockResolvedValue({ id: 123 });
  const loadTopics = vi.fn().mockResolvedValue([{ slug: "travel", name: "Du lịch" }]);
  renderWithProviders(
    <CreateNoteForm
      upload={uploads.upload}
      create={create}
      loadTopics={loadTopics}
      {...overrides}
    />
  );
  return { ...uploads, create, loadTopics };
};

const publish = () => screen.getByRole("button", { name: "Đăng" });
const draft = () => screen.getByRole("button", { name: "Lưu nháp" });

describe("CreateNoteForm", () => {
  it("needs a title before it can be posted and counts characters", async () => {
    setup();
    await screen.findByRole("option", { name: "Du lịch" });
    expect(publish()).toBeDisabled();
    expect(draft()).toBeDisabled();
    expect(screen.getByText("Thêm tiêu đề để đăng.")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Tiêu đề"), { target: { value: "Đà Lạt" } });
    expect(screen.getByText("6/100")).toBeInTheDocument();
    expect(screen.getByLabelText("Tiêu đề")).toHaveAttribute("maxLength", "100");
    expect(publish()).toBeEnabled();

    fireEvent.change(screen.getByLabelText("Nội dung"), { target: { value: "Xin chào" } });
    expect(screen.getByText("8/10000")).toBeInTheDocument();

    // Whitespace is not a title.
    fireEvent.change(screen.getByLabelText("Tiêu đề"), { target: { value: "   " } });
    expect(publish()).toBeDisabled();
  });

  it("rejects wrong types, files over 10 MB and more than 9 images", () => {
    setup();
    addFiles([
      image("anh.gif", "image/gif"),
      image("to.jpg", "image/jpeg", 10 * 1024 * 1024 + 1),
      ...Array.from({ length: 10 }, (_, i) => image(`p${i}.png`)),
    ]);

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("“anh.gif”: chỉ nhận ảnh JPG, PNG hoặc WebP.");
    expect(alert).toHaveTextContent("“to.jpg”: ảnh lớn hơn 10 MB.");
    expect(alert).toHaveTextContent("Chỉ thêm được tối đa 9 ảnh, đã bỏ qua 1 ảnh.");
    expect(screen.getByText("Ảnh đã chọn (9/9)")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Chọn từ máy" })).toBeDisabled();
  });

  it("uploads each image right away, blocks posting until done, and keeps the order", async () => {
    const { calls, done, create } = setup();
    fireEvent.change(screen.getByLabelText("Tiêu đề"), { target: { value: "Đà Lạt" } });
    addFiles([image("a.png"), image("b.png")]);

    expect(calls).toHaveLength(2);
    expect(screen.getByText("Đang tải 2 ảnh lên…")).toBeInTheDocument();
    expect(publish()).toBeDisabled();

    act(() => calls[0].onProgress(40));
    expect(screen.getByRole("progressbar", { name: "Đang tải a.png" })).toHaveAttribute(
      "aria-valuenow",
      "40"
    );

    await act(async () => {
      done(0);
      done(1);
    });
    expect(publish()).toBeEnabled();

    // The first image is the cover; move b in front of a.
    const list = screen.getByRole("list");
    expect(within(list).getAllByRole("listitem")[0]).toHaveTextContent("Ảnh bìa");
    fireEvent.click(screen.getByRole("button", { name: "Chuyển Ảnh 2 sang trái" }));
    expect(screen.getAllByRole("img").map((img) => img.getAttribute("alt"))).toEqual([
      "Ảnh 1: b.png",
      "Ảnh 2: a.png",
    ]);

    fireEvent.click(publish());
    await waitFor(() =>
      expect(create).toHaveBeenCalledWith({
        title: "Đà Lạt",
        content: "",
        published: true,
        topic: null,
        image_ids: ["sid-b.png", "sid-a.png"],
      })
    );
    // Back to the feed, which then opens the new note (as the modal).
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/"));
    expect(takePendingNote()).toBe(123);
  });

  it("shows a failed upload, lets the user retry it, and saves drafts", async () => {
    const { calls, done, create } = setup();
    fireEvent.change(screen.getByLabelText("Tiêu đề"), { target: { value: "Nháp" } });
    addFiles([image("a.png")]);
    await act(async () => calls[0].reject(new Error("network")));

    expect(screen.getByText("1 ảnh tải lên lỗi: thử lại hoặc bỏ ảnh đó.")).toBeInTheDocument();
    expect(draft()).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Tải lại a.png" }));
    expect(calls).toHaveLength(2);
    await act(async () => done(1));

    fireEvent.change(screen.getByLabelText("Chủ đề"), { target: { value: "travel" } });
    fireEvent.click(draft());
    await waitFor(() =>
      expect(create).toHaveBeenCalledWith(
        expect.objectContaining({ published: false, topic: "travel", image_ids: ["sid-a.png"] })
      )
    );
  });

  it("removes an image", async () => {
    const { calls, done } = setup();
    addFiles([image("a.png"), image("b.png")]);
    await act(async () => {
      done(0);
      done(1);
    });
    expect(calls).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Bỏ Ảnh bìa" }));
    expect(screen.getByText("Ảnh đã chọn (1/9)")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Ảnh 1: b.png" })).toBeInTheDocument();
  });
});
