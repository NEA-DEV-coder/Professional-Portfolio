import { Reveal } from '@/components/ui/Reveal';
import type { Skill, SkillCategory } from '@/types/portfolio';

interface SkillsSectionProps {
  skills: Skill[];
}

const CATEGORY_ORDER: { key: SkillCategory; index: string; subtitle: string }[] = [
  {
    key: 'Frontend',
    index: '01',
    subtitle: 'Interfaces, markup, styling, and interactive web architecture.',
  },
  {
    key: 'Backend & Database',
    index: '02',
    subtitle: 'Server-side APIs, relational data modeling, and Supabase integration.',
  },
  {
    key: 'Tools',
    index: '03',
    subtitle: 'Version control, interface design, and visual production software.',
  },
];

export function SkillsSection({ skills }: SkillsSectionProps) {
  return (
    <section
      id="skills"
      tabIndex={-1}
      className="border-b border-[#E4E6E9] bg-[#F5F6F7] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <Reveal>
          <div className="flex flex-col justify-between gap-4 border-b border-[#111111]/15 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#666666]">
                <span className="text-[#111111]">04</span> / Technical Skills
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-[#111111] sm:text-4xl">
                Tools &amp; Technologies
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#666666]">
              Focused on reliable, widely adopted web technologies and design tools used in production environments.
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {CATEGORY_ORDER.map((group, groupIdx) => {
            const groupSkills = skills.filter((s) => s.category === group.key);
            return (
              <Reveal key={group.key} delay={groupIdx * 0.06}>
                <div className="flex h-full flex-col border border-[#E4E6E9] bg-white p-7 sm:p-8">
                  <div className="flex items-center justify-between border-b border-[#E4E6E9] pb-5">
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                        {group.index}
                      </span>
                      <h3 className="mt-1 font-display text-xl font-bold tracking-[-0.02em] text-[#111111]">
                        {group.key}
                      </h3>
                    </div>
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 bg-[#8CCFFF]"
                    />
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#666666]">
                    {group.subtitle}
                  </p>

                  <ul className="mt-6 divide-y divide-[#E4E6E9] border-t border-[#E4E6E9]">
                    {groupSkills.map((skill, idx) => (
                      <li
                        key={skill.id}
                        className="flex items-center justify-between py-3.5 text-[15px]"
                      >
                        <span className="font-medium text-[#111111]">{skill.name}</span>
                        <span className="font-mono text-[11px] text-[#666666]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
