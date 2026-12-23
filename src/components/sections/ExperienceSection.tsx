import { Reveal } from '@/components/ui/Reveal';
import type { Experience } from '@/types/portfolio';

interface ExperienceSectionProps {
  experiences: Experience[];
}

export function ExperienceSection({ experiences }: ExperienceSectionProps) {
  return (
    <section
      id="experience"
      tabIndex={-1}
      className="border-b border-[#E4E6E9] bg-[#F5F6F7] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <Reveal>
          <div className="flex flex-col justify-between gap-4 border-b border-[#111111]/15 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#666666]">
                <span className="text-[#111111]">02</span> / Professional Experience
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-[#111111] sm:text-4xl">
                Work History
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#666666]">
              Practical engineering and visual design experience delivering production web interfaces.
            </p>
          </div>
        </Reveal>

        <div className="mt-12 space-y-10">
          {experiences.length === 0 ? (
            <div className="border border-dashed border-[#C9CDD3] bg-white p-10 text-center">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#666666]">
                Work History
              </p>
              <p className="mt-2 text-sm text-[#111111]">
                No published experience entries yet. Add work history from the Admin Dashboard.
              </p>
            </div>
          ) : (
            experiences.map((exp, idx) => (
            <Reveal key={exp.id} delay={idx * 0.06}>
              <article className="grid grid-cols-1 gap-8 border border-[#E4E6E9] bg-white p-6 sm:p-8 lg:grid-cols-12 lg:p-10">
                {/* Timeline Metadata Column */}
                <div className="lg:col-span-4 lg:border-r lg:border-[#E4E6E9] lg:pr-8">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`inline-block h-2.5 w-2.5 ${
                        exp.is_current ? 'bg-[#8CCFFF]' : 'bg-[#111111]'
                      }`}
                    />
                    <span className="font-mono text-xs font-medium uppercase tracking-[0.12em] text-[#111111]">
                      {exp.start_date} — {exp.is_current ? 'Present' : exp.end_date || 'Present'}
                    </span>
                  </div>

                  <p className="mt-4 font-display text-xl font-bold text-[#111111]">
                    {exp.company}
                  </p>
                  <p className="mt-1 text-sm text-[#666666]">
                    {exp.employment_type} · {exp.location}
                  </p>
                </div>

                {/* Role & Responsibilities Column */}
                <div className="lg:col-span-8 lg:pl-2">
                  <h3 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#111111]">
                    {exp.role}
                  </h3>
                  {exp.summary && (
                    <p className="mt-3 text-[15.5px] leading-relaxed text-[#666666]">
                      {exp.summary}
                    </p>
                  )}

                  {exp.responsibilities.length > 0 && (
                    <div className="mt-6 border-t border-[#E4E6E9] pt-6">
                      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                        Key Responsibilities
                      </p>
                      <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {exp.responsibilities.map((item, itemIdx) => (
                          <li
                            key={itemIdx}
                            className="flex items-start gap-3 text-sm leading-relaxed text-[#111111]"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-2 inline-block h-1.5 w-1.5 shrink-0 bg-[#8CCFFF]"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </article>
            </Reveal>
          ))
          )}
        </div>
      </div>
    </section>
  );
}
