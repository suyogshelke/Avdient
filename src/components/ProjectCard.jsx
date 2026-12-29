import { ArrowUpRight } from 'lucide-react';
import GlassCard from './GlassCard';

export default function ProjectCard({ project, onSelect }) {
  return (
    <GlassCard
      className="group h-full p-5 sm:p-6 flex flex-col justify-between cursor-pointer"
      onClick={() => onSelect?.(project)}
    >
      <div>
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50">
          <img
            src={project.image}
            alt={`${project.name} architecture preview`}
            loading="lazy"
            className="h-52 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <div className="absolute left-3 top-3 flex items-center gap-2">
            <span className="glass-pill rounded-full px-3 py-1 font-mono text-[11px] font-semibold text-blue-700">
              {project.status}
            </span>
          </div>
        </div>

        <div className="mt-5 flex items-start justify-between gap-4">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
              {project.category} · {project.year}
            </span>
            <h3 className="mt-1 font-display text-2xl font-bold text-slate-950">
              {project.name}
            </h3>
          </div>
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition-all duration-300 group-hover:border-blue-300 group-hover:bg-blue-600 group-hover:text-white">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>

        <p className="mt-2 text-sm font-medium text-blue-700">{project.tagline}</p>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
          {project.summary}
        </p>
      </div>

      <div className="mt-6 space-y-4 border-t border-slate-200/70 pt-4">
        <div className="grid grid-cols-3 gap-2">
          {project.impact.map((metric) => (
            <div
              key={metric.label}
              className="rounded-xl border border-slate-200/70 bg-white/80 px-2.5 py-2"
            >
              <div className="font-display text-sm sm:text-base font-extrabold text-slate-950">
                {metric.value}
              </div>
              <div className="text-[11px] text-slate-500 truncate">{metric.label}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {project.stack.slice(0, 4).map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-slate-200/80 bg-white/85 px-2.5 py-0.5 font-mono text-[11px] text-slate-600"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </GlassCard>
  );
}

