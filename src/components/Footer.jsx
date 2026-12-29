import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail } from 'lucide-react';
import { companyInfo, servicesData } from '../data/siteConfig';

export default function Footer() {
  return (
    <footer className="relative border-t border-slate-200/80 bg-slate-50/70">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand summary */}
          <div className="md:col-span-5 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <img src="/images/avdient-icon.jpg" alt="AVDIENT" className="h-8 w-8 rounded-xl object-cover" />
              <span className="font-display text-lg font-extrabold tracking-[0.14em] text-slate-950">
                AVDIENT
              </span>
            </Link>
            <p className="text-sm font-semibold text-blue-700">
              {companyInfo.tagline}
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-slate-600">
              {companyInfo.subtitle}
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-xs">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Cloudflare Edge &amp; D1 Ready
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/" className="hover:text-blue-700 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-blue-700 transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/work" className="hover:text-blue-700 transition-colors">
                  Our Work
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-blue-700 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-blue-700 transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/track" className="hover:text-blue-700 transition-colors">
                  Track Enquiry
                </Link>
              </li>
            </ul>
          </div>

          {/* Capabilities */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
              Capabilities
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600">
              {servicesData.map((service) => (
                <li key={service.id}>
                  <Link
                    to={`/services#${service.id}`}
                    className="hover:text-blue-700 transition-colors"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Contact */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
              Connect
            </h3>
            <a
              href={`mailto:${companyInfo.email}`}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-900 hover:text-blue-700 transition-colors"
            >
              <Mail className="h-3.5 w-3.5 text-blue-600" />
              {companyInfo.email}
            </a>
            <ul className="space-y-2 pt-1 text-sm text-slate-600">
              {companyInfo.socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-blue-700 transition-colors"
                  >
                    {social.label}
                    <ArrowUpRight className="h-3 w-3 opacity-60" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-slate-200/80 pt-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {companyInfo.foundedYear} {companyInfo.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4 font-mono">
            <span>React · Tailwind CSS · Motion · GSAP · Cloudflare Pages</span>
            <Link
              to="/owner"
              className="text-slate-400 hover:text-blue-700 transition-colors"
            >
              Owner Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

