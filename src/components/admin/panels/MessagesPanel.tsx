import { useState } from 'react';
import { AlertCircle, Check, CheckCircle2, Mail, MailOpen, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import {
  deleteContactMessage,
  updateContactMessageStatus,
} from '@/lib/portfolioService';
import type { ContactMessage } from '@/types/portfolio';

interface MessagesPanelProps {
  messages: ContactMessage[];
  onRefresh: () => Promise<void>;
}

export function MessagesPanel({ messages, onRefresh }: MessagesPanelProps) {
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);

  const visibleMessages = messages.filter((msg) => {
    if (filter === 'unread' && msg.is_read) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      msg.full_name.toLowerCase().includes(q) ||
      msg.email.toLowerCase().includes(q) ||
      msg.subject.toLowerCase().includes(q) ||
      msg.message.toLowerCase().includes(q)
    );
  });

  const toggleRead = async (msg: ContactMessage) => {
    setBusyId(msg.id);
    setFeedback(null);
    try {
      await updateContactMessageStatus(msg.id, { is_read: !msg.is_read });
      await onRefresh();
      setFeedback({
        type: 'success',
        text: `Marked message from ${msg.full_name} as ${msg.is_read ? 'unread' : 'read'}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to update message status.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    setFeedback(null);
    try {
      await deleteContactMessage(deleteTarget.id);
      await onRefresh();
      setFeedback({
        type: 'success',
        text: `Deleted message from ${deleteTarget.full_name}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to delete message.',
      });
    } finally {
      setBusyId(null);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E6E9] pb-5">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#111111]">Contact Messages</h2>
          <p className="mt-1 text-sm text-[#666666]">
            Private administrator inbox — never publicly readable under Supabase RLS.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`min-h-10 border px-3.5 py-2 text-xs font-medium ${
              filter === 'all'
                ? 'border-[#111111] bg-[#111111] text-white'
                : 'border-[#E4E6E9] bg-white text-[#666666]'
            }`}
          >
            All ({messages.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('unread')}
            className={`min-h-10 border px-3.5 py-2 text-xs font-medium ${
              filter === 'unread'
                ? 'border-[#111111] bg-[#111111] text-white'
                : 'border-[#E4E6E9] bg-white text-[#666666]'
            }`}
          >
            Unread ({messages.filter((m) => !m.is_read).length})
          </button>
        </div>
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

      <search>
        <label htmlFor="message-search" className="visually-hidden">
          Filter messages
        </label>
        <input
          id="message-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, email, or subject…"
          className="editorial-input"
        />
      </search>

      <div className="space-y-4">
        {visibleMessages.length === 0 ? (
          <div className="border border-[#E4E6E9] bg-white p-8 text-center text-sm text-[#666666]">
            {messages.length === 0
              ? 'No contact form submissions have been received yet.'
              : 'No messages match your current filter.'}
          </div>
        ) : (
          visibleMessages.map((msg) => (
            <article
              key={msg.id}
              className={`border bg-white p-6 ${
                msg.is_read ? 'border-[#E4E6E9]' : 'border-[#111111]'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4E6E9] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {!msg.is_read && (
                      <span className="bg-[#8CCFFF] px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#111111]">
                        New
                      </span>
                    )}
                    <h3 className="font-display text-base font-bold text-[#111111]">
                      {msg.subject}
                    </h3>
                  </div>
                  <p className="mt-1 text-xs text-[#666666]">
                    From <strong className="text-[#111111]">{msg.full_name}</strong> ({msg.email}) ·{' '}
                    <time dateTime={msg.created_at}>
                      {new Date(msg.created_at).toLocaleString()}
                    </time>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`mailto:${msg.email}?subject=${encodeURIComponent(`Re: ${msg.subject}`)}`}
                    className="inline-flex min-h-9 items-center gap-1.5 border border-[#111111] bg-white px-3 py-1.5 text-xs font-medium text-[#111111] hover:bg-[#8CCFFF]/25"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reply</span>
                  </a>
                  <button
                    type="button"
                    disabled={busyId === msg.id}
                    onClick={() => void toggleRead(msg)}
                    className="inline-flex min-h-9 items-center gap-1.5 border border-[#E4E6E9] bg-white px-3 py-1.5 text-xs font-medium text-[#111111] hover:border-[#111111]"
                  >
                    {msg.is_read ? (
                      <>
                        <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Mark Unread</span>
                      </>
                    ) : (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Mark Read</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === msg.id}
                    onClick={() => setDeleteTarget(msg)}
                    aria-label={`Delete message from ${msg.full_name}`}
                    className="inline-flex min-h-9 items-center gap-1.5 border border-[#E4E6E9] bg-white px-3 py-1.5 text-xs font-medium text-[#666666] hover:border-[#111111] hover:text-[#111111]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-[#111111]">
                {msg.message}
              </p>
            </article>
          ))
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this contact message?"
        description={`Permanently delete the message from ${deleteTarget?.full_name || 'sender'}?`}
        confirmLabel="Delete Message"
        isBusy={Boolean(busyId)}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
