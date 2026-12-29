import {
  ArrowUpRight,
  Cpu,
  Globe,
  Layers,
  Smartphone,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import GlassCard from './GlassCard';

const ICON_MAP = {
  Globe,
  Cpu,
  Smartphone,
  Sparkles,
  Layers,
  Workflow,
};

export default function ServiceCard({ service, index = 0, detailed = false }) {
  const Icon = ICON_MAP[service.icon] || Layers;

  return (
    <GlassCard className="h-full p-6 sm:p-7 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-200/80 bg-gradient-to-br from-blue-50 to-sky-50 text-blue-600 shadow-xs">
            <Icon className="h-5 w-5" />
          </div>
          <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-400">
            0{index + 1} · {service.category}
          </span>
        </div>

        <h3 className="mt-5 font-display text-xl font-bold text-slate-950">
          {service.title}
        </h3>

        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
          {detailed ? service.description : service.shortDesc}
        </p>

        {detailed && (
          <ul className="mt-5 space-y-2 border-t border-slate-200/70 pt-4">
            {service.deliverables.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2 text-xs sm:text-sm text-slate-700"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200/60">
        <div className="flex flex-wrap gap-1.5">
          {service.stack.slice(0, 3).map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-slate-200/80 bg-white/80 px-2.5 py-0.5 font-mono text-[11px] text-slate-600"
            >
              {tech}
            </span>
          ))}
        </div>

        <Link
          to={detailed ? `/contact?service=${encodeURIComponent(service.title)}` : `/services#${service.id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800 transition-colors"
        >
          {detailed ? 'Scope project' : 'Explore'}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </GlassCard>
  );
}

