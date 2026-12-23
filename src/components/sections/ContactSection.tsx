import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUpRight, CheckCircle2, Mail, AlertCircle } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { submitContactMessage } from '@/lib/portfolioService';
import { sanitizeExternalUrl } from '@/lib/security';
import { isSupabaseConfigured } from '@/lib/supabase';
import type { Profile, SocialLink } from '@/types/portfolio';

interface ContactSectionProps {
  profile: Profile;
  socialLinks: SocialLink[];
}

interface FormFields {
  full_name: string;
  email: string;
  subject: string;
  message: string;
  company_website: string; // Honeypot field for spam protection
}

type FieldName = 'full_name' | 'email' | 'subject' | 'message';

const EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const COOLDOWN_MS = 60_000;
const COOLDOWN_STORAGE_KEY = 'ebuka-contact-last-sent';
const MIN_FILL_TIME_MS = 1_800;

function readPersistedLastSubmit(): number {
  try {
    const raw = window.localStorage.getItem(COOLDOWN_STORAGE_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) ? parsed : 0;
  } catch {
    return 0;
  }
}

function writePersistedLastSubmit(timestamp: number): void {
  try {
    window.localStorage.setItem(COOLDOWN_STORAGE_KEY, String(timestamp));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function validateField(name: FieldName, value: string): string {
  const trimmed = value.trim();
  switch (name) {
    case 'full_name':
      if (!trimmed) return 'Enter your full name.';
      if (trimmed.length < 2) return 'Full name must be at least 2 characters.';
      if (trimmed.length > 120) return 'Full name must be 120 characters or fewer.';
      return '';
    case 'email':
      if (!trimmed) return 'Enter your email address.';
      if (!EMAIL_PATTERN.test(trimmed))
        return 'Enter a valid email address in the format name@example.com.';
      return '';
    case 'subject':
      if (!trimmed) return 'Enter a subject for your message.';
      if (trimmed.length < 2) return 'Subject must be at least 2 characters.';
      if (trimmed.length > 200) return 'Subject must be 200 characters or fewer.';
      return '';
    case 'message':
      if (!trimmed) return 'Enter a message.';
      if (trimmed.length < 10)
        return 'Please provide at least 10 characters so I can understand your inquiry.';
      if (trimmed.length > 5000) return 'Message must be 5,000 characters or fewer.';
      return '';
  }
}

export function ContactSection({ profile, socialLinks }: ContactSectionProps) {
  const formLoadedAtRef = useRef<number>(0);
  const lastSubmittedAtRef = useRef<number>(0);

  useEffect(() => {
    formLoadedAtRef.current = Date.now();
  }, []);

  const [fields, setFields] = useState<FormFields>({
    full_name: '',
    email: '',
    subject: '',
    message: '',
    company_website: '',
  });
  const [errors, setErrors] = useState<Record<FieldName, string>>({
    full_name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [touched, setTouched] = useState<Record<FieldName, boolean>>({
    full_name: false,
    email: false,
    subject: false,
    message: false,
  });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState<string>('');

  const fullNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const subjectRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const handleChange = (name: keyof FormFields, value: string) => {
    setFields((prev) => ({ ...prev, [name]: value }));
    if (name !== 'company_website' && errors[name]) {
      const nextErr = validateField(name, value);
      if (!nextErr) {
        setErrors((prev) => ({ ...prev, [name]: '' }));
      }
    }
    if (status === 'error' || status === 'success') {
      setStatus('idle');
      setFeedback('');
    }
  };

  const handleBlur = (name: FieldName) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    if (fields[name].trim().length > 0) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, fields[name]) }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Spam protection: honeypot trap silently accepts without storing
    if (fields.company_website.trim().length > 0) {
      setStatus('success');
      setFeedback('Thank you. Your message has been received.');
      return;
    }

    // Validate all fields and route focus to the first invalid control
    const orderedFields: FieldName[] = ['full_name', 'email', 'subject', 'message'];
    const nextErrors: Record<FieldName, string> = {
      full_name: validateField('full_name', fields.full_name),
      email: validateField('email', fields.email),
      subject: validateField('subject', fields.subject),
      message: validateField('message', fields.message),
    };
    setErrors(nextErrors);
    setTouched({ full_name: true, email: true, subject: true, message: true });

    const firstInvalid = orderedFields.find((key) => Boolean(nextErrors[key]));
    if (firstInvalid) {
      const refMap = {
        full_name: fullNameRef,
        email: emailRef,
        subject: subjectRef,
        message: messageRef,
      };
      refMap[firstInvalid].current?.focus();
      return;
    }

    // Spam protection: reject instant bot submissions
    const elapsed = Date.now() - formLoadedAtRef.current;
    if (elapsed < MIN_FILL_TIME_MS) {
      setStatus('error');
      setFeedback('Please take a moment to review your message before sending.');
      return;
    }

    // Abuse protection: rate-limit cooldown persisted across page reloads
    const lastSent = Math.max(lastSubmittedAtRef.current, readPersistedLastSubmit());
    const sinceLast = Date.now() - lastSent;
    if (lastSent > 0 && sinceLast < COOLDOWN_MS) {
      const waitSeconds = Math.ceil((COOLDOWN_MS - sinceLast) / 1000);
      setStatus('error');
      setFeedback(`Please wait ${waitSeconds} seconds before sending another message.`);
      return;
    }

    if (!isSupabaseConfigured) {
      setStatus('error');
      setFeedback(
        'Contact storage is ready for Supabase. Connect VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file to receive live submissions.',
      );
      return;
    }

    setStatus('submitting');
    setFeedback('');

    try {
      await submitContactMessage({
        full_name: fields.full_name,
        email: fields.email,
        subject: fields.subject,
        message: fields.message,
      });

      const now = Date.now();
      lastSubmittedAtRef.current = now;
      writePersistedLastSubmit(now);
      setFields({
        full_name: '',
        email: '',
        subject: '',
        message: '',
        company_website: '',
      });
      setTouched({ full_name: false, email: false, subject: false, message: false });
      setStatus('success');
      setFeedback(
        'Thank you for reaching out. Your message has been saved and I will respond as soon as possible.',
      );
    } catch (err) {
      setStatus('error');
      setFeedback(
        err instanceof Error
          ? err.message
          : 'Unable to send your message right now. Please try again shortly.',
      );
    }
  };

  return (
    <section
      id="contact"
      tabIndex={-1}
      className="bg-[#F5F6F7] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Contact Context */}
          <div className="lg:col-span-5">
            <Reveal>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#666666]">
                <span className="text-[#111111]">06</span> / Contact
              </p>
              <h2 className="mt-4 font-display text-3xl leading-[1.12] font-bold tracking-[-0.03em] text-[#111111] sm:text-4xl">
                Let&apos;s discuss a role, project, or collaboration.
              </h2>
              <p className="mt-5 text-[15.5px] leading-relaxed text-[#666666]">
                I am available for full-time remote frontend positions, contract engagements, and product engineering collaborations.
              </p>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="mt-10 border-t border-[#111111]/15 pt-8">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                  Direct Channels
                </p>
                <ul className="mt-4 divide-y divide-[#E4E6E9] border-t border-b border-[#E4E6E9] bg-white">
                  {socialLinks.map((link) => {
                    const safeUrl = sanitizeExternalUrl(link.url, {
                      allowMailto: link.platform.toLowerCase() === 'email',
                    });

                    return (
                      <li key={link.id}>
                        {safeUrl ? (
                          <a
                            href={safeUrl}
                            target={safeUrl.startsWith('mailto:') ? undefined : '_blank'}
                            rel={safeUrl.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                            className="flex min-h-13 items-center justify-between px-5 py-3.5 text-sm font-medium text-[#111111] transition-colors hover:bg-[#8CCFFF]/20"
                          >
                            <span>{link.label}</span>
                            <ArrowUpRight className="h-4 w-4 text-[#111111]" aria-hidden="true" />
                          </a>
                        ) : (
                          <div className="flex min-h-13 items-center justify-between px-5 py-3.5 text-sm">
                            <span className="font-medium text-[#111111]">{link.label}</span>
                            <span className="font-mono text-[11px] text-[#666666]">
                              Available on request
                            </span>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>

                {profile.contact_email && (
                  <p className="mt-5 flex items-center gap-2 text-sm text-[#666666]">
                    <Mail className="h-4 w-4 text-[#111111]" aria-hidden="true" />
                    <a
                      href={`mailto:${profile.contact_email}`}
                      className="font-medium text-[#111111] underline decoration-[#8CCFFF] decoration-2 underline-offset-4"
                    >
                      {profile.contact_email}
                    </a>
                  </p>
                )}
              </div>
            </Reveal>
          </div>

          {/* Right Editorial Contact Form */}
          <div className="lg:col-span-7">
            <Reveal delay={0.1}>
              <div className="border border-[#E4E6E9] bg-white p-6 sm:p-8 lg:p-10">
                <h3 id="contact-form-heading" className="font-display text-xl font-bold text-[#111111]">
                  Send a Message
                </h3>
                <p className="mt-1.5 text-sm text-[#666666]">
                  All fields marked with <span aria-hidden="true">*</span>
                  <span className="sr-only">an asterisk</span> are required.
                </p>

                <form
                  aria-labelledby="contact-form-heading"
                  method="POST"
                  noValidate
                  onSubmit={handleSubmit}
                  className="mt-7 space-y-5"
                >
                  {/* Spam protection honeypot — hidden visually and from assistive tech */}
                  <div className="visually-hidden" aria-hidden="true">
                    <label htmlFor="company_website">Company website</label>
                    <input
                      id="company_website"
                      name="company_website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={fields.company_website}
                      onChange={(e) => handleChange('company_website', e.target.value)}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-full-name"
                      className="mb-1.5 block text-sm font-medium text-[#111111]"
                    >
                      Full Name <span aria-hidden="true">*</span>
                    </label>
                    <input
                      ref={fullNameRef}
                      id="contact-full-name"
                      name="full_name"
                      type="text"
                      required
                      maxLength={120}
                      autoComplete="name"
                      enterKeyHint="next"
                      value={fields.full_name}
                      onChange={(e) => handleChange('full_name', e.target.value)}
                      onBlur={() => handleBlur('full_name')}
                      aria-invalid={touched.full_name && Boolean(errors.full_name) ? 'true' : 'false'}
                      aria-describedby={
                        touched.full_name && errors.full_name ? 'contact-full-name-error' : undefined
                      }
                      className="editorial-input"
                      placeholder="Your full name"
                    />
                    {touched.full_name && errors.full_name && (
                      <p
                        id="contact-full-name-error"
                        className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#111111]"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Error: {errors.full_name}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-1.5 block text-sm font-medium text-[#111111]"
                    >
                      Email Address <span aria-hidden="true">*</span>
                    </label>
                    <input
                      ref={emailRef}
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      maxLength={254}
                      autoComplete="email"
                      spellCheck={false}
                      autoCapitalize="none"
                      enterKeyHint="next"
                      value={fields.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      onBlur={() => handleBlur('email')}
                      aria-invalid={touched.email && Boolean(errors.email) ? 'true' : 'false'}
                      aria-describedby={
                        touched.email && errors.email ? 'contact-email-error' : undefined
                      }
                      className="editorial-input"
                      placeholder="you@company.com"
                    />
                    {touched.email && errors.email && (
                      <p
                        id="contact-email-error"
                        className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#111111]"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Error: {errors.email}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="mb-1.5 block text-sm font-medium text-[#111111]"
                    >
                      Subject <span aria-hidden="true">*</span>
                    </label>
                    <input
                      ref={subjectRef}
                      id="contact-subject"
                      name="subject"
                      type="text"
                      required
                      maxLength={200}
                      enterKeyHint="next"
                      value={fields.subject}
                      onChange={(e) => handleChange('subject', e.target.value)}
                      onBlur={() => handleBlur('subject')}
                      aria-invalid={touched.subject && Boolean(errors.subject) ? 'true' : 'false'}
                      aria-describedby={
                        touched.subject && errors.subject ? 'contact-subject-error' : undefined
                      }
                      className="editorial-input"
                      placeholder="Remote Frontend Role / Freelance Project"
                    />
                    {touched.subject && errors.subject && (
                      <p
                        id="contact-subject-error"
                        className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#111111]"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Error: {errors.subject}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="mb-1.5 block text-sm font-medium text-[#111111]"
                    >
                      Message <span aria-hidden="true">*</span>
                    </label>
                    <textarea
                      ref={messageRef}
                      id="contact-message"
                      name="message"
                      rows={5}
                      required
                      minLength={10}
                      maxLength={5000}
                      value={fields.message}
                      onChange={(e) => handleChange('message', e.target.value)}
                      onBlur={() => handleBlur('message')}
                      aria-invalid={touched.message && Boolean(errors.message) ? 'true' : 'false'}
                      aria-describedby={
                        touched.message && errors.message ? 'contact-message-error' : undefined
                      }
                      className="editorial-input resize-y"
                      placeholder="Tell me about the role, project scope, or timeline..."
                    />
                    {touched.message && errors.message && (
                      <p
                        id="contact-message-error"
                        className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#111111]"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Error: {errors.message}</span>
                      </p>
                    )}
                  </div>

                  {/* Live status region for async feedback */}
                  <div role="status" aria-live="polite" className="min-h-1">
                    {status === 'success' && feedback && (
                      <div className="flex items-start gap-3 border border-[#111111] bg-[#8CCFFF]/20 p-4 text-sm text-[#111111]">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{feedback}</span>
                      </div>
                    )}
                    {status === 'error' && feedback && (
                      <div className="flex items-start gap-3 border border-[#111111] bg-[#F5F6F7] p-4 text-sm text-[#111111]">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{feedback}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-1">
                    <button
                      type="submit"
                      disabled={status === 'submitting'}
                      className="focus-on-dark inline-flex min-h-12 w-full items-center justify-center gap-2 border border-[#111111] bg-[#111111] px-7 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#111111]/88 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                    >
                      {status === 'submitting' ? 'Sending Message…' : 'Send Message'}
                    </button>
                  </div>
                </form>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
