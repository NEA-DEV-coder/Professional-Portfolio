import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Code2, ExternalLink } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ProjectVisualPlate } from '@/components/portfolio/ProjectVisualPlate';
import { Reveal } from '@/components/ui/Reveal';
import { usePortfolio } from '@/context/usePortfolio';
import { fetchProjectBySlug } from '@/lib/portfolioService';
import { sanitizeExternalUrl } from '@/lib/security';
import { isSupabaseConfigured } from '@/lib/supabase';
import { usePageMeta } from '@/lib/seo';
import type { Project } from '@/types/portfolio';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data, isLoading: isPortfolioLoading } = usePortfolio();

  const hasAuthoritativeList = !isSupabaseConfigured || data.source === 'supabase';
  const cachedProject = hasAuthoritativeList
    ? (data.projects.find((p) => p.slug === slug) ?? null)
    : null;

  const [fetchedState, setFetchedState] = useState<{
    slug: string | undefined;
    project: Project | null;
    error: string | null;
  }>({ slug: undefined, project: null, error: null });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (cachedProject || !slug) {
      return;
    }

    let cancelled = false;
    void fetchProjectBySlug(slug)
      .then((fetched) => {
        if (!cancelled) {
          setFetchedState({ slug, project: fetched, error: null });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setFetchedState({
            slug,
            project: null,
            error: err instanceof Error ? err.message : 'Unable to load project.',
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [slug, cachedProject]);

  const loading =
    !cachedProject &&
    Boolean(slug) &&
    (isPortfolioLoading || fetchedState.slug !== slug);
  const project = cachedProject ?? (fetchedState.slug === slug ? fetchedState.project : null);
  const fetchError = !cachedProject && fetchedState.slug === slug ? fetchedState.error : null;

  usePageMeta({
    title: project
      ? `${project.title} — ${project.category} | ${data.profile.full_name}`
      : `Project Not Found — ${data.profile.full_name}`,
    description: project
      ? `${project.short_description} Built with ${project.tech_stack.join(', ')} by ${data.profile.full_name}, Frontend Developer.`
      : 'Requested project case study could not be located.',
    path: slug ? `/projects/${slug}` : '/projects',
    type: 'article',
    image: project?.cover_image_url || '/og-image.png',
    imageAlt: project
      ? project.cover_image_alt || `${project.title} — ${project.category} by ${data.profile.full_name}`
      : `${data.profile.full_name} — Frontend Developer`,
  });

  const safeLiveUrl = sanitizeExternalUrl(project?.live_url);
  const safeGithubUrl = sanitizeExternalUrl(project?.github_url);

  const currentIndex = project
    ? data.projects.findIndex((p) => p.slug === project.slug)
    : -1;
  const prevProject =
    currentIndex > 0 ? data.projects[currentIndex - 1] : null;
  const nextProject =
    currentIndex >= 0 && currentIndex < data.projects.length - 1
      ? data.projects[currentIndex + 1]
      : null;

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#111111]">
      <Navbar fullName={data.profile.full_name} />

      <main id="main-content" className="flex-1">
        {loading ? (
          <div className="mx-auto max-w-[1280px] px-5 py-24 sm:px-8 lg:px-12">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#666666]">
              Loading project…
            </p>
          </div>
        ) : !project ? (
          <div className="mx-auto max-w-[1280px] px-5 py-24 sm:px-8 lg:px-12">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#666666]">
              404 / Project
            </p>
            <h1 className="mt-4 font-display text-3xl font-bold text-[#111111] sm:text-4xl">
              {fetchError ? 'Unable to load project' : 'Project not found'}
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#666666]">
              {fetchError ||
                'The project you requested does not exist or is currently unpublished.'}
            </p>
            <Link
              to="/#projects"
              className="focus-on-dark mt-8 inline-flex min-h-11 items-center gap-2 bg-[#111111] px-5 py-3 text-sm font-medium text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return to Selected Work</span>
            </Link>
          </div>
        ) : (
          <article>
            {/* Editorial Project Header */}
            <div className="border-b border-[#E4E6E9] bg-white pt-12 pb-14 sm:pt-16 sm:pb-18">
              <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
                <Link
                  to="/#projects"
                  className="inline-flex min-h-10 items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#666666] transition-colors hover:text-[#111111]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Back to Selected Work</span>
                </Link>

                <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
                  <div className="lg:col-span-8">
                    <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.16em] text-[#666666]">
                      <span className="inline-block h-2 w-2 shrink-0 bg-[#8CCFFF]" aria-hidden="true" />
                      <span>{project.category}</span>
                    </p>
                    <h1 className="mt-4 font-display text-[1.9rem] leading-[1.1] font-bold tracking-[-0.035em] text-[#111111] sm:text-4xl lg:text-5xl xl:text-[3.5rem]">
                      {project.title}
                    </h1>
                    <p className="mt-5 max-w-[62ch] text-base leading-[1.7] text-[#666666] sm:text-lg">
                      {project.short_description}
                    </p>
                  </div>

                  {/* External Links or Honest Placeholder State */}
                  <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
                    {safeLiveUrl ? (
                      <a
                        href={safeLiveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="focus-on-dark inline-flex min-h-11 items-center gap-2 border border-[#111111] bg-[#111111] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#111111]/88 active:translate-y-px"
                      >
                        <ExternalLink className="h-4 w-4 text-[#8CCFFF]" aria-hidden="true" />
                        <span>Visit Live Project</span>
                      </a>
                    ) : (
                      <span className="inline-flex min-h-11 items-center border border-[#E4E6E9] bg-[#F5F6F7] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#666666]">
                        Live Demo · On Request
                      </span>
                    )}

                    {safeGithubUrl ? (
                      <a
                        href={safeGithubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-2 border border-[#111111] bg-white px-5 py-3 text-sm font-medium text-[#111111] transition-colors hover:bg-[#8CCFFF]/25 active:translate-y-px"
                      >
                        <Code2 className="h-4 w-4" aria-hidden="true" />
                        <span>View Source</span>
                      </a>
                    ) : (
                      <span className="inline-flex min-h-11 items-center border border-[#E4E6E9] bg-[#F5F6F7] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#666666]">
                        Source Code · On Request
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Cover Plate */}
            <div className="border-b border-[#E4E6E9] bg-[#F5F6F7] py-10 sm:py-14">
              <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
                <Reveal>
                  <ProjectVisualPlate
                    slug={project.slug}
                    title={project.title}
                    category={project.category}
                    coverImageUrl={project.cover_image_url}
                    coverImageAlt={project.cover_image_alt}
                    priority
                  />
                </Reveal>
              </div>
            </div>

            {/* Editorial Case Study Body */}
            <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
              <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
                {/* Metadata Sidebar */}
                <aside className="lg:col-span-4">
                  <dl className="divide-y divide-[#E4E6E9] border-t border-b border-[#E4E6E9]">
                    <div className="py-4">
                      <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                        Category
                      </dt>
                      <dd className="mt-1.5 text-sm font-medium text-[#111111]">
                        {project.category}
                      </dd>
                    </div>
                    <div className="py-4">
                      <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                        Role
                      </dt>
                      <dd className="mt-1.5 text-sm font-medium text-[#111111]">
                        {project.role || 'Frontend Developer'}
                      </dd>
                    </div>
                    <div className="py-4">
                      <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                        Technology Stack
                      </dt>
                      <dd className="mt-2.5">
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
                      </dd>
                    </div>
                  </dl>
                </aside>

                {/* Detailed Write-up */}
                <div className="space-y-10 lg:col-span-8 lg:pl-6">
                  {project.full_description && (
                    <section>
                      <h2 className="font-display text-2xl font-bold text-[#111111]">
                        Overview
                      </h2>
                      <p className="mt-4 text-base leading-[1.8] text-[#666666]">
                        {project.full_description}
                      </p>
                    </section>
                  )}

                  {project.problem_statement && (
                    <section className="border-t border-[#E4E6E9] pt-8">
                      <h2 className="font-display text-2xl font-bold text-[#111111]">
                        The Challenge
                      </h2>
                      <p className="mt-4 text-base leading-[1.8] text-[#666666]">
                        {project.problem_statement}
                      </p>
                    </section>
                  )}

                  {project.solution_approach && (
                    <section className="border-t border-[#E4E6E9] pt-8">
                      <h2 className="font-display text-2xl font-bold text-[#111111]">
                        Engineering Approach
                      </h2>
                      <p className="mt-4 text-base leading-[1.8] text-[#666666]">
                        {project.solution_approach}
                      </p>
                    </section>
                  )}

                  {project.key_features.length > 0 && (
                    <section className="border-t border-[#E4E6E9] pt-8">
                      <h2 className="font-display text-2xl font-bold text-[#111111]">
                        Key Capabilities
                      </h2>
                      <ul className="mt-5 space-y-3.5">
                        {project.key_features.map((feat, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-3 text-base leading-relaxed text-[#111111]"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-2.5 inline-block h-1.5 w-1.5 shrink-0 bg-[#8CCFFF]"
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                </div>
              </div>

              {/* Project Pagination */}
              <nav
                aria-label="Project navigation"
                className="mt-20 grid grid-cols-1 gap-4 border-t border-[#111111] pt-8 sm:grid-cols-2"
              >
                <div>
                  {prevProject && (
                    <Link
                      to={`/projects/${prevProject.slug}`}
                      className="group inline-flex flex-col gap-1"
                    >
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-[#666666]">
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        Previous Project
                      </span>
                      <span className="font-display text-lg font-bold text-[#111111] group-hover:underline group-hover:decoration-[#8CCFFF] group-hover:decoration-2 group-hover:underline-offset-4">
                        {prevProject.title}
                      </span>
                    </Link>
                  )}
                </div>
                <div className="sm:text-right">
                  {nextProject && (
                    <Link
                      to={`/projects/${nextProject.slug}`}
                      className="group inline-flex flex-col gap-1 sm:items-end"
                    >
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-[#666666]">
                        Next Project
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span className="font-display text-lg font-bold text-[#111111] group-hover:underline group-hover:decoration-[#8CCFFF] group-hover:decoration-2 group-hover:underline-offset-4">
                        {nextProject.title}
                      </span>
                    </Link>
                  )}
                </div>
              </nav>
            </div>
          </article>
        )}
      </main>

      <Footer profile={data.profile} socialLinks={data.socialLinks} />
    </div>
  );
}
