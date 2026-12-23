import { useId, useState, type ChangeEvent } from 'react';
import { AlertCircle, FileText, Trash2, Upload } from 'lucide-react';
import {
  deletePortfolioMedia,
  uploadPortfolioMedia,
  type MediaFolder,
} from '@/lib/portfolioService';

interface MediaUploaderProps {
  label: string;
  folder: MediaFolder;
  accept: string;
  value: string | null;
  onChange: (url: string | null) => void;
  helperText?: string;
}

export function MediaUploader({
  label,
  folder,
  accept,
  value,
  onChange,
  helperText,
}: MediaUploaderProps) {
  const inputId = useId();
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [progress, setProgress] = useState<number>(0);
  const [error, setError] = useState('');

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const previousUrl = value;
    setUploading(true);
    setProgress(0);
    setError('');

    try {
      const publicUrl = await uploadPortfolioMedia(file, folder, (pct) => {
        setProgress(pct);
      });
      onChange(publicUrl);

      // Clean up previous file in Supabase Storage after replacement succeeds
      if (previousUrl && previousUrl !== publicUrl) {
        void deletePortfolioMedia(previousUrl).catch(() => {
          // Non-fatal: new asset is already uploaded and linked
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleRemove = async () => {
    if (!value) return;
    setRemoving(true);
    setError('');
    try {
      await deletePortfolioMedia(value);
      onChange(null);
      setProgress(0);
    } catch (err) {
      setError(
        err instanceof Error
          ? `Removed link locally, but storage cleanup reported: ${err.message}`
          : 'Removed link locally, but storage cleanup failed.',
      );
      onChange(null);
    } finally {
      setRemoving(false);
    }
  };

  const isPdf = Boolean(value?.toLowerCase().split('?')[0].endsWith('.pdf')) || folder === 'documents';

  return (
    <div className="space-y-2.5">
      <label htmlFor={inputId} className="block text-sm font-medium text-[#111111]">
        {label}
      </label>

      {value && (
        <div className="flex flex-wrap items-center justify-between gap-4 border border-[#E4E6E9] bg-[#F5F6F7] p-3">
          {isPdf ? (
            <a
              href={value}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#111111] underline decoration-[#8CCFFF] decoration-2 underline-offset-4"
            >
              <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="max-w-[260px] truncate">
                {folder === 'documents' ? 'Uploaded CV PDF' : 'Uploaded Certificate PDF'}
              </span>
            </a>
          ) : (
            <div className="flex items-center gap-3">
              <img
                src={value}
                alt={`${label} preview`}
                className="h-14 w-20 border border-[#E4E6E9] bg-white object-cover"
              />
              <a
                href={value}
                target="_blank"
                rel="noopener noreferrer"
                className="max-w-[220px] truncate font-mono text-[11px] text-[#666666] hover:text-[#111111]"
              >
                {value}
              </a>
            </div>
          )}

          <button
            type="button"
            disabled={removing || uploading}
            onClick={() => void handleRemove()}
            aria-label={`Remove ${label}`}
            className="inline-flex min-h-9 items-center gap-1.5 border border-[#E4E6E9] bg-white px-3 py-1.5 text-xs font-medium text-[#111111] hover:border-[#111111] disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{removing ? 'Removing…' : 'Remove'}</span>
          </button>
        </div>
      )}

      {uploading && (
        <div className="space-y-1.5" role="status" aria-live="polite">
          <div className="flex items-center justify-between font-mono text-[11px] text-[#111111]">
            <span>Uploading to Supabase Storage…</span>
            <span>{progress}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden border border-[#E4E6E9] bg-[#F5F6F7]">
            <div
              className="h-full bg-[#8CCFFF] transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <label
          htmlFor={inputId}
          className={`inline-flex min-h-11 items-center gap-2 border border-[#111111] bg-white px-4 py-2 text-xs font-medium text-[#111111] transition-colors ${
            uploading || removing
              ? 'cursor-not-allowed opacity-60'
              : 'cursor-pointer hover:bg-[#8CCFFF]/25'
          }`}
        >
          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {uploading
              ? `Uploading (${progress}%)…`
              : value
                ? 'Replace File'
                : 'Upload to Supabase Storage'}
          </span>
        </label>
        <input
          id={inputId}
          type="file"
          accept={accept}
          disabled={uploading || removing}
          onChange={handleFileChange}
          className="visually-hidden"
        />
        {helperText && <span className="text-xs text-[#666666]">{helperText}</span>}
      </div>

      {error && (
        <p role="alert" className="flex items-start gap-1.5 text-xs font-medium text-[#111111]">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
