import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Pencil, Plus, Trash2 } from 'lucide-react';
import { MediaUploader } from '@/components/admin/MediaUploader';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import {
  deleteCertification,
  deletePortfolioMedia,
  upsertCertification,
} from '@/lib/portfolioService';
import type { Certification } from '@/types/portfolio';

interface CertificationsPanelProps {
  certifications: Certification[];
  profileId: string | null;
  onRefresh: () => Promise<void>;
}

const emptyForm = (profileId: string | null, nextOrder: number) => ({
  id: undefined as string | undefined,
  profile_id: profileId,
  title: '',
  issuer: '',
  issue_date: '',
  credential_id: '',
  credential_url: '',
  image_url: null as string | null,
  is_published: true,
  display_order: nextOrder,
});

export function CertificationsPanel({
  certifications,
  profileId,
  onRefresh,
}: CertificationsPanelProps) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(() => emptyForm(profileId, certifications.length + 1));
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<Certification | null>(null);

  const openNew = () => {
    setForm(emptyForm(profileId, certifications.length + 1));
    setEditing(true);
    setFeedback(null);
  };

  const openEdit = (item: Certification) => {
    setForm({
      id: item.id,
      profile_id: item.profile_id ?? profileId,
      title: item.title,
      issuer: item.issuer,
      issue_date: item.issue_date,
      credential_id: item.credential_id || '',
      credential_url: item.credential_url || '',
      image_url: item.image_url,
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
      await upsertCertification({
        ...(form.id ? { id: form.id } : {}),
        profile_id: form.profile_id,
        title: form.title.trim(),
        issuer: form.issuer.trim(),
        issue_date: form.issue_date.trim(),
        credential_id: form.credential_id.trim() || null,
        credential_url: form.credential_url.trim() || null,
        image_url: form.image_url,
        is_published: form.is_published,
        display_order: Number(form.display_order) || 0,
      });
      await onRefresh();
      setEditing(false);
      setFeedback({ type: 'success', text: `Saved "${form.title.trim()}" to Supabase.` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save certification.',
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
      const assetUrl = deleteTarget.image_url;
      await deleteCertification(deleteTarget.id);
      if (assetUrl) {
        void deletePortfolioMedia(assetUrl).catch(() => {});
      }
      await onRefresh();
      setFeedback({ type: 'success', text: `Deleted "${deleteTarget.title}".` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to delete certification.',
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
          <h2 className="font-display text-2xl font-bold text-[#111111]">Certifications</h2>
          <p className="mt-1 text-sm text-[#666666]">
            Add verified professional certificates (images or PDFs) displayed on the portfolio.
          </p>
        </div>
        {!editing && (
          <button
            type="button"
            onClick={openNew}
            className="focus-on-dark inline-flex min-h-11 items-center gap-2 bg-[#111111] px-4 py-2.5 text-sm font-medium text-white"
          >
            <Plus className="h-4 w-4 text-[#8CCFFF]" aria-hidden="true" />
            <span>Add Certification</span>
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
              <label htmlFor="cert-title" className="mb-1.5 block text-sm font-medium text-[#111111]">
                Certification Title *
              </label>
              <input
                id="cert-title"
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className="editorial-input"
              />
            </div>
            <div>
              <label htmlFor="cert-issuer" className="mb-1.5 block text-sm font-medium text-[#111111]">
                Issuing Organization *
              </label>
              <input
                id="cert-issuer"
                required
                value={form.issuer}
                onChange={(e) => setForm((p) => ({ ...p, issuer: e.target.value }))}
                className="editorial-input"
              />
            </div>
            <div>
              <label htmlFor="cert-date" className="mb-1.5 block text-sm font-medium text-[#111111]">
                Issue Date *
              </label>
              <input
                id="cert-date"
                required
                value={form.issue_date}
                onChange={(e) => setForm((p) => ({ ...p, issue_date: e.target.value }))}
                className="editorial-input"
                placeholder="June 2025"
              />
            </div>
            <div>
              <label htmlFor="cert-id" className="mb-1.5 block text-sm font-medium text-[#111111]">
                Credential ID
              </label>
              <input
                id="cert-id"
                value={form.credential_id}
                onChange={(e) => setForm((p) => ({ ...p, credential_id: e.target.value }))}
                className="editorial-input"
              />
            </div>
            <div>
              <label htmlFor="cert-order" className="mb-1.5 block text-sm font-medium text-[#111111]">
                Display Order
              </label>
              <input
                id="cert-order"
                type="number"
                value={form.display_order}
                onChange={(e) => setForm((p) => ({ ...p, display_order: Number(e.target.value) }))}
                className="editorial-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="cert-url" className="mb-1.5 block text-sm font-medium text-[#111111]">
              Credential Verification URL
            </label>
            <input
              id="cert-url"
              type="url"
              spellCheck={false}
              value={form.credential_url}
              onChange={(e) => setForm((p) => ({ ...p, credential_url: e.target.value }))}
              className="editorial-input"
              placeholder="https://..."
            />
          </div>

          <MediaUploader
            label="Certificate Image or PDF (Optional)"
            folder="certifications"
            accept="image/png,image/jpeg,image/webp,image/avif,application/pdf"
            value={form.image_url}
            onChange={(url) => setForm((p) => ({ ...p, image_url: url }))}
            helperText="Supports PNG, JPEG, WebP, AVIF, or PDF (max 5 MB)."
          />

          <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#111111]">
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) => setForm((p) => ({ ...p, is_published: e.target.checked }))}
              className="h-4 w-4 accent-[#111111]"
            />
            Published on public portfolio
          </label>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving} className="focus-on-dark min-h-11 bg-[#111111] px-6 py-2.5 text-sm font-medium text-white">
              {saving ? 'Saving…' : 'Save Certification'}
            </button>
            <button type="button" onClick={() => setEditing(false)} className="min-h-11 border border-[#C9CDD3] bg-white px-5 py-2.5 text-sm font-medium text-[#111111]">
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="divide-y divide-[#E4E6E9] border border-[#E4E6E9] bg-white">
          {certifications.length === 0 ? (
            <p className="p-6 text-sm text-[#666666]">
              No certifications added yet. Click &ldquo;Add Certification&rdquo; to publish your first credential.
            </p>
          ) : (
            certifications.map((cert) => (
              <div key={cert.id} className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base font-bold text-[#111111]">{cert.title}</h3>
                    <span
                      className={`px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${
                        cert.is_published
                          ? 'bg-[#8CCFFF]/35 text-[#111111]'
                          : 'bg-[#F5F6F7] text-[#666666]'
                      }`}
                    >
                      {cert.is_published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#666666]">
                    {cert.issuer} · {cert.issue_date}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(cert)}
                    aria-label={`Edit ${cert.title}`}
                    className="inline-flex min-h-10 items-center gap-1.5 border border-[#E4E6E9] px-3.5 py-2 text-xs font-medium text-[#111111] hover:border-[#111111]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(cert)}
                    aria-label={`Delete ${cert.title}`}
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
        title={`Delete "${deleteTarget?.title || 'certification'}"?`}
        description="This permanently removes this certification and any uploaded certificate file from Supabase."
        confirmLabel="Delete"
        isBusy={saving}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
