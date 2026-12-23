import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Pencil, Plus, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { deleteEducation, upsertEducation } from '@/lib/portfolioService';
import type { EducationItem } from '@/types/portfolio';

interface EducationPanelProps {
  education: EducationItem[];
  profileId: string | null;
  onRefresh: () => Promise<void>;
}

const emptyForm = (profileId: string | null, nextOrder: number) => ({
  id: undefined as string | undefined,
  profile_id: profileId,
  degree: '',
  institution: '',
  location: 'Nigeria',
  graduation_date: '',
  description: '',
  is_published: true,
  display_order: nextOrder,
});

export function EducationPanel({ education, profileId, onRefresh }: EducationPanelProps) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(() => emptyForm(profileId, education.length + 1));
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<EducationItem | null>(null);

  const openNew = () => {
    setForm(emptyForm(profileId, education.length + 1));
    setEditing(true);
    setFeedback(null);
  };

  const openEdit = (item: EducationItem) => {
    setForm({
      id: item.id,
      profile_id: item.profile_id ?? profileId,
      degree: item.degree,
      institution: item.institution,
      location: item.location,
      graduation_date: item.graduation_date,
      description: item.description,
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
      await upsertEducation({
        ...(form.id ? { id: form.id } : {}),
        profile_id: form.profile_id,
        degree: form.degree.trim(),
        institution: form.institution.trim(),
        location: form.location.trim(),
        graduation_date: form.graduation_date.trim(),
        description: form.description.trim(),
        is_published: form.is_published,
        display_order: Number(form.display_order) || 0,
      });
      await onRefresh();
      setEditing(false);
      setFeedback({ type: 'success', text: 'Education entry saved to Supabase.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save education.',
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
      await deleteEducation(deleteTarget.id);
      await onRefresh();
      setFeedback({ type: 'success', text: 'Education entry deleted.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to delete education.',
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
          <h2 className="font-display text-2xl font-bold text-[#111111]">Education</h2>
          <p className="mt-1 text-sm text-[#666666]">Manage academic degrees and institutions.</p>
        </div>
        {!editing && (
          <button
            type="button"
            onClick={openNew}
            className="focus-on-dark inline-flex min-h-11 items-center gap-2 bg-[#111111] px-4 py-2.5 text-sm font-medium text-white"
          >
            <Plus className="h-4 w-4 text-[#8CCFFF]" aria-hidden="true" />
            <span>Add Education</span>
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
        <form onSubmit={handleSave} className="space-y-5 border border-[#E4E6E9] bg-white p-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="edu-degree" className="mb-1.5 block text-sm font-medium text-[#111111]">
                Qualification / Degree *
              </label>
              <input
                id="edu-degree"
                required
                value={form.degree}
                onChange={(e) => setForm((p) => ({ ...p, degree: e.target.value }))}
                className="editorial-input"
              />
            </div>
            <div>
              <label htmlFor="edu-inst" className="mb-1.5 block text-sm font-medium text-[#111111]">
                Institution *
              </label>
              <input
                id="edu-inst"
                required
                value={form.institution}
                onChange={(e) => setForm((p) => ({ ...p, institution: e.target.value }))}
                className="editorial-input"
              />
            </div>
            <div>
              <label htmlFor="edu-date" className="mb-1.5 block text-sm font-medium text-[#111111]">
                Graduation Date *
              </label>
              <input
                id="edu-date"
                required
                value={form.graduation_date}
                onChange={(e) => setForm((p) => ({ ...p, graduation_date: e.target.value }))}
                className="editorial-input"
                placeholder="September 2022"
              />
            </div>
            <div>
              <label htmlFor="edu-loc" className="mb-1.5 block text-sm font-medium text-[#111111]">
                Location
              </label>
              <input
                id="edu-loc"
                value={form.location}
                onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                className="editorial-input"
              />
            </div>
            <div>
              <label htmlFor="edu-order" className="mb-1.5 block text-sm font-medium text-[#111111]">
                Display Order
              </label>
              <input
                id="edu-order"
                type="number"
                value={form.display_order}
                onChange={(e) => setForm((p) => ({ ...p, display_order: Number(e.target.value) }))}
                className="editorial-input"
              />
            </div>
          </div>
          <div>
            <label htmlFor="edu-desc" className="mb-1.5 block text-sm font-medium text-[#111111]">
              Description
            </label>
            <textarea
              id="edu-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="editorial-input"
            />
          </div>
          <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#111111]">
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) => setForm((p) => ({ ...p, is_published: e.target.checked }))}
              className="h-4 w-4 accent-[#111111]"
            />
            Published on public portfolio
          </label>
          <div className="flex gap-3">
            <button type="submit" disabled={saving} className="focus-on-dark min-h-11 bg-[#111111] px-6 py-2.5 text-sm font-medium text-white">
              {saving ? 'Saving…' : 'Save Education'}
            </button>
            <button type="button" onClick={() => setEditing(false)} className="min-h-11 border border-[#C9CDD3] bg-white px-5 py-2.5 text-sm font-medium text-[#111111]">
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="divide-y divide-[#E4E6E9] border border-[#E4E6E9] bg-white">
          {education.length === 0 ? (
            <p className="p-6 text-sm text-[#666666]">
              No education entries yet. Click &ldquo;Add Education&rdquo; to create one.
            </p>
          ) : (
            education.map((edu) => (
              <div key={edu.id} className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-display text-base font-bold text-[#111111]">{edu.degree}</h3>
                  <p className="mt-1 text-xs text-[#666666]">
                    {edu.institution} · {edu.graduation_date}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(edu)}
                    aria-label={`Edit ${edu.degree}`}
                    className="inline-flex min-h-10 items-center gap-1.5 border border-[#E4E6E9] px-3.5 py-2 text-xs font-medium text-[#111111] hover:border-[#111111]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(edu)}
                    aria-label={`Delete ${edu.degree}`}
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
        title="Delete education record?"
        description="This permanently removes the education entry from Supabase."
        confirmLabel="Delete"
        isBusy={saving}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
