import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { deleteSkill, upsertSkill } from '@/lib/portfolioService';
import type { Skill, SkillCategory } from '@/types/portfolio';

interface SkillsPanelProps {
  skills: Skill[];
  profileId: string | null;
  onRefresh: () => Promise<void>;
}

const CATEGORIES: SkillCategory[] = ['Frontend', 'Backend & Database', 'Tools'];

export function SkillsPanel({ skills, profileId, onRefresh }: SkillsPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Frontend');
  const [displayOrder, setDisplayOrder] = useState<number>(1);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<Skill | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setCategory('Frontend');
    setDisplayOrder(skills.filter((s) => s.category === 'Frontend').length + 1);
  };

  const startEdit = (skill: Skill) => {
    setEditingId(skill.id);
    setName(skill.name);
    setCategory(skill.category);
    setDisplayOrder(skill.display_order);
    setFeedback(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setFeedback(null);
    try {
      const nextOrder =
        editingId !== null
          ? Number(displayOrder) || 0
          : skills.filter((s) => s.category === category).length + 1;

      await upsertSkill({
        ...(editingId ? { id: editingId } : {}),
        profile_id: profileId,
        name: name.trim(),
        category,
        proficiency: 'Proficient',
        is_published: true,
        display_order: nextOrder,
      });

      const actionLabel = editingId ? 'Updated' : 'Added';
      const savedName = name.trim();
      resetForm();
      await onRefresh();
      setFeedback({ type: 'success', text: `${actionLabel} "${savedName}".` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save skill.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReorder = async (items: Skill[], index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    const current = items[index];
    const swap = items[targetIndex];

    setSaving(true);
    setFeedback(null);
    try {
      const currentOrder = current.display_order;
      const swapOrder =
        swap.display_order === currentOrder ? currentOrder + direction : swap.display_order;
      await Promise.all([
        upsertSkill({
          id: current.id,
          profile_id: current.profile_id ?? profileId,
          name: current.name,
          category: current.category,
          proficiency: current.proficiency,
          is_published: current.is_published,
          display_order: swapOrder,
        }),
        upsertSkill({
          id: swap.id,
          profile_id: swap.profile_id ?? profileId,
          name: swap.name,
          category: swap.category,
          proficiency: swap.proficiency,
          is_published: swap.is_published,
          display_order: currentOrder,
        }),
      ]);
      await onRefresh();
      setFeedback({ type: 'success', text: `Updated order for "${current.name}".` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to reorder skills.',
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
      await deleteSkill(deleteTarget.id);
      if (editingId === deleteTarget.id) {
        resetForm();
      }
      await onRefresh();
      setFeedback({ type: 'success', text: `Removed "${deleteTarget.name}".` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to delete skill.',
      });
    } finally {
      setSaving(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E4E6E9] pb-5">
        <h2 className="font-display text-2xl font-bold text-[#111111]">Technical Skills</h2>
        <p className="mt-1 text-sm text-[#666666]">
          Add, edit, reorder, or remove skills across Frontend, Backend &amp; Database, and Tools.
        </p>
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

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-4 border border-[#E4E6E9] bg-white p-5 sm:grid-cols-12 sm:items-end"
      >
        <div className={editingId ? 'sm:col-span-4' : 'sm:col-span-5'}>
          <label htmlFor="skill-name" className="mb-1.5 block text-sm font-medium text-[#111111]">
            {editingId ? 'Edit Skill Name' : 'Skill Name'}
          </label>
          <input
            id="skill-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="editorial-input"
            placeholder="e.g., Next.js"
          />
        </div>

        <div className={editingId ? 'sm:col-span-3' : 'sm:col-span-4'}>
          <label htmlFor="skill-category" className="mb-1.5 block text-sm font-medium text-[#111111]">
            Category
          </label>
          <select
            id="skill-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as SkillCategory)}
            className="editorial-input"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {editingId && (
          <div className="sm:col-span-2">
            <label htmlFor="skill-order" className="mb-1.5 block text-sm font-medium text-[#111111]">
              Order
            </label>
            <input
              id="skill-order"
              type="number"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(Number(e.target.value))}
              className="editorial-input"
            />
          </div>
        )}

        <div className="flex gap-2 sm:col-span-3">
          <button
            type="submit"
            disabled={saving}
            className="focus-on-dark inline-flex min-h-12 flex-1 items-center justify-center gap-2 bg-[#111111] px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
          >
            <Plus className="h-4 w-4 text-[#8CCFFF]" aria-hidden="true" />
            <span>{editingId ? 'Save' : 'Add Skill'}</span>
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              aria-label="Cancel editing skill"
              className="inline-flex min-h-12 min-w-12 items-center justify-center border border-[#C9CDD3] bg-white text-[#111111] hover:border-[#111111]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </form>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {CATEGORIES.map((cat) => {
          const items = skills
            .filter((s) => s.category === cat)
            .sort((a, b) => a.display_order - b.display_order);
          return (
            <div key={cat} className="border border-[#E4E6E9] bg-white p-5">
              <h3 className="border-b border-[#E4E6E9] pb-3 font-display text-base font-bold text-[#111111]">
                {cat} ({items.length})
              </h3>
              {items.length === 0 ? (
                <p className="mt-4 text-xs text-[#666666]">No skills in this category yet.</p>
              ) : (
                <ul className="mt-3 divide-y divide-[#E4E6E9]">
                  {items.map((skill, idx) => (
                    <li key={skill.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                      <span className="truncate text-[#111111]">
                        <span className="mr-2 font-mono text-[11px] text-[#666666]">
                          {String(skill.display_order).padStart(2, '0')}
                        </span>
                        {skill.name}
                      </span>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          disabled={saving || idx === 0}
                          onClick={() => void handleReorder(items, idx, -1)}
                          aria-label={`Move ${skill.name} up`}
                          className="inline-flex min-h-8 min-w-8 items-center justify-center text-[#666666] hover:text-[#111111] disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={saving || idx === items.length - 1}
                          onClick={() => void handleReorder(items, idx, 1)}
                          aria-label={`Move ${skill.name} down`}
                          className="inline-flex min-h-8 min-w-8 items-center justify-center text-[#666666] hover:text-[#111111] disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => startEdit(skill)}
                          aria-label={`Edit ${skill.name}`}
                          className="inline-flex min-h-8 min-w-8 items-center justify-center text-[#666666] hover:text-[#111111]"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(skill)}
                          aria-label={`Remove ${skill.name}`}
                          className="inline-flex min-h-8 min-w-8 items-center justify-center text-[#666666] hover:text-[#111111]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Remove "${deleteTarget?.name || 'skill'}"?`}
        description="This skill will be removed from the public portfolio immediately."
        confirmLabel="Remove Skill"
        isBusy={saving}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
