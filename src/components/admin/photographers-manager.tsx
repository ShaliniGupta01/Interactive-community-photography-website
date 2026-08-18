"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { Avatar } from "@/components/bits";
import {
  Button,
  Card,
  ErrorNote,
  Field,
  TextArea,
  TextInput,
  Toggle,
} from "@/components/admin/forms";
import {
  createPhotographer,
  deletePhotographer,
  updatePhotographer,
} from "@/lib/actions";
import type { PhotographerDTO, PhotographerInput } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";

const emptyDraft = (): PhotographerInput => ({
  name: "",
  area: "",
  bio: "",
  statement: "",
  photographyMeaning: "",
  featured: false,
  portraitUrl: "",
});

export default function PhotographersManager({ initial }: { initial: PhotographerDTO[] }) {
  const [photographers, setPhotographers] = useState(initial);
  const [editor, setEditor] = useState<{ mode: "new" } | { mode: "edit"; id: number } | null>(null);
  const [draft, setDraft] = useState<PhotographerInput>(emptyDraft());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openNew() {
    setDraft(emptyDraft());
    setError(null);
    setEditor({ mode: "new" });
  }

  function openEdit(p: PhotographerDTO) {
    setDraft({
      name: p.name,
      area: p.area,
      bio: p.bio,
      statement: p.statement,
      photographyMeaning: p.photographyMeaning,
      featured: p.featured,
      portraitUrl: p.portraitUrl ?? "",
    });
    setError(null);
    setEditor({ mode: "edit", id: p.id });
  }

  function close() {
    setEditor(null);
    setError(null);
  }

  function patch<K extends keyof PhotographerInput>(key: K, value: PhotographerInput[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  async function save() {
    if (!draft.name.trim()) {
      setError("A name is required.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (editor?.mode === "new") {
        const created = await createPhotographer(draft);
        setPhotographers((list) => [{ ...created, photoCount: 0 }, ...list]);
      } else if (editor?.mode === "edit") {
        const updated = await updatePhotographer(editor.id, draft);
        setPhotographers((list) => list.map((p) => (p.id === updated.id ? { ...updated, photoCount: p.photoCount } : p)));
      }
      close();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(p: PhotographerDTO) {
    if (!window.confirm(`Delete ${p.name}? Their photographs will be kept but marked uncredited.`)) return;
    await deletePhotographer(p.id);
    setPhotographers((list) => list.filter((x) => x.id !== p.id));
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">Photographers</h1>
          <p className="mt-1 text-ink-soft">{photographers.length} participant profile{photographers.length === 1 ? "" : "s"}</p>
        </div>
        <Button variant="brand" onClick={openNew}>
          <Plus className="h-4 w-4" /> Add photographer
        </Button>
      </div>

      <div className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
        {photographers.length === 0 && (
          <p className="p-8 text-center text-ink-soft">No profiles yet.</p>
        )}
        {photographers.map((p) => (
          <div key={p.id} className="flex items-center gap-4 p-3.5">
            {p.portraitUrl ? (
              <img src={p.portraitUrl} alt="" className="h-14 w-14 shrink-0 rounded-full border border-line object-cover" />
            ) : (
              <Avatar name={p.name} className="h-14 w-14 text-lg" />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-ink">
                {p.name}
                {p.featured && (
                  <span className="ml-2 rounded-full bg-amber-soft px-2 py-0.5 text-[11px] font-bold text-amber-deep">
                    Featured
                  </span>
                )}
              </p>
              <p className="truncate text-sm text-ink-soft">
                {p.area || "No area set"} · {p.photoCount ?? 0} photograph{(p.photoCount ?? 0) === 1 ? "" : "s"}
              </p>
              {p.createdAt && <p className="mt-0.5 text-xs text-ink-muted">Joined {formatDateTime(p.createdAt)}</p>}
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <Button variant="ghost" onClick={() => openEdit(p)} aria-label={`Edit ${p.name}`}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button variant="ghost" onClick={() => remove(p)} aria-label={`Delete ${p.name}`}>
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
          <Card className="w-full max-w-2xl rounded-3xl p-6">
            <div onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold">
                  {editor.mode === "new" ? "Add a photographer" : "Edit photographer"}
                </h2>
                <Button variant="ghost" onClick={close} aria-label="Close">
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <div className="mt-6 grid gap-4">
                {error && <ErrorNote>{error}</ErrorNote>}

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Name">
                    <TextInput value={draft.name} onChange={(e) => patch("name", e.target.value)} placeholder="Full name" />
                  </Field>
                  <Field label="Area / location">
                    <TextInput value={draft.area} onChange={(e) => patch("area", e.target.value)} placeholder="e.g. Delhi, India" />
                  </Field>
                </div>

                <Field label="Portrait image URL" hint="Optional — otherwise an initials avatar is shown.">
                  <TextInput value={draft.portraitUrl} onChange={(e) => patch("portraitUrl", e.target.value)} placeholder="https://…" />
                </Field>

                <Field label="Statement" hint="A short line about their experience, shown in large type on their profile.">
                  <TextArea value={draft.statement} onChange={(e) => patch("statement", e.target.value)} placeholder="“Taking part taught me to see my street differently.”" />
                </Field>

                <Field label="About them">
                  <TextArea value={draft.bio} onChange={(e) => patch("bio", e.target.value)} placeholder="A little background…" />
                </Field>

                <Field label="What photography means to them">
                  <TextArea value={draft.photographyMeaning} onChange={(e) => patch("photographyMeaning", e.target.value)} />
                </Field>

                <div className="rounded-2xl bg-cream/60 p-4">
                  <Toggle checked={draft.featured} onChange={(v) => patch("featured", v)} label="Feature this photographer" />
                </div>

                <div className="flex justify-end gap-2 border-t border-line pt-4">
                  <Button variant="outline" onClick={close}>Cancel</Button>
                  <Button variant="brand" onClick={save} disabled={saving}>
                    {saving ? "Saving…" : "Save photographer"}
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
