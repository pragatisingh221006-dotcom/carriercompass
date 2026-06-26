import { CheckCircle2, Circle, BookOpen, Briefcase, Folder } from "lucide-react";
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

              {step.skills?.length > 0 && (
                <Section
                  icon={<BookOpen className="w-4 h-4 text-indigo-600" />}
                  label="Skills to learn"
                  items={step.skills}
                />
              )}
              {step.projects?.length > 0 && (
                <Section
                  icon={<Folder className="w-4 h-4 text-indigo-600" />}
                  label="Projects"
                  items={step.projects}
                />
              )}
              {step.portfolio?.length > 0 && (
                <Section
                  icon={<Briefcase className="w-4 h-4 text-indigo-600" />}
                  label="Portfolio"
                  items={step.portfolio}
                />
              )}
              {step.resources?.length > 0 && (
                <Section
                  icon={<BookOpen className="w-4 h-4 text-indigo-600" />}
                  label="Resources"
                  items={step.resources}
                />
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
};

const Section = ({ icon, label, items }) => (
  <div className="mt-4">
    <div className="flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-slate-600">
      {icon}
      {label}
    </div>
    <ul className="mt-2 flex flex-wrap gap-2">
      {items.map((it, i) => (
        <li
          key={i}
          className="text-xs px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100"
        >
          {it}
        </li>
      ))}
    </ul>
  </div>
);

export default Roadmap;
