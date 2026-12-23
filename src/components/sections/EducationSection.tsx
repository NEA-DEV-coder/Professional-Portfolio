import { ArrowUpRight, Award, FileText, GraduationCap } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { sanitizeExternalUrl } from '@/lib/security';
import type { Certification, EducationItem } from '@/types/portfolio';

interface EducationSectionProps {
  education: EducationItem[];
  certifications: Certification[];
}

export function EducationSection({
  education,
  certifications,
}: EducationSectionProps) {
  return (
    <section
      id="education"
      tabIndex={-1}
      className="border-b border-[#E4E6E9] bg-white py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <Reveal>
          <div className="border-b border-[#111111]/15 pb-8">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#666666]">
              <span className="text-[#111111]">05</span> / Academic &amp; Credentials
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-[#111111] sm:text-4xl">
              Education &amp; Certifications
            </h2>
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Formal Education */}
          <div className="lg:col-span-6">
            <Reveal>
              <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.14em] text-[#666666]">
                <GraduationCap className="h-4 w-4 text-[#111111]" aria-hidden="true" />
                <span>Education</span>
              </div>

              <div className="mt-6 space-y-6">
                {education.map((edu) => (
                  <article
                    key={edu.id}
                    className="border border-[#E4E6E9] bg-[#F5F6F7] p-7 sm:p-8"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs uppercase tracking-[0.12em] text-[#666666]">
                        Graduated {edu.graduation_date}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-8 bg-[#8CCFFF]"
                      />
                    </div>
                    <h3 className="mt-4 font-display text-xl font-bold leading-snug text-[#111111] sm:text-2xl">
                      {edu.degree}
                    </h3>
                    <p className="mt-2 text-sm font-medium text-[#111111]">
                      {edu.institution}
                    </p>
                    {edu.description && (
                      <p className="mt-4 text-sm leading-relaxed text-[#666666]">
                        {edu.description}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </Reveal>
          </div>

          {/* Manageable Certifications */}
          <div className="lg:col-span-6">
            <Reveal delay={0.08}>
              <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.14em] text-[#666666]">
                <Award className="h-4 w-4 text-[#111111]" aria-hidden="true" />
                <span>Certifications</span>
              </div>

              {certifications.length > 0 ? (
                <ul className="mt-6 divide-y divide-[#E4E6E9] border-t border-b border-[#E4E6E9]">
                  {certifications.map((cert) => {
                    const safeCertAsset = sanitizeExternalUrl(cert.image_url);
                    const safeCredentialUrl = sanitizeExternalUrl(cert.credential_url);
                    return (
                    <li key={cert.id} className="py-5">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-display text-lg font-bold text-[#111111]">
                            {cert.title}
                          </h3>
                          <p className="mt-1 text-sm text-[#666666]">
                            {cert.issuer} · {cert.issue_date}
                          </p>
                          {cert.credential_id && (
                            <p className="mt-1 font-mono text-xs text-[#666666]">
                              Credential ID: {cert.credential_id}
                            </p>
                          )}
                          {safeCertAsset && (
                            <div className="mt-3">
                              {safeCertAsset.toLowerCase().split('?')[0].endsWith('.pdf') ? (
                                <a
                                  href={safeCertAsset}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex min-h-9 items-center gap-1.5 border border-[#E4E6E9] bg-[#F5F6F7] px-3 py-1.5 text-xs font-medium text-[#111111] hover:border-[#111111]"
                                >
                                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>View Certificate PDF</span>
                                </a>
                              ) : (
                                <a
                                  href={safeCertAsset}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-block border border-[#E4E6E9] transition-colors hover:border-[#111111]"
                                >
                                  <img
                                    src={safeCertAsset}
                                    alt={`${cert.title} certificate issued by ${cert.issuer}`}
                                    loading="lazy"
                                    decoding="async"
                                    width={120}
                                    height={80}
                                    className="h-20 w-30 object-cover"
                                  />
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                        {safeCredentialUrl && (
                          <a
                            href={safeCredentialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-10 shrink-0 items-center gap-1 border border-[#E4E6E9] px-3 py-1.5 text-xs font-medium text-[#111111] transition-colors hover:border-[#111111] hover:bg-[#8CCFFF]/25"
                          >
                            <span>Verify</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="mt-6 border border-[#E4E6E9] bg-[#F5F6F7] p-7 sm:p-8">
                  <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#666666]">
                    Continuing Education
                  </p>
                  <p className="mt-3 text-base font-medium text-[#111111]">
                    Verified certifications and credentials will appear here as issued.
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#666666]">
                    Additional technical certifications and professional training credentials are published directly to this section.
                  </p>
                </div>
              )}
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
