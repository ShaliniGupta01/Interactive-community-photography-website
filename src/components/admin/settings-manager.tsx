"use client";

import { useState } from "react";
import { Button, Card, ErrorNote, Field, TextArea, TextInput } from "@/components/admin/forms";
import { changePasswordAction, saveSettings } from "@/lib/actions";

const FIELDS: { key: string; label: string; hint?: string; textarea?: boolean }[] = [
  { key: "contact_email", label: "Contact email", hint: "Shown in the footer and on the get-involved page." },
  { key: "documentary_url", label: "Documentary video URL", hint: "Paste a YouTube, Vimeo, MP4 or WebM link. If empty, visitors can watch the built-in project preview." },
  { key: "documentary_poster", label: "Film poster image URL" },
  { key: "film_runtime", label: "Film runtime", hint: "e.g. “15 minutes”" },
  { key: "film_description", label: "Film description", textarea: true },
  { key: "campaign_message", label: "Campaign message", textarea: true, hint: "The big statement used on the collection page." },
  { key: "instagram_url", label: "Instagram URL" },
  { key: "whatsapp_url", label: "WhatsApp URL", hint: "Use a link such as https://wa.me/447700900000" },
  { key: "facebook_url", label: "Facebook URL" },
  { key: "twitter_url", label: "X (Twitter) URL" },
];

export default function SettingsManager({ initial }: { initial: Record<string, string> }) {
  const [form, setForm] = useState<Record<string, string>>({ ...initial });
  const [saved, setSaved] = useState(false);

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pwMessage, setPwMessage] = useState<{ ok: boolean; text: string } | null>(null);

  function set(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    setSaved(false);
  }

  async function save() {
    await saveSettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  async function changePassword() {
    setPwMessage(null);
    if (next.length < 8) {
      setPwMessage({ ok: false, text: "New password must be at least 8 characters." });
      return;
    }
    if (next !== confirm) {
      setPwMessage({ ok: false, text: "The new passwords don't match." });
      return;
    }
    const result = await changePasswordAction({ current, next });
    if (result.ok) {
      setPwMessage({ ok: true, text: "Password updated." });
      setCurrent("");
      setNext("");
      setConfirm("");
    } else {
      setPwMessage({ ok: false, text: result.error ?? "Could not update the password." });
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      <div>
        <h1 className="font-display text-3xl font-bold">Site settings</h1>
        <p className="mt-1 text-ink-soft">
          Contact details, the community film and social links used across the site.
        </p>

        <Card className="mt-6">
          <div className="grid gap-4">
            {FIELDS.map((f) => (
              <Field key={f.key} label={f.label} hint={f.hint}>
                {f.textarea ? (
                  <TextArea
                    value={form[f.key] ?? ""}
                    onChange={(e) => set(f.key, e.target.value)}
                    className="min-h-24"
                  />
                ) : (
                  <TextInput value={form[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)} placeholder="https://…" />
                )}
              </Field>
            ))}
          </div>
          <div className="mt-5 flex items-center gap-3 border-t border-line pt-4">
            <Button variant="brand" onClick={save}>
              Save settings
            </Button>
            {saved && <p className="text-sm font-semibold text-teal-deep">Saved ✓</p>}
          </div>
        </Card>
      </div>

      <div>
        <h2 className="font-display text-xl font-bold">Change password</h2>
        <Card className="mt-4">
          <div className="grid gap-4">
            <Field label="Current password">
              <TextInput type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" />
            </Field>
            <Field label="New password" hint="At least 8 characters.">
              <TextInput type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" />
            </Field>
            <Field label="Confirm new password">
              <TextInput type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
            </Field>
            {pwMessage && (
              pwMessage.ok ? (
                <p className="rounded-xl bg-teal-soft px-3 py-2 text-sm font-medium text-teal-deep">{pwMessage.text}</p>
              ) : (
                <ErrorNote>{pwMessage.text}</ErrorNote>
              )
            )}
            <Button variant="ink" onClick={changePassword}>
              Update password
            </Button>
          </div>
        </Card>

        <p className="mt-4 text-xs leading-relaxed text-ink-muted">
          Settings apply to the whole site. Changes appear as soon as they&apos;re saved.
        </p>
      </div>
    </div>
  );
}
