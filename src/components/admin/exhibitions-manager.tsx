"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import {
  Button,
  Card,
  ErrorNote,
  Field,
  Select,
  TextArea,
  TextInput,
} from "@/components/admin/forms";
import {
  createExhibition,
  deleteExhibition,
  updateExhibition,
} from "@/lib/actions";
import type { ExhibitionDTO, ExhibitionInput } from "@/lib/types";
import { formatDateRange } from "@/lib/utils";

const emptyDraft = (): ExhibitionInput => ({
  title: "",
  venue: "",
  address: "",
  description: "",
  startDate: null,
  endDate: null,
  openingTimes: "",
  info: "",
  featuredImageUrl: "",
  status: "upcoming",
});

function toDateInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

const STATUS: Record<string, string> = {
  upcoming: "bg-amber text-ink",
  current: "bg-brand text-white",
  past: "bg-line text-ink-muted",
};

export default function ExhibitionsManager({ initial }: { initial: ExhibitionDTO[] }) {
  const [items, setItems] = useState(initial);
  const [editor, setEditor] = useState<{ mode: "new" } | { mode: "edit"; id: number } | null>(null);
  const [draft, setDraft] = useState<ExhibitionInput>(emptyDraft());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openNew() {
    setDraft(emptyDraft());
    setError(null);
    setEditor({ mode: "new" });
  }

  function openEdit(e: ExhibitionDTO) {
    setDraft({
      title: e.title,
      venue: e.venue,
      address: e.address,
      description: e.description,
      startDate: toDateInput(e.startDate),
      endDate: toDateInput(e.endDate),
      openingTimes: e.openingTimes,
      info: e.info,
      featuredImageUrl: e.featuredImageUrl ?? "",
      status: e.status,
    });
    setError(null);
    setEditor({ mode: "edit", id: e.id });
  }

  function close() {
    setEditor(null);
    setError(null);
  }

  function patch<K extends keyof ExhibitionInput>(key: K, value: ExhibitionInput[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  async function save() {
    if (!draft.title.trim()) {
      setError("A title is required.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (editor?.mode === "new") {
        const created = await createExhibition(draft);
        setItems((list) => [...list, created]);
      } else if (editor?.mode === "edit") {
        const updated = await updateExhibition(editor.id, draft);
        setItems((list) => list.map((x) => (x.id === updated.id ? updated : x)));
      }
      close();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(e: ExhibitionDTO) {
    if (!window.confirm(`Delete “${e.title}”?`)) return;
    await deleteExhibition(e.id);
    setItems((list) => list.filter((x) => x.id !== e.id));
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">Exhibitions &amp; events</h1>
          <p className="mt-1 text-ink-soft">Current and future show dates</p>
        </div>
        <Button variant="brand" onClick={openNew}>
          <Plus className="h-4 w-4" /> Add event
        </Button>
      </div>

      <div className="mt-6 space-y-3">
        {items.length === 0 && (
          <p className="rounded-2xl border border-line bg-card p-8 text-center text-ink-soft">
            No events yet.
          </p>
        )}
        {items.map((e) => (
          <div key={e.id} className="flex items-center gap-4 rounded-2xl border border-line bg-card p-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${STATUS[e.status] ?? STATUS.upcoming}`}>
                  {e.status}
                </span>
                <p className="font-display text-lg font-bold text-ink">{e.title}</p>
              </div>
              <p className="mt-1 text-sm text-ink-soft">
                {e.venue}
                {e.startDate || e.endDate ? ` · ${formatDateRange(e.startDate, e.endDate)}` : ""}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <Button variant="ghost" onClick={() => openEdit(e)} aria-label={`Edit ${e.title}`}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button variant="ghost" onClick={() => remove(e)} aria-label={`Delete ${e.title}`}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {editor && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/60 p-4 sm:p-8" onClick={close}>
          <Card className="w-full max-w-2xl rounded-3xl p-6">
            <div onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold">
                  {editor.mode === "new" ? "Add an event" : "Edit event"}
                </h2>
                <Button variant="ghost" onClick={close} aria-label="Close">
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <div className="mt-6 grid gap-4">
                {error && <ErrorNote>{error}</ErrorNote>}

                <Field label="Title">
                  <TextInput value={draft.title} onChange={(e) => patch("title", e.target.value)} placeholder="e.g. A City in Frames — public exhibition" />
                </Field>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Venue">
                    <TextInput value={draft.venue} onChange={(e) => patch("venue", e.target.value)} placeholder="e.g. City Hall" />
                  </Field>
                  <Field label="Address">
                    <TextInput value={draft.address} onChange={(e) => patch("address", e.target.value)} placeholder="Street, Bradford" />
                  </Field>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <Field label="Start date">
                    <TextInput type="date" value={draft.startDate ?? ""} onChange={(e) => patch("startDate", e.target.value || null)} />
                  </Field>
                  <Field label="End date">
                    <TextInput type="date" value={draft.endDate ?? ""} onChange={(e) => patch("endDate", e.target.value || null)} />
                  </Field>
                  <Field label="Status">
                    <Select value={draft.status} onChange={(e) => patch("status", e.target.value)}>
                      <option value="upcoming">Upcoming</option>
                      <option value="current">Now showing</option>
                      <option value="past">Past</option>
                    </Select>
                  </Field>
                </div>

                <Field label="Opening times">
                  <TextInput value={draft.openingTimes} onChange={(e) => patch("openingTimes", e.target.value)} placeholder="e.g. Mon–Sat, 10am–5pm · Free entry" />
                </Field>

                <Field label="Description">
                  <TextArea value={draft.description} onChange={(e) => patch("description", e.target.value)} placeholder="What visitors can expect…" />
                </Field>

                <Field label="Attending information" hint="Directions, accessibility, booking — anything useful.">
                  <TextArea value={draft.info} onChange={(e) => patch("info", e.target.value)} className="min-h-20" />
                </Field>

                <Field label="Featured image URL">
                  <TextInput value={draft.featuredImageUrl} onChange={(e) => patch("featuredImageUrl", e.target.value)} placeholder="https://…" />
                </Field>

                <div className="flex justify-end gap-2 border-t border-line pt-4">
                  <Button variant="outline" onClick={close}>Cancel</Button>
                  <Button variant="brand" onClick={save} disabled={saving}>
                    {saving ? "Saving…" : "Save event"}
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
