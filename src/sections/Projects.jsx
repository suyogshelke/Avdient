import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import Button from '../components/Button';
import ProjectCard from '../components/ProjectCard';
import ProjectModal from '../components/ProjectModal';
import { projectsData } from '../data/siteConfig';

gsap.registerPlugin(ScrollTrigger);

export default function ProjectsSection({ featuredOnly = true }) {
  const sectionRef = useRef(null);
  const [selectedProject, setSelectedProject] = useState(null);

  const projects = featuredOnly
    ? projectsData.filter((item) => item.featured)
    : projectsData;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.project-stagger', {
        y: 28,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 84%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-20 sm:py-24 bg-slate-50/55 border-t border-slate-200/70">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between mb-12">
          <div className="max-w-2xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-blue-600">
              Our Work
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-950 sm:text-4xl">
              Featured platforms &amp; case studies
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Products engineered inside AVDIENT — from civic orchestration with{' '}
              <span className="font-semibold text-slate-900">CiviGo</span> to SaaS intelligence with{' '}
              <span className="font-semibold text-slate-900">SubTrack</span>.
            </p>
          </div>
          <Button to="/work" variant="glass" size="md">
            View All Case Studies
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-7 lg:grid-cols-2">
          {projects.map((project) => (
            <div key={project.id} className="project-stagger">
              <ProjectCard project={project} onSelect={setSelectedProject} />
            </div>
          ))}
        </div>
      </div>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}

