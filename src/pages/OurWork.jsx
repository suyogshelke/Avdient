import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { BriefcaseBusiness } from 'lucide-react';
import BrandBadge from '../components/BrandBadge';
import ProjectCard from '../components/ProjectCard';
import ProjectModal from '../components/ProjectModal';
import ContactCTA from '../sections/Contact';
import { projectsData } from '../data/siteConfig';

export default function OurWork() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedProject, setSelectedProject] = useState(null);

  const categories = useMemo(
    () => ['All', ...new Set(projectsData.map((item) => item.category))],
    []
  );

  const filteredProjects = useMemo(
    () =>
      activeCategory === 'All'
        ? projectsData
        : projectsData.filter((item) => item.category === activeCategory),
    [activeCategory]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="bg-white pt-24 sm:pt-28"
    >
      <section className="relative pb-12 overflow-hidden">
        <div
          aria-hidden="true"
          className="bg-architectural-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,black_25%,transparent_100%)]"
        />
        <div className="relative mx-auto max-w-6xl px-6">
          <BrandBadge className="mb-8 sm:mb-10" />
          <div className="max-w-3xl space-y-5">
            <span className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-blue-700">
              <BriefcaseBusiness className="h-3.5 w-3.5" />
              Our Work &amp; Case Studies
            </span>
            <h1 className="font-display text-4xl font-extrabold text-slate-950 sm:text-5xl">
              Platforms &amp; products built for measurable impact.
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-slate-600">
              Explore flagship AVDIENT platforms like <span className="font-semibold text-slate-900">CiviGo</span> and <span className="font-semibold text-slate-900">SubTrack</span>, alongside enterprise AI and automation deployments. Click any card to inspect the architecture.
            </p>
          </div>

          <div className="mt-10 flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={[
                    'relative rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer',
                    active ? 'text-white' : 'glass-surface text-slate-700 hover:text-blue-700',
                  ].join(' ')}
                >
                  {active && (
                    <motion.span
                      layoutId="work-filter-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-blue-600 shadow-sm -z-10"
                    />
                  )}
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-12 pb-20 bg-slate-50/55 border-y border-slate-200/70">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-2">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onSelect={setSelectedProject}
              />
            ))}
          </div>
        </div>
      </section>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <ContactCTA />
    </motion.div>
  );
}

