import { Link } from 'react-router-dom';
import { ArrowUpRight, Code2, ExternalLink } from 'lucide-react';
import { ProjectVisualPlate } from '@/components/portfolio/ProjectVisualPlate';
import { Reveal } from '@/components/ui/Reveal';
import { sanitizeExternalUrl } from '@/lib/security';
import type { Project } from '@/types/portfolio';

interface ProjectsSectionProps {
  projects: Project[];
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  return (
    <section
      id="projects"
      tabIndex={-1}
      className="border-b border-[#E4E6E9] bg-white py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <Reveal>
          <div className="flex flex-col justify-between gap-4 border-b border-[#111111]/15 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#666666]">
                <span className="text-[#111111]">03</span> / Featured Projects
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-[#111111] sm:text-4xl">
                Selected Work
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#666666]">
              Web and mobile applications designed and built with emphasis on clear architecture, responsive layout, and practical usability.
            </p>
          </div>
        </Reveal>

        <div className="mt-14 divide-y divide-[#E4E6E9]">
          {projects.length === 0 ? (
            <div className="border border-dashed border-[#C9CDD3] bg-[#F5F6F7] p-10 text-center">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#666666]">
                Selected Work
              </p>
              <p className="mt-2 text-sm text-[#111111]">
                No published projects are currently listed. Publish projects from the Admin Dashboard to display them here.
              </p>
            </div>
          ) : (
          projects.map((project, index) => {
            const indexLabel = String(index + 1).padStart(2, '0');
            const isEven = index % 2 === 1;
            const safeLiveUrl = sanitizeExternalUrl(project.live_url);
            const safeGithubUrl = sanitizeExternalUrl(project.github_url);

            return (
              <Reveal key={project.id} delay={0.04}>
                <article
                  className={`group grid grid-cols-1 items-center gap-8 py-14 first:pt-2 last:pb-0 lg:grid-cols-12 lg:gap-12`}
                >
                  {/* Large Editorial Project Plate */}
                  <div
                    className={`lg:col-span-7 ${isEven ? 'lg:order-2' : 'lg:order-1'}`}
                  >
                    <Link
                      to={`/projects/${project.slug}`}
                      aria-label={`View ${project.title} project details`}
                      className="block focus-visible:outline-2 focus-visible:outline-[#111111]"
                    >
                      <ProjectVisualPlate
                        slug={project.slug}
                        title={project.title}
                        category={project.category}
                        coverImageUrl={project.cover_image_url}
                        coverImageAlt={project.cover_image_alt}
                      />
                    </Link>
                  </div>

                  {/* Editorial Project Description */}
                  <div
                    className={`lg:col-span-5 ${isEven ? 'lg:order-1' : 'lg:order-2'}`}
                  >
                    <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.14em] text-[#666666]">
                      <span className="font-semibold text-[#111111]">{indexLabel}</span>
                      <span aria-hidden="true" className="h-px w-6 bg-[#8CCFFF]" />
                      <span>{project.category}</span>
                    </div>

                    <h3 className="mt-4 font-display text-2xl font-bold tracking-[-0.025em] text-[#111111] sm:text-3xl">
                      <Link
                        to={`/projects/${project.slug}`}
                        className="transition-colors hover:underline hover:decoration-[#8CCFFF] hover:decoration-2 hover:underline-offset-4"
                      >
                        {project.title}
                      </Link>
                    </h3>

                    <p className="mt-4 text-[15.5px] leading-[1.7] text-[#666666]">
                      {project.short_description}
                    </p>

                    {/* Clean Typographic Technology Stack */}
                    <div className="mt-6">
                      <p className="sr-only">Technologies used in {project.title}</p>
                      <ul className="flex flex-wrap gap-2">
                        {project.tech_stack.map((tech) => (
                          <li
                            key={tech}
                            className="border border-[#E4E6E9] bg-[#F5F6F7] px-2.5 py-1 font-mono text-[11.5px] text-[#111111]"
                          >
                            {tech}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Actions */}
                    <div className="mt-8 flex flex-wrap items-center gap-5 border-t border-[#E4E6E9] pt-6">
                      <Link
                        to={`/projects/${project.slug}`}
                        className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#111111] underline decoration-[#8CCFFF] decoration-2 underline-offset-4 transition-colors hover:decoration-[#111111]"
                      >
                        <span>View Project Details</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </Link>

                      {safeLiveUrl && (
                        <a
                          href={safeLiveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-[#666666] transition-colors hover:text-[#111111]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Live Demo</span>
                        </a>
                      )}

                      {safeGithubUrl && (
                        <a
                          href={safeGithubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-[#666666] transition-colors hover:text-[#111111]"
                        >
                          <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Repository</span>
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })
          )}
        </div>
      </div>
    </section>
  );
}
