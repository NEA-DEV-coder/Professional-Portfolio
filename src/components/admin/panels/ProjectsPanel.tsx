import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { MediaUploader } from '@/components/admin/MediaUploader';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import {
  deletePortfolioMedia,
  deleteProject,
  patchProject,
  upsertProject,
} from '@/lib/portfolioService';
import type { Project } from '@/types/portfolio';

interface ProjectsPanelProps {
  projects: Project[];
  profileId: string | null;
  onRefresh: () => Promise<void>;
}

const slugify = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const emptyForm = (profileId: string | null, nextOrder: number) => ({
  id: undefined as string | undefined,
  profile_id: profileId,
  title: '',
  slug: '',
  category: '',
  short_description: '',
  full_description: '',
  problem_statement: '',
  solution_approach: '',
  key_features_text: '',
  tech_stack_text: '',
  role: 'Frontend Developer',
  year: 'Selected Work',
  cover_image_url: null as string | null,
  cover_image_alt: '',
  live_url: '',
  github_url: '',
  is_featured: true,
  is_published: true,
  display_order: nextOrder,
});

export function ProjectsPanel({ projects, profileId, onRefresh }: ProjectsPanelProps) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(() => emptyForm(profileId, projects.length + 1));
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  const openNew = () => {
    setForm(emptyForm(profileId, projects.length + 1));
    setEditing(true);
    setFeedback(null);
  };

  const openEdit = (project: Project) => {
    setForm({
      id: project.id,
      profile_id: project.profile_id ?? profileId,
      title: project.title,
      slug: project.slug,
      category: project.category,
      short_description: project.short_description,
      full_description: project.full_description,
      problem_statement: project.problem_statement,
      solution_approach: project.solution_approach,
      key_features_text: project.key_features.join('\n'),
      tech_stack_text: project.tech_stack.join(', '),
      role: project.role,
      year: project.year,
      cover_image_url: project.cover_image_url,
      cover_image_alt: project.cover_image_alt || '',
      live_url: project.live_url || '',
      github_url: project.github_url || '',
      is_featured: project.is_featured,
      is_published: project.is_published,
      display_order: project.display_order,
    });
    setEditing(true);
    setFeedback(null);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await upsertProject({
        ...(form.id ? { id: form.id } : {}),
        profile_id: form.profile_id,
        title: form.title.trim(),
        slug: (form.slug.trim() || slugify(form.title)).toLowerCase(),
        category: form.category.trim(),
        short_description: form.short_description.trim(),
        full_description: form.full_description.trim(),
        problem_statement: form.problem_statement.trim(),
        solution_approach: form.solution_approach.trim(),
        key_features: form.key_features_text
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        tech_stack: form.tech_stack_text
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        role: form.role.trim() || 'Frontend Developer',
        year: form.year.trim(),
        cover_image_url: form.cover_image_url,
        cover_image_alt: form.cover_image_alt.trim() || `${form.title.trim()} preview`,
        gallery_images: [],
        live_url: form.live_url.trim() || null,
        github_url: form.github_url.trim() || null,
        is_featured: form.is_featured,
        is_published: form.is_published,
        display_order: Number(form.display_order) || 0,
      });
      await onRefresh();
      setEditing(false);
      setFeedback({ type: 'success', text: `Saved "${form.title.trim()}" to Supabase.` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save project.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (project: Project) => {
    setSaving(true);
    setFeedback(null);
    try {
      await patchProject(project.id, { is_published: !project.is_published });
      await onRefresh();
      setFeedback({
        type: 'success',
        text: `"${project.title}" is now ${project.is_published ? 'unpublished (draft)' : 'published'}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to update publish status.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReorder = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= projects.length) return;
    const current = projects[index];
    const swap = projects[targetIndex];

    setSaving(true);
    setFeedback(null);
    try {
      const currentOrder = current.display_order;
      const swapOrder =
        swap.display_order === currentOrder ? currentOrder + direction : swap.display_order;
      await Promise.all([
        patchProject(current.id, { display_order: swapOrder }),
        patchProject(swap.id, { display_order: currentOrder }),
      ]);
      await onRefresh();
      setFeedback({ type: 'success', text: `Updated display order for "${current.title}".` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to reorder projects.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    setFeedback(null);
    try {
      const coverUrl = deleteTarget.cover_image_url;
      await deleteProject(deleteTarget.id);
      if (coverUrl) {
        void deletePortfolioMedia(coverUrl).catch(() => {});
      }
      await onRefresh();
      setFeedback({ type: 'success', text: `Deleted "${deleteTarget.title}".` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to delete project.',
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
          <h2 className="font-display text-2xl font-bold text-[#111111]">Projects</h2>
          <p className="mt-1 text-sm text-[#666666]">
            Create, edit, publish, reorder, and upload screenshots for portfolio case studies.
          </p>
        </div>
        {!editing && (
          <button
            type="button"
            onClick={openNew}
            className="focus-on-dark inline-flex min-h-11 items-center gap-2 bg-[#111111] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#111111]/90"
          >
            <Plus className="h-4 w-4 text-[#8CCFFF]" aria-hidden="true" />
            <span>Add Project</span>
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
          <div className="flex items-center justify-between border-b border-[#E4E6E9] pb-4">
            <h3 className="font-display text-lg font-bold text-[#111111]">
              {form.id ? 'Edit Project' : 'New Project'}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="text-xs font-medium text-[#666666] hover:text-[#111111]"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="proj-title" className="mb-1.5 block text-sm font-medium text-[#111111]">
                Project Name *
              </label>
              <input
                id="proj-title"
                required
                value={form.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    title,
                    slug: prev.id ? prev.slug : slugify(title),
                  }));
                }}
                className="editorial-input"
              />
            </div>

            <div>
              <label htmlFor="proj-slug" className="mb-1.5 block text-sm font-medium text-[#111111]">
                URL Slug *
              </label>
              <input
                id="proj-slug"
                required
                spellCheck={false}
                value={form.slug}
                onChange={(e) => setForm((p) => ({ ...p, slug: slugify(e.target.value) }))}
                className="editorial-input font-mono text-sm"
              />
            </div>

            <div>
              <label htmlFor="proj-category" className="mb-1.5 block text-sm font-medium text-[#111111]">
                Category *
              </label>
              <input
                id="proj-category"
                required
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="editorial-input"
                placeholder="Real Estate Technology"
              />
            </div>

            <div>
              <label htmlFor="proj-role" className="mb-1.5 block text-sm font-medium text-[#111111]">
                Role
              </label>
              <input
                id="proj-role"
                value={form.role}
                onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                className="editorial-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="proj-short" className="mb-1.5 block text-sm font-medium text-[#111111]">
              Short Description *
            </label>
            <textarea
              id="proj-short"
              required
              rows={2}
              value={form.short_description}
              onChange={(e) => setForm((p) => ({ ...p, short_description: e.target.value }))}
              className="editorial-input"
            />
          </div>

          <div>
            <label htmlFor="proj-full" className="mb-1.5 block text-sm font-medium text-[#111111]">
              Detailed Overview
            </label>
            <textarea
              id="proj-full"
              rows={3}
              value={form.full_description}
              onChange={(e) => setForm((p) => ({ ...p, full_description: e.target.value }))}
              className="editorial-input"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="proj-problem" className="mb-1.5 block text-sm font-medium text-[#111111]">
                Challenge / Problem Statement
              </label>
              <textarea
                id="proj-problem"
                rows={3}
                value={form.problem_statement}
                onChange={(e) => setForm((p) => ({ ...p, problem_statement: e.target.value }))}
                className="editorial-input"
              />
            </div>

            <div>
              <label htmlFor="proj-solution" className="mb-1.5 block text-sm font-medium text-[#111111]">
                Engineering Approach
              </label>
              <textarea
                id="proj-solution"
                rows={3}
                value={form.solution_approach}
                onChange={(e) => setForm((p) => ({ ...p, solution_approach: e.target.value }))}
                className="editorial-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="proj-stack" className="mb-1.5 block text-sm font-medium text-[#111111]">
                Technologies (comma-separated)
              </label>
              <input
                id="proj-stack"
                value={form.tech_stack_text}
                onChange={(e) => setForm((p) => ({ ...p, tech_stack_text: e.target.value }))}
                className="editorial-input"
                placeholder="React, TypeScript, Tailwind CSS, Supabase"
              />
            </div>

            <div>
              <label htmlFor="proj-order" className="mb-1.5 block text-sm font-medium text-[#111111]">
                Display Order
              </label>
              <input
                id="proj-order"
                type="number"
                value={form.display_order}
                onChange={(e) => setForm((p) => ({ ...p, display_order: Number(e.target.value) }))}
                className="editorial-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="proj-features" className="mb-1.5 block text-sm font-medium text-[#111111]">
              Key Capabilities (one per line)
            </label>
            <textarea
              id="proj-features"
              rows={4}
              value={form.key_features_text}
              onChange={(e) => setForm((p) => ({ ...p, key_features_text: e.target.value }))}
              className="editorial-input"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="proj-live" className="mb-1.5 block text-sm font-medium text-[#111111]">
                Live Project URL
              </label>
              <input
                id="proj-live"
                type="url"
                spellCheck={false}
                value={form.live_url}
                onChange={(e) => setForm((p) => ({ ...p, live_url: e.target.value }))}
                className="editorial-input"
                placeholder="https://..."
              />
            </div>

            <div>
              <label htmlFor="proj-github" className="mb-1.5 block text-sm font-medium text-[#111111]">
                GitHub Repository URL
              </label>
              <input
                id="proj-github"
                type="url"
                spellCheck={false}
                value={form.github_url}
                onChange={(e) => setForm((p) => ({ ...p, github_url: e.target.value }))}
                className="editorial-input"
                placeholder="https://github.com/..."
              />
            </div>
          </div>

          <MediaUploader
            label="Cover Screenshot"
            folder="projects"
            accept="image/png,image/jpeg,image/webp,image/avif"
            value={form.cover_image_url}
            onChange={(url) => setForm((p) => ({ ...p, cover_image_url: url }))}
            helperText="Recommended 16:10 ratio (PNG, JPG, WebP, AVIF, max 5 MB)."
          />

          <div>
            <label htmlFor="proj-alt" className="mb-1.5 block text-sm font-medium text-[#111111]">
              Cover Image Alt Text
            </label>
            <input
              id="proj-alt"
              value={form.cover_image_alt}
              onChange={(e) => setForm((p) => ({ ...p, cover_image_alt: e.target.value }))}
              className="editorial-input"
              placeholder="Descriptive alternative text for screen readers"
            />
          </div>

          <div className="flex flex-wrap gap-6 pt-2">
            <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#111111]">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => setForm((p) => ({ ...p, is_published: e.target.checked }))}
                className="h-4 w-4 accent-[#111111]"
              />
              Published on public portfolio
            </label>

            <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#111111]">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm((p) => ({ ...p, is_featured: e.target.checked }))}
                className="h-4 w-4 accent-[#111111]"
              />
              Featured project
            </label>
          </div>

          <div className="flex flex-wrap gap-3 border-t border-[#E4E6E9] pt-5">
            <button
              type="submit"
              disabled={saving}
              className="focus-on-dark min-h-11 bg-[#111111] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#111111]/90 disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save Project'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="min-h-11 border border-[#C9CDD3] bg-white px-5 py-2.5 text-sm font-medium text-[#111111] hover:border-[#111111]"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="divide-y divide-[#E4E6E9] border border-[#E4E6E9] bg-white">
          {projects.length === 0 ? (
            <p className="p-6 text-sm text-[#666666]">
              No projects in database yet. Click &ldquo;Add Project&rdquo; to create your first case study.
            </p>
          ) : (
            projects.map((proj, index) => (
              <div
                key={proj.id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs text-[#666666]">#{proj.display_order}</span>
                    <h3 className="font-display text-base font-bold text-[#111111]">
                      {proj.title}
                    </h3>
                    <span
                      className={`px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${
                        proj.is_published
                          ? 'bg-[#8CCFFF]/35 text-[#111111]'
                          : 'bg-[#F5F6F7] text-[#666666]'
                      }`}
                    >
                      {proj.is_published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#666666]">
                    {proj.category} · /projects/{proj.slug}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={saving || index === 0}
                    onClick={() => void handleReorder(index, -1)}
                    aria-label={`Move ${proj.title} up`}
                    className="inline-flex min-h-10 min-w-10 items-center justify-center border border-[#E4E6E9] bg-white text-[#111111] hover:border-[#111111] disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={saving || index === projects.length - 1}
                    onClick={() => void handleReorder(index, 1)}
                    aria-label={`Move ${proj.title} down`}
                    className="inline-flex min-h-10 min-w-10 items-center justify-center border border-[#E4E6E9] bg-white text-[#111111] hover:border-[#111111] disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleTogglePublish(proj)}
                    aria-label={proj.is_published ? `Unpublish ${proj.title}` : `Publish ${proj.title}`}
                    className="inline-flex min-h-10 items-center gap-1.5 border border-[#E4E6E9] bg-white px-3 py-2 text-xs font-medium text-[#111111] hover:border-[#111111]"
                  >
                    {proj.is_published ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Unpublish</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Publish</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(proj)}
                    aria-label={`Edit ${proj.title}`}
                    className="inline-flex min-h-10 items-center gap-1.5 border border-[#E4E6E9] bg-white px-3.5 py-2 text-xs font-medium text-[#111111] hover:border-[#111111]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(proj)}
                    aria-label={`Delete ${proj.title}`}
                    className="inline-flex min-h-10 items-center gap-1.5 border border-[#E4E6E9] bg-white px-3.5 py-2 text-xs font-medium text-[#666666] hover:border-[#111111] hover:text-[#111111]"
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
        title={`Delete ${deleteTarget?.title || 'project'}?`}
        description="This permanently removes the project record and any uploaded cover screenshot from Supabase. This action cannot be undone."
        confirmLabel="Delete Project"
        isBusy={saving}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
