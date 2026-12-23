import { Link } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import { usePortfolio } from '@/context/usePortfolio';
import { usePageMeta } from '@/lib/seo';

export function CvPage() {
  const { data } = usePortfolio();
  const { profile, experiences, projects, skills, education, certifications } = data;

  usePageMeta({
    title: `Curriculum Vitae — ${profile.full_name} | Frontend Developer ${profile.location}`,
    description: `Curriculum Vitae of ${profile.full_name}, React, JavaScript, and Tailwind CSS Frontend Developer based in ${profile.location}.`,
    path: '/cv',
  });

  const categories = ['Frontend', 'Backend & Database', 'Tools'] as const;

  return (
    <div className="min-h-screen bg-[#F5F6F7] py-10 text-[#111111]">
      <div className="no-print mx-auto mb-6 flex max-w-4xl flex-wrap items-center justify-between gap-4 px-5 sm:px-8">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#111111] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Portfolio</span>
        </Link>

        <button
          type="button"
          onClick={() => window.print()}
          className="focus-on-dark inline-flex min-h-11 items-center gap-2 bg-[#111111] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#111111]/90"
        >
          <Printer className="h-4 w-4 text-[#8CCFFF]" aria-hidden="true" />
          <span>Print / Save as PDF</span>
        </button>
      </div>

      <main
        id="main-content"
        className="mx-auto max-w-4xl border border-[#E4E6E9] bg-white p-8 sm:p-12"
      >
        <header className="border-b-2 border-[#111111] pb-6">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#666666]">
            {profile.availability_status} · {profile.location}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            {profile.full_name}
          </h1>
          <p className="mt-1 text-base font-medium text-[#666666]">
            {profile.professional_title}
          </p>
          {profile.contact_email && (
            <p className="mt-2 font-mono text-xs text-[#111111]">{profile.contact_email}</p>
          )}
        </header>

        <section className="mt-8">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#666666]">
            Profile
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#111111]">
            {profile.hero_subheadline}
          </p>
        </section>

        <section className="mt-8 border-t border-[#E4E6E9] pt-6">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#666666]">
            Professional Experience
          </h2>
          <div className="mt-4 space-y-6">
            {experiences.map((exp) => (
              <div key={exp.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-[#111111]">
                    {exp.role} — {exp.company}
                  </h3>
                  <span className="font-mono text-xs text-[#666666]">
                    {exp.start_date} – {exp.is_current ? 'Present' : exp.end_date}
                  </span>
                </div>
                <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-[#111111]/90">
                  {exp.responsibilities.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-8 border-t border-[#E4E6E9] pt-6">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#666666]">
            Selected Projects
          </h2>
          <div className="mt-4 space-y-4">
            {projects.map((proj) => (
              <div key={proj.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-[#111111]">
                    {proj.title}
                  </h3>
                  <span className="font-mono text-xs text-[#666666]">{proj.category}</span>
                </div>
                <p className="mt-1 text-sm text-[#666666]">{proj.short_description}</p>
                <p className="mt-1 font-mono text-xs text-[#111111]">
                  Stack: {proj.tech_stack.join(', ')}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-8 border-t border-[#E4E6E9] pt-6">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#666666]">
            Technical Skills
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {categories.map((cat) => (
              <div key={cat}>
                <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-[#111111]">
                  {cat}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#666666]">
                  {skills
                    .filter((s) => s.category === cat)
                    .map((s) => s.name)
                    .join(', ')}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-8 border-t border-[#E4E6E9] pt-6">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#666666]">
            Education &amp; Certifications
          </h2>
          <div className="mt-4 space-y-3">
            {education.map((edu) => (
              <div key={edu.id} className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-bold text-[#111111]">{edu.degree}</h3>
                  <p className="text-sm text-[#666666]">{edu.institution}</p>
                </div>
                <span className="font-mono text-xs text-[#666666]">{edu.graduation_date}</span>
              </div>
            ))}
            {certifications.map((cert) => (
              <div key={cert.id} className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-bold text-[#111111]">{cert.title}</h3>
                  <p className="text-xs text-[#666666]">{cert.issuer}</p>
                </div>
                <span className="font-mono text-xs text-[#666666]">{cert.issue_date}</span>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
