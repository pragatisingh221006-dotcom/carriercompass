import { CheckCircle2, Circle, BookOpen, Briefcase, Folder, ExternalLink, Compass, Award } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

export const Roadmap = ({ steps = [], progress = {}, onToggle }) => {
  if (!steps.length) {
    return (
      <div className="text-center py-12 text-slate-500" data-testid="empty-roadmap">
        No roadmap yet.
      </div>
    );
  }
  return (
    <ol className="relative border-l-2 border-indigo-100 ml-4 space-y-8" data-testid="roadmap-list">
      {steps.map((step, idx) => {
        const done = !!progress[step.id];
        return (
          <li key={step.id || idx} className="ml-6" data-testid={`roadmap-step-${step.id || idx}`}>
            <span
              className={`absolute -left-[13px] flex items-center justify-center w-6 h-6 rounded-full ring-4 ring-white ${
                done ? "bg-emerald-500" : "bg-indigo-600"
              }`}
            >
              {done ? (
                <CheckCircle2 className="w-4 h-4 text-white" />
              ) : (
                <Circle className="w-3 h-3 text-white fill-white" />
              )}
            </span>
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:border-indigo-200 hover:-translate-y-0.5 transition-all">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold tracking-[0.2em] uppercase text-indigo-500">
                    Month {step.month}
                  </p>
                  <h4 className="font-display text-xl font-semibold text-slate-900 mt-1">
                    {step.title}
                  </h4>
                </div>
                <label className="flex items-center gap-2 cursor-pointer text-sm text-slate-600 shrink-0">
                  <Checkbox
                    data-testid={`roadmap-step-toggle-${step.id || idx}`}
                    checked={done}
                    onCheckedChange={(v) => onToggle && onToggle(step.id, !!v)}
                  />
                  Mark done
                </label>
              </div>

              {step.direction && (
                <div className="mt-4 p-4 rounded-lg bg-indigo-50/60 border border-indigo-100 flex items-start gap-3">
                  <Compass className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
                  <p className="text-sm text-slate-700 leading-relaxed">{step.direction}</p>
                </div>
              )}

              {step.skills?.length > 0 && (
                <ChipSection icon={<BookOpen className="w-4 h-4 text-indigo-600" />} label="Skills to learn" items={step.skills} />
              )}
              {step.projects?.length > 0 && (
                <ChipSection icon={<Folder className="w-4 h-4 text-indigo-600" />} label="Projects" items={step.projects} />
              )}
              {step.portfolio?.length > 0 && (
                <ChipSection icon={<Briefcase className="w-4 h-4 text-indigo-600" />} label="Portfolio" items={step.portfolio} />
              )}
              {step.resources?.length > 0 && (
                <ResourceSection items={step.resources} stepId={step.id || idx} />
              )}
              {step.free_certificates?.length > 0 && (
                <CertificateSection items={step.free_certificates} stepId={step.id || idx} />
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
};

const ChipSection = ({ icon, label, items }) => (
  <div className="mt-4">
    <div className="flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-slate-600">
      {icon}{label}
    </div>
    <ul className="mt-2 flex flex-wrap gap-2">
      {items.map((it, i) => (
        <li key={i} className="text-xs px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
          {it}
        </li>
      ))}
    </ul>
  </div>
);

const ResourceSection = ({ items, stepId }) => (
  <div className="mt-4">
    <div className="flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-slate-600">
      <BookOpen className="w-4 h-4 text-indigo-600" />
      Resources
    </div>
    <ul className="mt-2 grid sm:grid-cols-2 gap-2" data-testid={`resources-${stepId}`}>
      {items.map((it, i) => {
        const title = typeof it === "string" ? it : it.title || it.url || "Resource";
        const url = typeof it === "string" ? (it.startsWith("http") ? it : null) : it.url;
        if (url) {
          return (
            <li key={i}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                data-testid={`resource-link-${stepId}-${i}`}
                className="flex items-center justify-between gap-2 text-sm px-3 py-2 rounded-lg bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40 transition-colors group"
              >
                <span className="text-slate-700 truncate">{title}</span>
                <ExternalLink className="w-3.5 h-3.5 text-indigo-500 shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </a>
            </li>
          );
        }
        return (
          <li key={i} className="text-sm px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-700">
            {title}
          </li>
        );
      })}
    </ul>
  </div>
);

const CertificateSection = ({ items, stepId }) => (
  <div className="mt-4">
    <div className="flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-slate-600">
      <Award className="w-4 h-4 text-amber-600" />
      Free certifications
    </div>
    <ul className="mt-2 grid sm:grid-cols-2 gap-2" data-testid={`certs-${stepId}`}>
      {items.map((it, i) => {
        const title = it.title || it.name || "Certification";
        const provider = it.provider || "";
        const url = it.url;
        const inner = (
          <>
            <div className="flex items-center gap-2 min-w-0">
              <Award className="w-4 h-4 text-amber-600 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 truncate">{title}</p>
                {provider && <p className="text-xs text-slate-500 truncate">{provider} · Free</p>}
              </div>
            </div>
            {url && <ExternalLink className="w-3.5 h-3.5 text-amber-600 shrink-0" />}
          </>
        );
        return url ? (
          <li key={i}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`cert-link-${stepId}-${i}`}
              className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-amber-50/60 border border-amber-100 hover:bg-amber-50 hover:border-amber-200 transition-colors group"
            >
              {inner}
            </a>
          </li>
        ) : (
          <li key={i} className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-amber-50/60 border border-amber-100">
            {inner}
          </li>
        );
      })}
    </ul>
  </div>
);

export default Roadmap;
