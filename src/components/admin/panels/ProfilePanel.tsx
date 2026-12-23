import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { MediaUploader } from '@/components/admin/MediaUploader';
import { DEFAULT_PORTFOLIO_DATA } from '@/data/defaultPortfolio';
import {
  deleteSocialLink,
  saveProfile,
  upsertSocialLink,
} from '@/lib/portfolioService';
import type { Profile, SocialLink } from '@/types/portfolio';

interface ProfilePanelProps {
  profile: Profile | null;
  socialLinks: SocialLink[];
  onRefresh: () => Promise<void>;
}

export function ProfilePanel({ profile, socialLinks, onRefresh }: ProfilePanelProps) {
  const initial = profile ?? DEFAULT_PORTFOLIO_DATA.profile;

  const [form, setForm] = useState({
    id: profile?.id,
    full_name: initial.full_name,
    professional_title: initial.professional_title,
    hero_headline: initial.hero_headline,
    hero_subheadline: initial.hero_subheadline,
    about_heading: initial.about_heading,
    about_paragraphs_text: initial.about_paragraphs.join('\n\n'),
    location: initial.location,
    years_experience: initial.years_experience,
    availability_status: initial.availability_status,
    is_available: initial.is_available,
    avatar_url: initial.avatar_url,
    avatar_alt: initial.avatar_alt || `Portrait of ${initial.full_name}`,
    cv_url: initial.cv_url,
    contact_email: initial.contact_email || '',
  });

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  const [newPlatform, setNewPlatform] = useState('linkedin');
  const [newLabel, setNewLabel] = useState('');
  const [newUrl, setNewUrl] = useState('');

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const nextLocation = form.location.trim();
      const nextYears = form.years_experience.trim();
      const syncedInfoStrip = (initial.info_strip?.length
        ? initial.info_strip
        : DEFAULT_PORTFOLIO_DATA.profile.info_strip
      ).map((item) => {
        const lower = item.label.toLowerCase();
        if (lower === 'experience' && nextYears) {
          return {
            ...item,
            value: nextYears.toLowerCase().includes('experience')
              ? nextYears
              : `${nextYears} of Experience`,
          };
        }
        if (lower === 'location' && nextLocation) {
          return {
            ...item,
            value: nextLocation.toLowerCase().startsWith('based in')
              ? nextLocation
              : `Based in ${nextLocation}`,
          };
        }
        return item;
      });

      const saved = await saveProfile({
        id: form.id,
        full_name: form.full_name.trim(),
        professional_title: form.professional_title.trim(),
        hero_headline: form.hero_headline.trim(),
        hero_subheadline: form.hero_subheadline.trim(),
        about_heading: form.about_heading.trim(),
        about_paragraphs: form.about_paragraphs_text
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean),
        location: nextLocation,
        years_experience: nextYears,
        availability_status: form.availability_status.trim(),
        is_available: form.is_available,
        avatar_url: form.avatar_url,
        avatar_alt: form.avatar_alt.trim(),
        cv_url: form.cv_url,
        contact_email: form.contact_email.trim() || null,
        info_strip: syncedInfoStrip,
        is_published: true,
      });
      setForm((prev) => ({ ...prev, id: saved.id }));
      await onRefresh();
      setFeedback({ type: 'success', text: 'Profile saved and synchronized with public portfolio.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleMediaPersist = async (field: 'avatar_url' | 'cv_url', url: string | null) => {
    setForm((p) => ({ ...p, [field]: url }));
    setSaving(true);
    setFeedback(null);
    try {
      const saved = await saveProfile({
        id: form.id,
        [field]: url,
      });
      setForm((p) => ({ ...p, id: saved.id, [field]: url }));
      await onRefresh();
      const label = field === 'avatar_url' ? 'Portrait photograph' : 'CV PDF';
      setFeedback({
        type: 'success',
        text: url
          ? `${label} uploaded and published to your live portfolio.`
          : `${label} removed from your live portfolio.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Uploaded file, but failed to save URL to profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateSocial = async (link: SocialLink, url: string) => {
    setSaving(true);
    setFeedback(null);
    try {
      await upsertSocialLink({
        id: link.id,
        profile_id: link.profile_id ?? profile?.id ?? null,
        platform: link.platform,
        label: link.label,
        url: url.trim(),
        is_published: link.is_published,
        display_order: link.display_order,
      });
      await onRefresh();
      setFeedback({ type: 'success', text: `Updated ${link.label} link.` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to update social link.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAddSocial = async (e: FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) return;
    setSaving(true);
    setFeedback(null);
    try {
      await upsertSocialLink({
        profile_id: profile?.id ?? null,
        platform: newPlatform,
        label: newLabel.trim(),
        url: newUrl.trim(),
        is_published: true,
        display_order: socialLinks.length + 1,
      });
      setNewLabel('');
      setNewUrl('');
      await onRefresh();
      setFeedback({ type: 'success', text: 'Social link added.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to add social link.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSocial = async (id: string, label: string) => {
    setSaving(true);
    setFeedback(null);
    try {
      await deleteSocialLink(id);
      await onRefresh();
      setFeedback({ type: 'success', text: `Removed ${label} link.` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to remove social link.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E4E6E9] pb-5">
        <h2 className="font-display text-2xl font-bold text-[#111111]">Profile &amp; Social Links</h2>
        <p className="mt-1 text-sm text-[#666666]">
          Update personal branding, biography, portrait photograph, CV PDF, and social URLs.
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

      <form onSubmit={handleSaveProfile} className="space-y-5 border border-[#E4E6E9] bg-white p-6 sm:p-8">
        <h3 className="font-display text-lg font-bold text-[#111111]">Personal Details</h3>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-name" className="mb-1.5 block text-sm font-medium text-[#111111]">
              Full Name
            </label>
            <input
              id="prof-name"
              required
              value={form.full_name}
              onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
              className="editorial-input"
            />
          </div>
          <div>
            <label htmlFor="prof-title" className="mb-1.5 block text-sm font-medium text-[#111111]">
              Professional Title
            </label>
            <input
              id="prof-title"
              required
              value={form.professional_title}
              onChange={(e) => setForm((p) => ({ ...p, professional_title: e.target.value }))}
              className="editorial-input"
            />
          </div>
          <div>
            <label htmlFor="prof-location" className="mb-1.5 block text-sm font-medium text-[#111111]">
              Location
            </label>
            <input
              id="prof-location"
              value={form.location}
              onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
              className="editorial-input"
            />
          </div>
          <div>
            <label htmlFor="prof-avail" className="mb-1.5 block text-sm font-medium text-[#111111]">
              Availability Indicator
            </label>
            <input
              id="prof-avail"
              value={form.availability_status}
              onChange={(e) => setForm((p) => ({ ...p, availability_status: e.target.value }))}
              className="editorial-input"
            />
          </div>
          <div>
            <label htmlFor="prof-email" className="mb-1.5 block text-sm font-medium text-[#111111]">
              Public Contact Email
            </label>
            <input
              id="prof-email"
              type="email"
              spellCheck={false}
              value={form.contact_email}
              onChange={(e) => setForm((p) => ({ ...p, contact_email: e.target.value }))}
              className="editorial-input"
              placeholder="hello@yourdomain.com"
            />
          </div>
          <div>
            <label htmlFor="prof-exp" className="mb-1.5 block text-sm font-medium text-[#111111]">
              Years of Experience
            </label>
            <input
              id="prof-exp"
              value={form.years_experience}
              onChange={(e) => setForm((p) => ({ ...p, years_experience: e.target.value }))}
              className="editorial-input"
            />
          </div>
        </div>

        <div>
          <label htmlFor="prof-headline" className="mb-1.5 block text-sm font-medium text-[#111111]">
            Hero Headline
          </label>
          <input
            id="prof-headline"
            value={form.hero_headline}
            onChange={(e) => setForm((p) => ({ ...p, hero_headline: e.target.value }))}
            className="editorial-input"
          />
        </div>

        <div>
          <label htmlFor="prof-sub" className="mb-1.5 block text-sm font-medium text-[#111111]">
            Hero Supporting Copy
          </label>
          <textarea
            id="prof-sub"
            rows={3}
            value={form.hero_subheadline}
            onChange={(e) => setForm((p) => ({ ...p, hero_subheadline: e.target.value }))}
            className="editorial-input"
          />
        </div>

        <div>
          <label htmlFor="prof-about-h" className="mb-1.5 block text-sm font-medium text-[#111111]">
            About Heading
          </label>
          <input
            id="prof-about-h"
            value={form.about_heading}
            onChange={(e) => setForm((p) => ({ ...p, about_heading: e.target.value }))}
            className="editorial-input"
          />
        </div>

        <div>
          <label htmlFor="prof-about-p" className="mb-1.5 block text-sm font-medium text-[#111111]">
            About Paragraphs (separate paragraphs with a blank line)
          </label>
          <textarea
            id="prof-about-p"
            rows={6}
            value={form.about_paragraphs_text}
            onChange={(e) => setForm((p) => ({ ...p, about_paragraphs_text: e.target.value }))}
            className="editorial-input"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 border-t border-[#E4E6E9] pt-6 sm:grid-cols-2">
          <MediaUploader
            label="Portrait Photograph"
            folder="avatars"
            accept="image/png,image/jpeg,image/webp,image/avif"
            value={form.avatar_url}
            onChange={(url) => void handleMediaPersist('avatar_url', url)}
            helperText="Recommended 4:5 portrait (max 5 MB). Saved automatically on upload."
          />

          <MediaUploader
            label="CV / Resume PDF"
            folder="documents"
            accept="application/pdf"
            value={form.cv_url}
            onChange={(url) => void handleMediaPersist('cv_url', url)}
            helperText="PDF served by the Hero Download CV button. Saved automatically on upload."
          />
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="focus-on-dark min-h-11 bg-[#111111] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#111111]/90 disabled:opacity-50"
          >
            {saving ? 'Saving Profile…' : 'Save Profile Changes'}
          </button>
        </div>
      </form>

      {/* Social Links Manager */}
      <div className="space-y-5 border border-[#E4E6E9] bg-white p-6 sm:p-8">
        <h3 className="font-display text-lg font-bold text-[#111111]">Social Links</h3>
        <div className="space-y-3">
          {socialLinks.length === 0 ? (
            <p className="text-sm text-[#666666]">No social links configured yet.</p>
          ) : (
            socialLinks.map((link) => (
              <SocialLinkRow
                key={`${link.id}-${link.url}`}
                link={link}
                saving={saving}
                onSave={(url) => void handleUpdateSocial(link, url)}
                onDelete={() => void handleDeleteSocial(link.id, link.label)}
              />
            ))
          )}
        </div>

        <form onSubmit={handleAddSocial} className="grid grid-cols-1 gap-3 border-t border-[#E4E6E9] pt-5 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-3">
            <label htmlFor="soc-platform" className="mb-1 block text-xs font-medium text-[#111111]">
              Platform
            </label>
            <select
              id="soc-platform"
              value={newPlatform}
              onChange={(e) => setNewPlatform(e.target.value)}
              className="editorial-input"
            >
              <option value="linkedin">LinkedIn</option>
              <option value="github">GitHub</option>
              <option value="email">Email</option>
              <option value="x">X / Twitter</option>
              <option value="website">Website</option>
            </select>
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="soc-label" className="mb-1 block text-xs font-medium text-[#111111]">
              Label
            </label>
            <input
              id="soc-label"
              required
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              className="editorial-input"
              placeholder="GitHub"
            />
          </div>
          <div className="sm:col-span-4">
            <label htmlFor="soc-url" className="mb-1 block text-xs font-medium text-[#111111]">
              URL or Email
            </label>
            <input
              id="soc-url"
              value={newUrl}
              spellCheck={false}
              onChange={(e) => setNewUrl(e.target.value)}
              className="editorial-input"
              placeholder="https://..."
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="focus-on-dark inline-flex min-h-12 w-full items-center justify-center gap-1 bg-[#111111] px-3 py-2 text-xs font-medium text-white"
            >
              <Plus className="h-3.5 w-3.5 text-[#8CCFFF]" aria-hidden="true" />
              <span>Add</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SocialLinkRow({
  link,
  saving,
  onSave,
  onDelete,
}: {
  link: SocialLink;
  saving: boolean;
  onSave: (url: string) => void;
  onDelete: () => void;
}) {
  const [url, setUrl] = useState(link.url);
  return (
    <div className="grid grid-cols-1 gap-3 border border-[#E4E6E9] p-3.5 sm:grid-cols-12 sm:items-center">
      <div className="sm:col-span-3">
        <p className="text-sm font-semibold text-[#111111]">{link.label}</p>
        <p className="font-mono text-[11px] uppercase text-[#666666]">{link.platform}</p>
      </div>
      <div className="sm:col-span-6">
        <label htmlFor={`social-${link.id}`} className="visually-hidden">
          {link.label} URL
        </label>
        <input
          id={`social-${link.id}`}
          value={url}
          spellCheck={false}
          onChange={(e) => setUrl(e.target.value)}
          placeholder={link.platform === 'email' ? 'you@example.com' : 'https://...'}
          className="editorial-input"
        />
      </div>
      <div className="flex items-center justify-end gap-2 sm:col-span-3">
        <button
          type="button"
          disabled={saving}
          onClick={() => onSave(url)}
          className="min-h-10 border border-[#111111] bg-white px-3.5 py-2 text-xs font-medium text-[#111111] hover:bg-[#8CCFFF]/25"
        >
          Save
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={onDelete}
          aria-label={`Remove ${link.label}`}
          className="inline-flex min-h-10 min-w-10 items-center justify-center border border-[#E4E6E9] text-[#666666] hover:border-[#111111] hover:text-[#111111]"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
