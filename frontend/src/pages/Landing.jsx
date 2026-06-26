import { useNavigate } from "react-router-dom";
import { ArrowRight, Target, Sparkles, Map, ShieldCheck, Briefcase, BarChart3, GraduationCap, Users, Compass, Megaphone, Code2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";

const FEATURES = [
  {
    icon: <Target className="w-5 h-5" />,
    title: "Pinpoint skill gaps",
    body: "Upload your resume and we benchmark it against industry expectations for your dream career.",
  },
  {
    icon: <Sparkles className="w-5 h-5" />,
    title: "AI readiness score",
    body: "Get an instant 0–100 score showing how prepared you are — backed by Claude Sonnet 4.5.",
  },
  {
    icon: <Map className="w-5 h-5" />,
    title: "Monthly roadmap",
    body: "A personalized 4-month learning plan with skills, projects and portfolio pieces.",
  },
  {
    icon: <ShieldCheck className="w-5 h-5" />,
    title: "Track every step",
    body: "Check off milestones and watch your career readiness climb in real time.",
  },
];

const CAREERS = [
  { icon: <Megaphone className="w-5 h-5" />, label: "Digital Marketing" },
  { icon: <BarChart3 className="w-5 h-5" />, label: "Data Analyst" },
  { icon: <Briefcase className="w-5 h-5" />, label: "Business Analyst" },
  { icon: <GraduationCap className="w-5 h-5" />, label: "Teacher" },
  { icon: <Users className="w-5 h-5" />, label: "HR Executive" },
  { icon: <Compass className="w-5 h-5" />, label: "Product Manager" },
  { icon: <Code2 className="w-5 h-5" />, label: "Software Developer" },
];

export default function Landing() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-slate-50" data-testid="landing-page">
      <Header />

      {/* HERO */}
      <section className="relative cc-spotlight">
        <div className="absolute inset-0 cc-grid-bg opacity-50 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 cc-fade-up">
              <span
                data-testid="hero-overline"
                className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em] uppercase text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-full"
              >
                <Sparkles className="w-3.5 h-3.5" /> AI-powered career intelligence
              </span>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 mt-6 leading-[1.05]">
                Know exactly what stands between you and your{" "}
                <span className="text-indigo-600">dream career.</span>
              </h1>
              <p className="text-lg text-slate-600 mt-6 max-w-2xl leading-relaxed">
                Upload your resume, pick a career, and get a personalised readiness score with a
                month-by-month roadmap of skills, projects and portfolio pieces.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button
                  data-testid="hero-cta-start"
                  size="lg"
                  onClick={() => navigate("/onboarding")}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-base px-6 py-6 rounded-lg shadow-sm group"
                >
                  Start free analysis
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button
                  data-testid="hero-cta-careers"
                  variant="outline"
                  size="lg"
                  onClick={() => document.getElementById("careers")?.scrollIntoView({ behavior: "smooth" })}
                  className="text-base px-6 py-6 rounded-lg border-slate-200"
                >
                  Browse careers
                </Button>
              </div>
              <div className="mt-10 flex items-center gap-6 text-sm text-slate-500">
                <div>
                  <p className="font-display text-2xl font-bold text-slate-900">7</p>
                  <p>career paths</p>
                </div>
                <div className="w-px h-10 bg-slate-200" />
                <div>
                  <p className="font-display text-2xl font-bold text-slate-900">4 mo</p>
                  <p>avg roadmap</p>
                </div>
                <div className="w-px h-10 bg-slate-200" />
                <div>
                  <p className="font-display text-2xl font-bold text-slate-900">PDF</p>
                  <p>resume parsing</p>
                </div>
              </div>
            </div>

            {/* Right card: mock dashboard */}
            <div className="lg:col-span-5 cc-fade-up" style={{ animationDelay: "0.1s" }}>
              <div className="relative">
                <div className="absolute -inset-4 bg-indigo-600/10 rounded-3xl blur-2xl" />
                <div className="relative bg-white border border-slate-200 rounded-2xl shadow-xl p-6">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tracking-[0.2em] uppercase text-indigo-500">
                      Readiness
                    </span>
                    <span className="text-xs text-slate-400">Digital Marketing</span>
                  </div>
                  <div className="mt-4 flex items-end gap-4">
                    <p className="font-display text-6xl font-bold text-slate-900 leading-none">72</p>
                    <p className="text-slate-500 pb-2">/ 100</p>
                  </div>
                  <div className="mt-3 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-600 rounded-full" style={{ width: "72%" }} />
                  </div>
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <Mini label="Strengths" items={["Communication", "Canva", "Content"]} tone="emerald" />
                    <Mini label="Missing" items={["SEO", "GA4", "Meta Ads"]} tone="amber" />
                  </div>
                  <div className="mt-6 border-t border-slate-100 pt-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Next up</p>
                    <p className="text-sm text-slate-700 mt-1">Month 1 · Learn SEO Basics</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20" data-testid="features-section">
        <div className="max-w-2xl">
          <span className="text-xs font-bold tracking-[0.2em] uppercase text-indigo-500">How it works</span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 mt-3">
            Four steps. One clear path forward.
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">
          {FEATURES.map((f, i) => (
            <div
              key={i}
              data-testid={`feature-card-${i}`}
              className="bg-white border border-slate-200 rounded-xl p-6 hover:-translate-y-1 hover:shadow-md hover:border-indigo-200 transition-all"
            >
              <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 grid place-items-center">
                {f.icon}
              </div>
              <h3 className="font-display text-lg font-semibold text-slate-900 mt-4">{f.title}</h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CAREERS */}
      <section id="careers" className="bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20" data-testid="careers-section">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <span className="text-xs font-bold tracking-[0.2em] uppercase text-indigo-500">Career paths</span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 mt-3">
                Built for in-demand roles.
              </h2>
            </div>
            <Button
              data-testid="careers-cta"
              onClick={() => navigate("/onboarding")}
              className="bg-slate-900 hover:bg-slate-800 text-white self-start"
            >
              Pick yours
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4 mt-10">
            {CAREERS.map((c, i) => (
              <div
                key={i}
                data-testid={`career-chip-${i}`}
                className="flex flex-col items-center text-center gap-2 p-4 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-slate-900 text-white grid place-items-center">
                  {c.icon}
                </div>
                <p className="text-sm font-medium text-slate-700 mt-1">{c.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="bg-slate-900 rounded-2xl p-10 sm:p-14 text-center relative overflow-hidden">
          <div className="absolute inset-0 cc-grid-bg opacity-10" />
          <div className="relative">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
              Your roadmap is one upload away.
            </h2>
            <p className="text-slate-300 mt-3 max-w-xl mx-auto">
              Get clarity in under two minutes. No signup required.
            </p>
            <Button
              data-testid="cta-final-start"
              size="lg"
              onClick={() => navigate("/onboarding")}
              className="bg-indigo-600 hover:bg-indigo-700 text-white mt-8 px-6 py-6 text-base rounded-lg"
            >
              Start free analysis
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-500">
        Career Compass · Built for ambitious students.
      </footer>
    </div>
  );
}

const Mini = ({ label, items, tone }) => {
  const toneCls = tone === "emerald"
    ? "bg-emerald-50 text-emerald-700 border-emerald-100"
    : "bg-amber-50 text-amber-700 border-amber-100";
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</p>
      <div className="flex flex-wrap gap-1.5 mt-2">
        {items.map((it, i) => (
          <span key={i} className={`text-[11px] px-2 py-0.5 rounded-full border ${toneCls}`}>
            {it}
          </span>
        ))}
      </div>
    </div>
  );
};
