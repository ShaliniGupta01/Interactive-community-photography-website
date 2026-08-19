"use client";

import { useState } from "react";
import { ImagePlus, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  Button,
  Card,
  ErrorNote,
  Field,
  Select,
  TextArea,
  TextInput,
  Toggle,
} from "@/components/admin/forms";
import {
  createPhoto,
  deletePhoto,
  updatePhoto,
  updatePhotoPublicationStatus,
} from "@/lib/actions";
import type {
  NeighbourhoodDTO,
  PhotoDTO,
  PhotoInput,
  PhotographerDTO,
  ThemeDTO,
} from "@/lib/types";
import { formatDateTime } from "@/lib/utils";

const emptyDraft = (): PhotoInput => ({
  title: "",
  story: "",
  imageUrl: "",
  imageAlt: "",
  photographerId: null,
  themeId: null,
  neighbourhoodId: null,
  workshopLocation: "",
  year: new Date().getFullYear(),
  featured: false,
  curated: false,
  publicationStatus: "approved",
});

export default function PhotosManager({
  photos: initial,
  photographers,
  themes,
  neighbourhoods,
}: {
  photos: PhotoDTO[];
  photographers: PhotographerDTO[];
  themes: ThemeDTO[];
  neighbourhoods: NeighbourhoodDTO[];
}) {
  const [photos, setPhotos] = useState(initial);
  const [editor, setEditor] = useState<{ mode: "new" } | { mode: "edit"; id: number } | null>(null);
  const [draft, setDraft] = useState<PhotoInput>(emptyDraft());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openNew() {
    setDraft(emptyDraft());
    setError(null);
    setEditor({ mode: "new" });
  }

  function openEdit(p: PhotoDTO) {
    setDraft({
      title: p.title,
      story: p.story,
      imageUrl: p.imageUrl,
      imageAlt: p.imageAlt,
      photographerId: p.photographerId,
      themeId: p.themeId,
      neighbourhoodId: p.neighbourhoodId,
      workshopLocation: p.workshopLocation,
      year: p.year,
      featured: p.featured,
      curated: p.curated,
      publicationStatus: p.publicationStatus,
    });
    setError(null);
    setEditor({ mode: "edit", id: p.id });
  }

  function close() {
    setEditor(null);
    setError(null);
  }

  function patch<K extends keyof PhotoInput>(key: K, value: PhotoInput[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    if (file.size > 3_500_000) {
      setError("That image is larger than 3.5 MB. Please upload a smaller file or paste an image URL.");
      return;
    }
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
    patch("imageUrl", dataUrl);
    if (!draft.imageAlt) patch("imageAlt", file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
  }

  async function save() {
    if (!draft.title.trim() || !draft.imageUrl.trim()) {
      setError("A title and an image are required.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (editor?.mode === "new") {
        const created = await createPhoto(draft);
        setPhotos((list) => [created, ...list]);
      } else if (editor?.mode === "edit") {
        const updated = await updatePhoto(editor.id, draft);
        setPhotos((list) => list.map((p) => (p.id === updated.id ? updated : p)));
      }
      close();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(p: PhotoDTO) {
    if (!window.confirm(`Delete “${p.title}”? This can't be undone.`)) return;
    await deletePhoto(p.id);
    setPhotos((list) => list.filter((x) => x.id !== p.id));
  }

  async function updateReviewStatus(id: number, publicationStatus: PhotoInput["publicationStatus"]) {
    setError(null);
    try {
      const updated = await updatePhotoPublicationStatus(id, publicationStatus);
      setPhotos((list) => list.map((photo) => (photo.id === updated.id ? updated : photo)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update the review status.");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">Photographs</h1>
          <p className="mt-1 text-ink-soft">{photos.length} in the archive</p>
        </div>
        <Button variant="brand" onClick={openNew}>
          <Plus className="h-4 w-4" /> Add photograph
        </Button>
      </div>

      <div className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
        {photos.length === 0 && (
          <p className="p-8 text-center text-ink-soft">
            No photographs yet — click “Add photograph” to upload your first one.
          </p>
        )}
        {photos.map((p) => (
          <div key={p.id} className="flex items-center gap-4 p-3.5">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-line bg-cream">
              <img src={p.imageUrl} alt="" className="h-full w-full object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-ink">{p.title}</p>
              <p className="truncate text-sm text-ink-soft">
                {p.photographer?.name ?? "Uncredited"}
                {p.neighbourhood ? ` · ${p.neighbourhood.name}` : ""}
              </p>
              {p.createdAt && <p className="mt-0.5 text-xs text-ink-muted">Posted {formatDateTime(p.createdAt)}</p>}
              <div className="mt-1 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-teal-soft px-2 py-0.5 text-[11px] font-bold capitalize text-teal-deep">
                  {p.publicationStatus.replaceAll("_", " ")}
                </span>
                {p.featured && (
                  <span className="rounded-full bg-amber-soft px-2 py-0.5 text-[11px] font-bold text-amber-deep">
                    Featured
                  </span>
                )}
                {p.curated && (
                  <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-bold text-brand-deep">
                    Collection
                  </span>
                )}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <select
                aria-label={`Review status for ${p.title}`}
                className="rounded-lg border border-line bg-paper px-2 py-1.5 text-xs font-semibold text-ink"
                value={p.publicationStatus}
                onChange={(event) => updateReviewStatus(p.id, event.target.value as PhotoInput["publicationStatus"])}
              >
                <option value="submitted">Submitted</option>
                <option value="under_review">Under review</option>
                <option value="approved">Approved</option>
                <option value="needs_changes">Needs changes</option>
                <option value="declined">Declined</option>
              </select>
              <Button variant="ghost" onClick={() => openEdit(p)} aria-label={`Edit ${p.title}`}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button variant="ghost" onClick={() => remove(p)} aria-label={`Delete ${p.title}`}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {editor && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/60 p-4 sm:p-8"
          onClick={close}
        >
          <Card
            className="w-full max-w-2xl rounded-3xl p-6"
          >
            <div onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold">
                  {editor.mode === "new" ? "Add a photograph" : "Edit photograph"}
                </h2>
                <Button variant="ghost" onClick={close} aria-label="Close">
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <div className="mt-6 grid gap-4">
                {error && <ErrorNote>{error}</ErrorNote>}

                <div className="flex flex-col gap-4 sm:flex-row">
                  <div className="shrink-0">
                    <div className="grid h-32 w-32 place-items-center overflow-hidden rounded-xl border border-line bg-cream">
                      {draft.imageUrl ? (
                        <img src={draft.imageUrl} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <ImagePlus className="h-8 w-8 text-ink-muted" />
                      )}
                    </div>
                    <label className="mt-2 block cursor-pointer text-center text-xs font-semibold text-brand hover:underline">
                      Upload image
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => onFile(e.target.files?.[0])}
                      />
                    </label>
                  </div>
                  <div className="flex-1 space-y-4">
                    <Field label="Image URL" hint="Paste an image address, or upload a file (saved securely).">
                      <TextInput
                        value={draft.imageUrl}
                        onChange={(e) => patch("imageUrl", e.target.value)}
                        placeholder="https://…"
                      />
                    </Field>
                    <Field label="Image description (alt text)" hint="Helps screen-reader users — describe what's in the photo.">
                      <TextInput
                        value={draft.imageAlt}
                        onChange={(e) => patch("imageAlt", e.target.value)}
                        placeholder="A short description of the photograph"
                      />
                    </Field>
                  </div>
                </div>

                <Field label="Title">
                  <TextInput
                    value={draft.title}
                    onChange={(e) => patch("title", e.target.value)}
                    placeholder="The photograph's title"
                  />
                </Field>

                <Field label="Story / caption" hint="The personal story behind the image.">
                  <TextArea
                    value={draft.story}
                    onChange={(e) => patch("story", e.target.value)}
                    placeholder="Why does this place, person or moment matter?"
                  />
                </Field>

                <div className="grid gap-4 sm:grid-cols-3">
                  <Field label="Photographer">
                    <Select
                      value={draft.photographerId ?? ""}
                      onChange={(e) =>
                        patch("photographerId", e.target.value ? Number(e.target.value) : null)
                      }
                    >
                      <option value="">Uncredited</option>
                      {photographers.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Theme">
                    <Select
                      value={draft.themeId ?? ""}
                      onChange={(e) =>
                        patch("themeId", e.target.value ? Number(e.target.value) : null)
                      }
                    >
                      <option value="">No theme</option>
                      {themes.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Neighbourhood">
                    <Select
                      value={draft.neighbourhoodId ?? ""}
                      onChange={(e) =>
                        patch("neighbourhoodId", e.target.value ? Number(e.target.value) : null)
                      }
                    >
                      <option value="">No area</option>
                      {neighbourhoods.map((n) => (
                        <option key={n.id} value={n.id}>
                          {n.name}
                        </option>
                      ))}
                    </Select>
                  </Field>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Workshop / community location">
                    <TextInput
                      value={draft.workshopLocation}
                      onChange={(e) => patch("workshopLocation", e.target.value)}
                      placeholder="e.g. Manningham Community Centre"
                    />
                  </Field>
                  <Field label="Year">
                    <TextInput
                      type="number"
                      value={draft.year}
                      onChange={(e) => patch("year", Number(e.target.value))}
                    />
                  </Field>
                </div>

                <div className="flex flex-wrap gap-6 rounded-2xl bg-cream/60 p-4">
                  <Field label="Photographer review status">
                    <Select value={draft.publicationStatus} onChange={(event) => patch("publicationStatus", event.target.value as PhotoInput["publicationStatus"])}>
                      <option value="submitted">Submitted</option>
                      <option value="under_review">Under review</option>
                      <option value="approved">Approved</option>
                      <option value="needs_changes">Needs changes</option>
                      <option value="declined">Declined</option>
                    </Select>
                  </Field>
                  <Toggle
                    checked={draft.featured}
                    onChange={(v) => patch("featured", v)}
                    label="Featured on the homepage"
                  />
                  <Toggle
                    checked={draft.curated}
                    onChange={(v) => patch("curated", v)}
                    label="In “Bradford Through Our Eyes”"
                  />
                </div>

                <div className="flex justify-end gap-2 border-t border-line pt-4">
                  <Button variant="outline" onClick={close}>
                    Cancel
                  </Button>
                  <Button variant="brand" onClick={save} disabled={saving}>
                    {saving ? "Saving…" : "Save photograph"}
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
