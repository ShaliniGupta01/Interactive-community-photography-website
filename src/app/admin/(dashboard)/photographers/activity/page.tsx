import { Clock3, LogIn, UserPlus, Camera } from "lucide-react";
import { getPhotographerAuditSummary } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function PhotographerActivityPage() {
  const audit = await getPhotographerAuditSummary();

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Admin view</p>
          <h1 className="mt-2 font-display text-3xl font-bold">Photographer activity</h1>
        </div>
      </div>

      <div className="mt-6 space-y-5">
        {audit.length === 0 && (
          <div className="rounded-2xl border border-line bg-card p-8 text-center text-ink-soft">
            No photographer accounts have been created yet.
          </div>
        )}

        {audit.map((person) => (
          <div key={person.id} className="rounded-3xl border border-line bg-card p-5">
            <div className="flex flex-col gap-4 border-b border-line pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-display text-2xl font-bold">{person.name}</p>
                <p className="text-sm text-ink-soft">
                  {person.username} {person.area ? `· ${person.area}` : ""}
                </p>
              </div>

              <div className="grid gap-2 text-sm text-ink-soft sm:text-right">
                <span>Signed up: {person.signUpAt.toLocaleString()}</span>
                <span>Last login: {person.lastLoginAt ? person.lastLoginAt.toLocaleString() : "No login yet"}</span>
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl bg-cream p-4">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Profile</p>
                <p className="mt-2 font-semibold text-ink">{person.slug ? `/${person.slug}` : "No public profile"}</p>
              </div>
              <div className="rounded-2xl bg-cream p-4">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Recent activity</p>
                <p className="mt-2 font-display text-3xl font-bold text-ink">{person.activityCount}</p>
              </div>
              <div className="rounded-2xl bg-cream p-4">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Status</p>
                <p className="mt-2 font-semibold text-ink">{person.lastLoginAt ? "Active" : "Awaiting login"}</p>
              </div>
            </div>

            <div className="mt-5">
              <h2 className="font-display text-xl font-bold">Recent activity</h2>

              {person.recentActivities.length === 0 ? (
                <p className="mt-3 text-sm text-ink-soft">No account activity recorded yet.</p>
              ) : (
                <ul className="mt-3 space-y-3">
                  {person.recentActivities.map((event) => {
                    const icon =
                      event.action === "signup" ? <UserPlus className="h-4 w-4" /> :
                      event.action === "login" ? <LogIn className="h-4 w-4" /> :
                      event.action === "photo_uploaded" ? <Camera className="h-4 w-4" /> :
                      <Clock3 className="h-4 w-4" />;

                    return (
                      <li key={event.id} className="flex gap-3 rounded-2xl border border-line bg-paper p-3">
                        <div className="mt-0.5 rounded-full bg-brand-soft p-2 text-brand">{icon}</div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-semibold text-ink">{event.title}</p>
                            <time className="text-xs text-ink-muted">{event.createdAt.toLocaleString()}</time>
                          </div>
                          <p className="mt-1 text-sm text-ink-soft">{event.details}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
