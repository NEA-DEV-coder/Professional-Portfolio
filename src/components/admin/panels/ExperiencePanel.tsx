import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Pencil, Plus, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { deleteExperience, upsertExperience } from '@/lib/portfolioService';
import type { Experience } from '@/types/portfolio';

interface ExperiencePanelProps {
  experiences: Experience[];
  profileId: string | null;
  onRefresh: () => Promise<void>;
}

const emptyForm = (profileId: string | null, nextOrder: number) => ({
  id: undefined as string | undefined,
  profile_id: profileId,
  company: '',
  role: '',
  location: 'Nigeria',
  employment_type: 'Full-time',
  start_date: '',
  end_date: '',
  is_current: false,
  summary: '',
  responsibilities_text: '',
  is_published: true,
  display_order: nextOrder,
});

export function ExperiencePanel({ experiences, profileId, onRefresh }: ExperiencePanelProps) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(() => emptyForm(profileId, experiences.length + 1));
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<Experience | null>(null);

  const openNew = () => {
    setForm(emptyForm(profileId, experiences.length + 1));
    setEditing(true);
    setFeedback(null);
  };

  const openEdit = (item: Experience) => {
    setForm({
      id: item.id,
      profile_id: item.profile_id ?? profileId,
      company: item.company,
      role: item.role,
      location: item.location,
      employment_type: item.employment_type,
      start_date: item.start_date,
      end_date: item.end_date || '',
      is_current: item.is_current,
      summary: item.summary,
      responsibilities_text: item.responsibilities.join('\n'),
      is_published: item.is_published,
      display_order: item.display_order,
    });
    setEditing(true);
    setFeedback(null);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await upsertExperience({
        ...(form.id ? { id: form.id } : {}),
        profile_id: form.profile_id,
        company: form.company.trim(),
        role: form.role.trim(),
        location: form.location.trim() || 'Nigeria',
        employment_type: form.employment_type.trim() || 'Full-time',
        start_date: form.start_date.trim(),
        end_date: form.is_current ? 'Present' : form.end_date.trim() || null,
        is_current: form.is_current,
        summary: form.summary.trim(),
        responsibilities: form.responsibilities_text
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        is_published: form.is_published,
        display_order: Number(form.display_order) || 0,
      });
      await onRefresh();
      setEditing(false);
      setFeedback({ type: 'success', text: `Saved experience at "${form.company.trim()}".` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save experience.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    setFeedback(null);
    try {
      await deleteExperience(deleteTarget.id);
      await onRefresh();
      setFeedback({ type: 'success', text: `Deleted experience at ${deleteTarget.company}.` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to delete experience.',
      });
    } finally {
      setSaving(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E6E9] pb-5">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#111111]">Experience</h2>
          <p className="mt-1 text-sm text-[#666666]">
            Manage work history, roles, dates, ordering, and responsibilities.
          </p>
        </div>
        {!editing && (
          <button
            type="button"
            onClick={openNew}
            className="focus-on-dark inline-flex min-h-11 items-center gap-2 bg-[#111111] px-4 py-2.5 text-sm font-medium text-white"
          >
            <Plus className="h-4 w-4 text-[#8CCFFF]" aria-hidden="true" />
            <span>Add Experience</span>
          </button>
        )}
      </div>

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className={`flex items-start gap-2.5 border border-[#111111] px-4 py-3 text-sm text-[#111111] ${
            feedback.type === 'success' ? 'bg-[#8CCFFF]/25' : 'bg-[#F5F6F7]'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {editing ? (
        <form onSubmit={handleSave} className="space-y-5 border border-[#E4E6E9] bg-white p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="exp-company" className="mb-1.5 block text-sm font-medium text-[#111111]">
                Company *
              </label>
              <input
                id="exp-company"
                required
                value={form.company}
                onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))}
                className="editorial-input"
              />
            </div>
            <div>
              <label htmlFor="exp-role" className="mb-1.5 block text-sm font-medium text-[#111111]">
                Role / Position *
              </label>
              <input
                id="exp-role"
                required
                value={form.role}
                onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                className="editorial-input"
              />
            </div>
            <div>
              <label htmlFor="exp-start" className="mb-1.5 block text-sm font-medium text-[#111111]">
                Start Date *
              </label>
              <input
                id="exp-start"
                required
                value={form.start_date}
                onChange={(e) => setForm((p) => ({ ...p, start_date: e.target.value }))}
                className="editorial-input"
                placeholder="January 2023"
              />
            </div>
            <div>
              <label htmlFor="exp-end" className="mb-1.5 block text-sm font-medium text-[#111111]">
                End Date
              </label>
              <input
                id="exp-end"
                disabled={form.is_current}
                value={form.is_current ? 'Present' : form.end_date}
                onChange={(e) => setForm((p) => ({ ...p, end_date: e.target.value }))}
                className="editorial-input disabled:bg-[#F5F6F7]"
              />
            </div>
            <div>
              <label htmlFor="exp-location" className="mb-1.5 block text-sm font-medium text-[#111111]">
                Location
              </label>
              <input
                id="exp-location"
                value={form.location}
                onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                className="editorial-input"
              />
            </div>
            <div>
              <label htmlFor="exp-type" className="mb-1.5 block text-sm font-medium text-[#111111]">
                Employment Type
              </label>
              <input
                id="exp-type"
                value={form.employment_type}
                onChange={(e) => setForm((p) => ({ ...p, employment_type: e.target.value }))}
                className="editorial-input"
              />
            </div>
            <div>
              <label htmlFor="exp-order" className="mb-1.5 block text-sm font-medium text-[#111111]">
                Display Order
              </label>
              <input
                id="exp-order"
                type="number"
                value={form.display_order}
                onChange={(e) => setForm((p) => ({ ...p, display_order: Number(e.target.value) }))}
                className="editorial-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="exp-summary" className="mb-1.5 block text-sm font-medium text-[#111111]">
              Role Summary
            </label>
            <textarea
              id="exp-summary"
              rows={2}
              value={form.summary}
              onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
              className="editorial-input"
            />
          </div>

          <div>
            <label htmlFor="exp-resp" className="mb-1.5 block text-sm font-medium text-[#111111]">
              Responsibilities (one per line)
            </label>
            <textarea
              id="exp-resp"
              rows={6}
              value={form.responsibilities_text}
              onChange={(e) => setForm((p) => ({ ...p, responsibilities_text: e.target.value }))}
              className="editorial-input"
            />
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#111111]">
              <input
                type="checkbox"
                checked={form.is_current}
                onChange={(e) => setForm((p) => ({ ...p, is_current: e.target.checked }))}
                className="h-4 w-4 accent-[#111111]"
              />
              Currently working here
            </label>
            <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#111111]">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => setForm((p) => ({ ...p, is_published: e.target.checked }))}
                className="h-4 w-4 accent-[#111111]"
              />
              Published
            </label>
          </div>

          <div className="flex flex-wrap gap-3 border-t border-[#E4E6E9] pt-5">
            <button
              type="submit"
              disabled={saving}
              className="focus-on-dark min-h-11 bg-[#111111] px-6 py-2.5 text-sm font-medium text-white"
            >
              {saving ? 'Saving…' : 'Save Experience'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="min-h-11 border border-[#C9CDD3] bg-white px-5 py-2.5 text-sm font-medium text-[#111111]"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="divide-y divide-[#E4E6E9] border border-[#E4E6E9] bg-white">
          {experiences.length === 0 ? (
            <p className="p-6 text-sm text-[#666666]">
              No experience records yet. Click &ldquo;Add Experience&rdquo; to create one.
            </p>
          ) : (
            experiences.map((exp) => (
              <div
                key={exp.id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs text-[#666666]">#{exp.display_order}</span>
                    <h3 className="font-display text-base font-bold text-[#111111]">
                      {exp.role} — {exp.company}
                    </h3>
                    <span
                      className={`px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${
                        exp.is_published
                          ? 'bg-[#8CCFFF]/35 text-[#111111]'
                          : 'bg-[#F5F6F7] text-[#666666]'
                      }`}
                    >
                      {exp.is_published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-[#666666]">
                    {exp.start_date} — {exp.is_current ? 'Present' : exp.end_date} · {exp.responsibilities.length} responsibilities
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(exp)}
                    aria-label={`Edit ${exp.company}`}
                    className="inline-flex min-h-10 items-center gap-1.5 border border-[#E4E6E9] px-3.5 py-2 text-xs font-medium text-[#111111] hover:border-[#111111]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(exp)}
                    aria-label={`Delete ${exp.company}`}
                    className="inline-flex min-h-10 items-center gap-1.5 border border-[#E4E6E9] px-3.5 py-2 text-xs font-medium text-[#666666] hover:border-[#111111] hover:text-[#111111]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.company || 'experience'}?`}
        description="This permanently removes this experience entry from Supabase."
        confirmLabel="Delete Experience"
        isBusy={saving}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
