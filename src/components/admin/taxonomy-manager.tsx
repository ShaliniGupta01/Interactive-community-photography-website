"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import {
  Button,
  Card,
  ErrorNote,
  Field,
  TextArea,
  TextInput,
} from "@/components/admin/forms";
import {
  createNeighbourhood,
  createTheme,
  deleteNeighbourhood,
  deleteTheme,
  updateNeighbourhood,
  updateTheme,
} from "@/lib/actions";
import type { NeighbourhoodDTO, ThemeDTO } from "@/lib/types";

type ThemeDraft = { name: string; description: string; color: string };
type AreaDraft = { name: string; description: string };

export default function TaxonomyManager({
  themes: initialThemes,
  neighbourhoods: initialAreas,
}: {
  themes: ThemeDTO[];
  neighbourhoods: NeighbourhoodDTO[];
}) {
  const [themes, setThemes] = useState(initialThemes);
  const [areas, setAreas] = useState(initialAreas);

  const [themeEditor, setThemeEditor] = useState<{ id: number } | "new" | null>(null);
  const [themeDraft, setThemeDraft] = useState<ThemeDraft>({ name: "", description: "", color: "#d6104f" });
  const [areaEditor, setAreaEditor] = useState<{ id: number } | "new" | null>(null);
  const [areaDraft, setAreaDraft] = useState<AreaDraft>({ name: "", description: "" });
  const [error, setError] = useState<string | null>(null);

  /* ------------------------------ themes ------------------------------ */
  async function saveTheme() {
    if (!themeDraft.name.trim()) return setError("A theme name is required.");
    setError(null);
    if (themeEditor === "new") {
      const created = await createTheme(themeDraft);
      setThemes((list) => [...list, created]);
    } else if (themeEditor) {
      const updated = await updateTheme(themeEditor.id, themeDraft);
      setThemes((list) => list.map((t) => (t.id === updated.id ? updated : t)));
    }
    setThemeEditor(null);
  }

  async function removeTheme(t: ThemeDTO) {
    if (!window.confirm(`Delete the “${t.name}” theme? Photographs keep their images but lose this theme.`)) return;
    await deleteTheme(t.id);
    setThemes((list) => list.filter((x) => x.id !== t.id));
  }

  /* --------------------------- neighbourhoods ------------------------- */
  async function saveArea() {
    if (!areaDraft.name.trim()) return setError("An area name is required.");
    setError(null);
    if (areaEditor === "new") {
      const created = await createNeighbourhood(areaDraft);
      setAreas((list) => [...list, created]);
    } else if (areaEditor) {
      const updated = await updateNeighbourhood(areaEditor.id, areaDraft);
      setAreas((list) => list.map((a) => (a.id === updated.id ? updated : a)));
    }
    setAreaEditor(null);
  }

  async function removeArea(a: NeighbourhoodDTO) {
    if (!window.confirm(`Delete “${a.name}”?`)) return;
    await deleteNeighbourhood(a.id);
    setAreas((list) => list.filter((x) => x.id !== a.id));
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Themes &amp; areas</h1>
      <p className="mt-1 max-w-xl text-ink-soft">
        These power the filters in the gallery. Keep the names short and friendly.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        {/* Themes */}
        <section>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Themes</h2>
            <Button
              variant="outline"
              onClick={() => {
                setThemeDraft({ name: "", description: "", color: "#d6104f" });
                setThemeEditor("new");
              }}
            >
              <Plus className="h-4 w-4" /> Add
            </Button>
          </div>
          <div className="mt-4 space-y-2">
            {themes.map((t) => (
              <div key={t.id} className="flex items-center gap-3 rounded-xl border border-line bg-card p-3">
                <span className="h-4 w-4 shrink-0 rounded-full" style={{ backgroundColor: t.color }} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-ink">{t.name}</p>
                  {t.description && <p className="truncate text-xs text-ink-soft">{t.description}</p>}
                </div>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setThemeDraft({ name: t.name, description: t.description, color: t.color });
                    setThemeEditor({ id: t.id });
                  }}
                  aria-label={`Edit ${t.name}`}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" onClick={() => removeTheme(t)} aria-label={`Delete ${t.name}`}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </section>

        {/* Areas */}
        <section>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Neighbourhoods</h2>
            <Button
              variant="outline"
              onClick={() => {
                setAreaDraft({ name: "", description: "" });
                setAreaEditor("new");
              }}
            >
              <Plus className="h-4 w-4" /> Add
            </Button>
          </div>
          <div className="mt-4 space-y-2">
            {areas.map((a) => (
              <div key={a.id} className="flex items-center gap-3 rounded-xl border border-line bg-card p-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-ink">{a.name}</p>
                  {a.description && <p className="truncate text-xs text-ink-soft">{a.description}</p>}
                </div>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setAreaDraft({ name: a.name, description: a.description });
                    setAreaEditor({ id: a.id });
                  }}
                  aria-label={`Edit ${a.name}`}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" onClick={() => removeArea(a)} aria-label={`Delete ${a.name}`}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Theme editor modal */}
      {themeEditor && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/60 p-4 sm:p-8" onClick={() => setThemeEditor(null)}>
          <Card className="w-full max-w-md rounded-3xl p-6">
            <div onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold">{themeEditor === "new" ? "Add a theme" : "Edit theme"}</h2>
                <Button variant="ghost" onClick={() => setThemeEditor(null)} aria-label="Close">
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <div className="mt-5 grid gap-4">
                {error && <ErrorNote>{error}</ErrorNote>}
                <Field label="Name">
                  <TextInput value={themeDraft.name} onChange={(e) => setThemeDraft((d) => ({ ...d, name: e.target.value }))} placeholder="e.g. Our Streets" />
                </Field>
                <Field label="Description">
                  <TextArea value={themeDraft.description} onChange={(e) => setThemeDraft((d) => ({ ...d, description: e.target.value }))} className="min-h-20" />
                </Field>
                <Field label="Accent colour">
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={themeDraft.color}
                      onChange={(e) => setThemeDraft((d) => ({ ...d, color: e.target.value }))}
                      className="h-11 w-14 cursor-pointer rounded-lg border border-line bg-card p-1"
                      aria-label="Pick a colour"
                    />
                    <TextInput value={themeDraft.color} onChange={(e) => setThemeDraft((d) => ({ ...d, color: e.target.value }))} />
                  </div>
                </Field>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setThemeEditor(null)}>Cancel</Button>
                  <Button variant="brand" onClick={saveTheme}>Save</Button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Area editor modal */}
      {areaEditor && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/60 p-4 sm:p-8" onClick={() => setAreaEditor(null)}>
          <Card className="w-full max-w-md rounded-3xl p-6">
            <div onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold">{areaEditor === "new" ? "Add a neighbourhood" : "Edit neighbourhood"}</h2>
                <Button variant="ghost" onClick={() => setAreaEditor(null)} aria-label="Close">
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <div className="mt-5 grid gap-4">
                {error && <ErrorNote>{error}</ErrorNote>}
                <Field label="Name">
                  <TextInput value={areaDraft.name} onChange={(e) => setAreaDraft((d) => ({ ...d, name: e.target.value }))} placeholder="e.g. Little Germany" />
                </Field>
                <Field label="Description">
                  <TextArea value={areaDraft.description} onChange={(e) => setAreaDraft((d) => ({ ...d, description: e.target.value }))} className="min-h-20" />
                </Field>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setAreaEditor(null)}>Cancel</Button>
                  <Button variant="brand" onClick={saveArea}>Save</Button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
