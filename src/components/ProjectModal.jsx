import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, CheckCircle2, X } from 'lucide-react';
import Button from './Button';

export default function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/35 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-surface relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl p-6 sm:p-8"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close case study"
              className="absolute right-5 top-5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="pr-10">
              <span className="glass-pill inline-block rounded-full px-3 py-1 font-mono text-[11px] font-semibold text-blue-700">
                {project.category} · {project.status}
              </span>
              <h2
                id="project-modal-title"
                className="mt-3 font-display text-2xl sm:text-3xl font-extrabold text-slate-950"
              >
                {project.name}
              </h2>
              <p className="mt-1 text-sm sm:text-base font-medium text-blue-700">
                {project.tagline}
              </p>
            </div>

            <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50">
              <img
                src={project.image}
                alt={`${project.name} system interface`}
                className="h-56 sm:h-72 w-full object-cover"
              />
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {project.impact.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-2xl border border-slate-200/80 bg-white/85 p-4"
                >
                  <div className="font-display text-2xl font-extrabold text-blue-700">
                    {metric.value}
                  </div>
                  <div className="mt-1 text-xs font-medium text-slate-600">
                    {metric.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-2xl border border-slate-200/70 bg-white/75 p-5">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Challenge
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {project.problem}
                </p>
              </div>
              <div className="rounded-2xl border border-blue-200/70 bg-blue-50/45 p-5">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-700">
                  AVDIENT Architecture
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {project.solution}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 pt-5">
              <div className="flex flex-wrap gap-2">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 font-mono text-xs text-slate-700"
                  >
                    <CheckCircle2 className="h-3 w-3 text-blue-600" />
                    {tech}
                  </span>
                ))}
              </div>
              <Button
                to={`/contact?service=${encodeURIComponent('SaaS Development')}&ref=${encodeURIComponent(project.name)}`}
                variant="primary"
                size="md"
              >
                Build Something Similar
                <ArrowUpRight className="h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

