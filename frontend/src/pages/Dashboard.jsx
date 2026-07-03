import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Target, TrendingUp, AlertCircle, CheckCircle2, BookOpen, RefreshCw, Loader2, Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import Header from "@/components/Header";
import ReadinessGauge from "@/components/ReadinessGauge";
import Roadmap from "@/components/Roadmap";
import EventsPanel from "@/components/EventsPanel";
import { getProfileId, getProfile, updateProgress, analyze } from "@/lib/api";

export default function Dashboard() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);

  const load = async () => {
    const id = getProfileId();
    if (!id) { navigate("/onboarding"); return; }
    try {
      const p = await getProfile(id);
      if (!p.analysis) { navigate("/onboarding"); return; }
      setProfile(p);
    } catch {
      toast.error("Could not load profile");
      navigate("/");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const toggleStep = async (stepId, completed) => {
    if (!profile) return;
    const newProgress = { ...(profile.progress || {}), [stepId]: completed };
    setProfile({ ...profile, progress: newProgress });
    try { await updateProgress(profile.id, stepId, completed); }
    catch { toast.error("Failed to update progress"); }
  };

  const handleRegenerate = async () => {
    if (!profile?.career_goal) return;
    setRegenerating(true);
    try {
      await analyze(profile.id, profile.career_goal);
      toast.success("Roadmap refreshed");
      await load();
    } catch {
      toast.error("Failed to regenerate");
    } finally {
      setRegenerating(false);
    }
  };

  const progressPct = useMemo(() => {
    const steps = profile?.roadmap?.steps || [];
    if (!steps.length) return 0;
    const done = steps.filter((s) => profile.progress?.[s.id]).length;
    return Math.round((done / steps.length) * 100);
  }, [profile]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto" />
          <p className="text-slate-600 mt-4">Loading your dashboard…</p>
        </div>
      </div>
    );
  }
  if (!profile) return null;

  const a = profile.analysis;
  const steps = profile.roadmap?.steps || [];

  return (
    <div className="min-h-screen bg-slate-50" data-testid="dashboard-page">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header row */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="text-xs font-bold tracking-[0.2em] uppercase text-indigo-500">Welcome back</span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 mt-2" data-testid="dashboard-greeting">
              Hi {profile.name.split(" ")[0]}, here's your compass.
            </h1>
            <p className="text-slate-600 mt-1">
              Target career:{" "}
              <span className="font-semibold text-slate-900" data-testid="dashboard-career-title">{a.career_title}</span>
            </p>
          </div>
          <div className="flex gap-2">
            <Button data-testid="dashboard-change-career" variant="outline" onClick={() => navigate("/onboarding")}>
              Change career
            </Button>
            <Button data-testid="dashboard-regenerate" onClick={handleRegenerate} disabled={regenerating}
              className="bg-indigo-600 hover:bg-indigo-700 text-white">
              {regenerating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
              Refresh analysis
            </Button>
          </div>
        </div>

        {/* Top grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
          {/* Readiness card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col items-center text-center cc-fade-up" data-testid="readiness-card">
            <span className="text-xs font-bold tracking-[0.2em] uppercase text-indigo-500">Readiness score</span>
            <div className="mt-4"><ReadinessGauge score={a.readiness_score} /></div>
            <p className="text-sm text-slate-600 mt-4 leading-relaxed">{a.summary}</p>
          </div>

          {/* Strengths */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm cc-fade-up" data-testid="strengths-card" style={{ animationDelay: "0.05s" }}>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 grid place-items-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-semibold text-slate-900">Your strengths</h3>
            </div>
            <p className="text-sm text-slate-500 mt-1">What you've already got going for you.</p>
            <div className="mt-4 flex flex-wrap gap-2" data-testid="strengths-list">
              {(a.strengths || []).map((s, i) => (
                <Badge key={i} className="bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-50">{s}</Badge>
              ))}
              {(a.strengths || []).length === 0 && <p className="text-sm text-slate-400">Nothing flagged yet.</p>}
            </div>
            {(a.strength_areas || []).length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Strength areas</p>
                <ul className="mt-2 space-y-1">
                  {a.strength_areas.map((s, i) => (
                    <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-600 mt-1 shrink-0" />{s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Missing skills */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm cc-fade-up" data-testid="missing-skills-card" style={{ animationDelay: "0.1s" }}>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 grid place-items-center">
                <AlertCircle className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-semibold text-slate-900">Skill gaps</h3>
            </div>
            <p className="text-sm text-slate-500 mt-1">Close these to unlock your career.</p>
            <div className="mt-4 flex flex-wrap gap-2" data-testid="missing-skills-list">
              {(a.missing_skills || []).map((s, i) => (
                <Badge key={i} className="bg-amber-50 text-amber-700 border border-amber-100 hover:bg-amber-50">{s}</Badge>
              ))}
              {(a.missing_skills || []).length === 0 && <p className="text-sm text-slate-400">No gaps detected — nice!</p>}
            </div>
            {(a.improvement_areas || []).length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Improvement areas</p>
                <ul className="mt-2 space-y-1">
                  {a.improvement_areas.map((s, i) => (
                    <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                      <Target className="w-3.5 h-3.5 text-amber-600 mt-1 shrink-0" />{s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mt-6" data-testid="progress-tracker">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              <h3 className="font-display text-lg font-semibold text-slate-900">Roadmap progress</h3>
            </div>
            <span className="font-display text-2xl font-bold text-slate-900" data-testid="progress-percent">{progressPct}%</span>
          </div>
          <div className="mt-3 h-3 w-full bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-600 rounded-full transition-all duration-700"
              style={{ width: `${progressPct}%` }} />
          </div>
          <p className="text-sm text-slate-500 mt-2">
            {steps.filter((s) => profile.progress?.[s.id]).length} of {steps.length} milestones complete
          </p>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="roadmap" className="mt-8" data-testid="dashboard-tabs">
          <TabsList className="bg-white border border-slate-200 p-1 rounded-lg">
            <TabsTrigger value="roadmap" data-testid="tab-roadmap" className="data-[state=active]:bg-indigo-600 data-[state=active]:text-white">
              <BookOpen className="w-4 h-4 mr-2" /> Roadmap
            </TabsTrigger>
            <TabsTrigger value="skills" data-testid="tab-skills" className="data-[state=active]:bg-indigo-600 data-[state=active]:text-white">
              <Target className="w-4 h-4 mr-2" /> Skill matrix
            </TabsTrigger>
          </TabsList>

          <TabsContent value="roadmap" className="mt-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
              <h3 className="font-display text-xl font-semibold text-slate-900">
                {profile.roadmap?.duration_months || steps.length}-month roadmap
              </h3>
              <p className="text-slate-600 mt-1">Tick steps off as you complete them.</p>
              <div className="mt-6">
                <Roadmap steps={steps} progress={profile.progress || {}} onToggle={toggleStep} />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="skills" className="mt-6">
            <div className="grid sm:grid-cols-2 gap-6">
              <SkillBlock title="Current skills" items={a.current_skills} tone="indigo" testid="current-skills-block" />
              <SkillBlock title="Skills to learn" items={a.missing_skills} tone="amber" testid="missing-skills-block" />
            </div>
          </TabsContent>
        </Tabs>

        <EventsPanel
          profileId={profile.id}
          career={a.career_title}
          location={profile.location}
        />
      </div>
    </div>
  );
}

const SkillBlock = ({ title, items, tone, testid }) => {
  const cls = tone === "indigo"
    ? "bg-indigo-50 text-indigo-700 border-indigo-100"
    : "bg-amber-50 text-amber-700 border-amber-100";
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm" data-testid={testid}>
      <h3 className="font-display text-lg font-semibold text-slate-900">{title}</h3>
      <div className="mt-4 flex flex-wrap gap-2">
        {(items || []).length === 0
          ? <p className="text-sm text-slate-400">Nothing here yet.</p>
          : items.map((s, i) => (
              <span key={i} className={`text-sm px-3 py-1 rounded-full border ${cls}`}>{s}</span>
            ))}
      </div>
    </div>
  );
};
