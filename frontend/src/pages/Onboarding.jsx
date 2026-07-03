import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowRight, ArrowLeft, Upload, FileText, X, Loader2, Sparkles,
  Megaphone, BarChart3, Briefcase, GraduationCap, Users, Compass, Code2, Check,
  Sigma, Cpu, Palette, Brush, ShieldCheck, Cloud, Smartphone, LineChart, Calculator,
  Video, Landmark, Rocket, Handshake, HeartPulse,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/Header";
import {
  fetchCareers, createProfile, uploadResume, analyze, setProfileId, getProfileId, getProfile,
} from "@/lib/api";

const STEPS = ["Profile", "Resume", "Career", "Analyze"];

const SKILL_PRESETS = [
  "Python", "JavaScript", "SQL", "Excel", "MS Office", "Communication",
  "Leadership", "Public Speaking", "Content Writing", "Copywriting",
  "Canva", "Photoshop", "Figma", "Data Analysis", "Project Management",
  "Teamwork", "Problem Solving", "Marketing", "Sales", "Customer Service",
  "Time Management", "Critical Thinking", "Research", "Presentation",
  "HTML/CSS", "React", "Node.js", "Java", "Social Media", "SEO",
  "Google Analytics", "PowerPoint", "Public Relations", "Photography",
  "Video Editing", "Machine Learning",
];

const INTEREST_PRESETS = [
  "Technology", "Marketing", "Finance", "Design", "Data", "AI / ML",
  "Product", "Startups", "Content Creation", "Photography", "Writing",
  "Reading", "Sports", "Music", "Travel", "Cooking", "Gaming", "Fitness",
  "Volunteering", "Teaching", "Healthcare", "Sustainability", "Fashion",
  "Entrepreneurship", "Politics", "Science", "Movies", "Art",
];
const ICONS = {
  digital_marketing: Megaphone, data_analyst: BarChart3, business_analyst: Briefcase,
  teacher: GraduationCap, hr_executive: Users, product_manager: Compass, software_developer: Code2,
  data_scientist: Sigma, ai_ml_engineer: Cpu, ux_designer: Palette, graphic_designer: Brush,
  cybersecurity_analyst: ShieldCheck, cloud_devops_engineer: Cloud, mobile_developer: Smartphone,
  financial_analyst: LineChart, chartered_accountant: Calculator, content_creator: Video,
  civil_services: Landmark, entrepreneur: Rocket, sales_executive: Handshake, nurse: HeartPulse,
  other: Sparkles,
};

export default function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState({
    name: "", education_level: "", field_of_study: "",
    skills: [], interests: [], career_goal: "",
    location: "", country: "",
  });
  const [skillInput, setSkillInput] = useState("");
  const [interestInput, setInterestInput] = useState("");
  const [profileId, setLocalProfileId] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeData, setResumeData] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [careers, setCareers] = useState([]);
  const [selectedCareer, setSelectedCareer] = useState("");
  const [customCareer, setCustomCareer] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const fileRef = useRef();

  useEffect(() => {
    fetchCareers().then(setCareers).catch(() => toast.error("Could not load careers"));
    const existing = getProfileId();
    if (existing) {
      getProfile(existing).then((p) => {
        setProfile({
          name: p.name, education_level: p.education_level, field_of_study: p.field_of_study,
          skills: p.skills || [], interests: p.interests || [], career_goal: p.career_goal || "",
          location: p.location || "", country: p.country || "",
        });
        setLocalProfileId(p.id);
        if (p.resume) setResumeData(p.resume);
      }).catch(() => {});
    }
  }, []);

  const canProceedStep0 = profile.name && profile.education_level && profile.field_of_study && profile.location;

  const addChip = (key, value, setter) => {
    const v = value.trim();
    if (!v) return;
    if (profile[key].some((s) => s.toLowerCase() === v.toLowerCase())) return;
    setProfile({ ...profile, [key]: [...profile[key], v] });
    setter("");
  };
  const removeChip = (key, idx) => {
    const next = [...profile[key]]; next.splice(idx, 1);
    setProfile({ ...profile, [key]: next });
  };

  const handleProfileNext = async () => {
    if (!canProceedStep0) { toast.error("Please fill all required fields"); return; }
    try {
      const created = await createProfile(profile);
      setProfileId(created.id);
      setLocalProfileId(created.id);
      setStep(1);
    } catch {
      toast.error("Failed to save profile");
    }
  };

  const handleFile = (f) => {
    if (!f) return;
    const name = f.name.toLowerCase();
    const ok = [".pdf", ".docx", ".txt", ".md"].some((ext) => name.endsWith(ext));
    if (!ok) { toast.error("Upload a PDF, DOCX, TXT or MD file"); return; }
    setResumeFile(f);
  };
  const handleUpload = async () => {
    if (!resumeFile || !profileId) return;
    setUploading(true);
    try {
      const res = await uploadResume(profileId, resumeFile);
      setResumeData(res.resume);
      setProfile((p) => ({ ...p, skills: res.skills }));
      toast.success("Resume parsed");
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Failed to parse resume");
    } finally {
      setUploading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedCareer || !profileId) return;
    if (selectedCareer === "other" && !customCareer.trim()) {
      toast.error("Please type your desired career");
      return;
    }
    setAnalyzing(true);
    try {
      await analyze(profileId, selectedCareer, customCareer.trim());
      toast.success("Analysis complete");
      navigate("/dashboard");
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Analysis failed");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50" data-testid="onboarding-page">
      <Header />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Stepper */}
        <div className="flex items-center justify-between mb-10" data-testid="onboarding-stepper">
          {STEPS.map((label, i) => (
            <div key={label} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div
                  className={`w-9 h-9 rounded-full grid place-items-center font-medium text-sm border-2 transition-colors ${
                    i < step ? "bg-emerald-500 text-white border-emerald-500"
                      : i === step ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-white text-slate-400 border-slate-200"
                  }`}
                >
                  {i < step ? <Check className="w-4 h-4" /> : i + 1}
                </div>
                <span className={`text-xs mt-2 font-medium ${i === step ? "text-slate-900" : "text-slate-500"}`}>
                  {label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-2 ${i < step ? "bg-emerald-500" : "bg-slate-200"}`} />
              )}
            </div>
          ))}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 shadow-sm cc-fade-up">
          {step === 0 && (
            <div data-testid="step-profile">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">Tell us about you</h2>
              <p className="text-slate-600 mt-2">A few details so we can tailor your roadmap.</p>
              <div className="grid sm:grid-cols-2 gap-5 mt-8">
                <Field label="Full name" required>
                  <Input data-testid="profile-name" value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    placeholder="Riya Sharma" />
                </Field>
                <Field label="Education level" required>
                  <Select value={profile.education_level}
                    onValueChange={(v) => setProfile({ ...profile, education_level: v })}>
                    <SelectTrigger data-testid="profile-education"><SelectValue placeholder="Select level" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="High School">High School</SelectItem>
                      <SelectItem value="Diploma">Diploma</SelectItem>
                      <SelectItem value="Bachelor's">Bachelor's</SelectItem>
                      <SelectItem value="Master's">Master's</SelectItem>
                      <SelectItem value="PhD">PhD</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Degree / field of study" required className="sm:col-span-2">
                  <Input data-testid="profile-field" value={profile.field_of_study}
                    onChange={(e) => setProfile({ ...profile, field_of_study: e.target.value })}
                    placeholder="B.Tech Computer Science" />
                </Field>
                <Field label="City" required>
                  <Input data-testid="profile-location" value={profile.location}
                    onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                    placeholder="Bangalore" />
                </Field>
                <Field label="Country">
                  <Input data-testid="profile-country" value={profile.country}
                    onChange={(e) => setProfile({ ...profile, country: e.target.value })}
                    placeholder="India" />
                </Field>
                <Field label="Current skills" className="sm:col-span-2">
                  <div className="flex gap-2">
                    <Input data-testid="profile-skill-input" value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addChip("skills", skillInput, setSkillInput))}
                      placeholder="Type your own (press Enter)" />
                    <Button type="button" variant="outline" data-testid="profile-skill-add"
                      onClick={() => addChip("skills", skillInput, setSkillInput)}>Add</Button>
                  </div>
                  <PresetChips
                    presets={SKILL_PRESETS}
                    selected={profile.skills}
                    onToggle={(v) => {
                      const has = profile.skills.some((s) => s.toLowerCase() === v.toLowerCase());
                      if (has) setProfile({ ...profile, skills: profile.skills.filter((s) => s.toLowerCase() !== v.toLowerCase()) });
                      else setProfile({ ...profile, skills: [...profile.skills, v] });
                    }}
                    testid="skills-presets"
                  />
                  <ChipList items={profile.skills} onRemove={(i) => removeChip("skills", i)} testid="skills-chips" />
                </Field>
                <Field label="Interests" className="sm:col-span-2">
                  <div className="flex gap-2">
                    <Input data-testid="profile-interest-input" value={interestInput}
                      onChange={(e) => setInterestInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addChip("interests", interestInput, setInterestInput))}
                      placeholder="Type your own (press Enter)" />
                    <Button type="button" variant="outline" data-testid="profile-interest-add"
                      onClick={() => addChip("interests", interestInput, setInterestInput)}>Add</Button>
                  </div>
                  <PresetChips
                    presets={INTEREST_PRESETS}
                    selected={profile.interests}
                    onToggle={(v) => {
                      const has = profile.interests.some((s) => s.toLowerCase() === v.toLowerCase());
                      if (has) setProfile({ ...profile, interests: profile.interests.filter((s) => s.toLowerCase() !== v.toLowerCase()) });
                      else setProfile({ ...profile, interests: [...profile.interests, v] });
                    }}
                    testid="interests-presets"
                  />
                  <ChipList items={profile.interests} onRemove={(i) => removeChip("interests", i)} testid="interests-chips" />
                </Field>
              </div>
              <div className="flex justify-end mt-10">
                <Button data-testid="profile-next-btn" onClick={handleProfileNext} disabled={!canProceedStep0}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white">
                  Continue <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {step === 1 && (
            <div data-testid="step-resume">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">Upload your resume</h2>
              <p className="text-slate-600 mt-2">Optional, but it sharpens your analysis. PDF, DOCX or TXT.</p>

              <input ref={fileRef} type="file" accept=".pdf,.docx,.txt,.md" className="hidden"
                data-testid="resume-file-input"
                onChange={(e) => handleFile(e.target.files?.[0])} />

              {!resumeData && (
                <div
                  data-testid="resume-dropzone"
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); }}
                  onDrop={(e) => { e.preventDefault(); handleFile(e.dataTransfer.files?.[0]); }}
                  className="mt-8 border-2 border-dashed border-indigo-200 rounded-xl p-10 text-center hover:bg-indigo-50/50 transition-colors cursor-pointer"
                >
                  <Upload className="w-10 h-10 mx-auto text-indigo-600" />
                  <p className="font-display font-semibold text-slate-900 mt-4">
                    {resumeFile ? resumeFile.name : "Drop your CV here or click to browse"}
                  </p>
                  <p className="text-sm text-slate-500 mt-1">PDF · DOCX · TXT — up to ~10 pages works best</p>
                </div>
              )}

              {resumeFile && !resumeData && (
                <div className="mt-6 flex items-center gap-3">
                  <Button data-testid="resume-upload-btn" onClick={handleUpload} disabled={uploading}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white">
                    {uploading ? (<><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Parsing…</>) : (<><Sparkles className="w-4 h-4 mr-2" /> Parse with AI</>)}
                  </Button>
                  <Button variant="ghost" onClick={() => setResumeFile(null)}>Cancel</Button>
                </div>
              )}

              {resumeData && (
                <div className="mt-8 grid sm:grid-cols-2 gap-4" data-testid="resume-results">
                  <ExtractBlock title="Skills" items={resumeData.skills} />
                  <ExtractBlock title="Certifications" items={resumeData.certifications} />
                  <ExtractBlock title="Experience" items={(resumeData.experience || []).map((e) => `${e.title || ""}${e.company ? " · " + e.company : ""}`)} />
                  <ExtractBlock title="Projects" items={(resumeData.projects || []).map((p) => p.name || p)} />
                </div>
              )}

              <div className="flex justify-between mt-10">
                <Button data-testid="resume-back-btn" variant="ghost" onClick={() => setStep(0)}>
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                <Button data-testid="resume-next-btn" onClick={() => setStep(2)} className="bg-indigo-600 hover:bg-indigo-700 text-white">
                  {resumeData ? "Continue" : "Skip"} <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div data-testid="step-career">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">Pick your dream career</h2>
              <p className="text-slate-600 mt-2">
                Choose from our library — or pick <span className="font-medium text-slate-900">Other</span> and type your own.
              </p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
                {careers.map((c) => {
                  const Icon = ICONS[c.id] || Compass;
                  const active = selectedCareer === c.id;
                  return (
                    <button
                      key={c.id}
                      data-testid={`career-option-${c.id}`}
                      onClick={() => setSelectedCareer(c.id)}
                      className={`text-left p-5 rounded-xl border-2 transition-all ${
                        active ? "border-indigo-600 bg-indigo-50/50 shadow-sm"
                               : "border-slate-200 hover:border-indigo-300 bg-white"
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-lg grid place-items-center mb-3 ${
                        active ? "bg-indigo-600 text-white" : "bg-slate-900 text-white"
                      }`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <h4 className="font-display font-semibold text-slate-900">{c.title}</h4>
                      <p className="text-sm text-slate-600 mt-1 leading-relaxed">{c.description}</p>
                    </button>
                  );
                })}
              </div>

              {selectedCareer === "other" && (
                <div className="mt-6 p-5 rounded-xl border-2 border-indigo-200 bg-indigo-50/40" data-testid="custom-career-panel">
                  <Label className="text-sm font-medium text-slate-800">
                    What career are you aiming for? <span className="text-indigo-600">*</span>
                  </Label>
                  <Input
                    data-testid="custom-career-input"
                    value={customCareer}
                    onChange={(e) => setCustomCareer(e.target.value)}
                    placeholder="e.g. Investment Banker, Game Developer, Wildlife Biologist…"
                    className="mt-2 bg-white"
                  />
                  <p className="text-xs text-slate-500 mt-2">
                    We'll infer the industry expectations and build a custom roadmap.
                  </p>
                </div>
              )}

              <div className="flex justify-between mt-10">
                <Button data-testid="career-back-btn" variant="ghost" onClick={() => setStep(1)}>
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                <Button data-testid="career-next-btn" onClick={() => setStep(3)}
                  disabled={!selectedCareer || (selectedCareer === "other" && !customCareer.trim())}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white">
                  Continue <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div data-testid="step-analyze" className="text-center py-6">
              <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white grid place-items-center mx-auto">
                <Sparkles className="w-8 h-8" />
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-6">Ready to see where you stand?</h2>
              <p className="text-slate-600 mt-2 max-w-md mx-auto">
                We'll compare your profile against industry expectations for{" "}
                <span className="font-semibold text-slate-900">
                  {selectedCareer === "other"
                    ? customCareer || "your custom career"
                    : careers.find((c) => c.id === selectedCareer)?.title}
                </span>{" "}
                and build your personalised roadmap.
              </p>
              <Button data-testid="analyze-btn" onClick={handleAnalyze} disabled={analyzing} size="lg"
                className="bg-indigo-600 hover:bg-indigo-700 text-white mt-8 px-8 py-6 text-base">
                {analyzing ? (<><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Generating your roadmap…</>) : (<>Generate my roadmap <ArrowRight className="w-4 h-4 ml-2" /></>)}
              </Button>
              <div className="mt-6">
                <Button variant="ghost" onClick={() => setStep(2)} disabled={analyzing}>
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const Field = ({ label, required, children, className = "" }) => (
  <div className={className}>
    <Label className="text-sm font-medium text-slate-700">
      {label} {required && <span className="text-indigo-600">*</span>}
    </Label>
    <div className="mt-2">{children}</div>
  </div>
);

const ChipList = ({ items, onRemove, testid }) => (
  <div className="flex flex-wrap gap-2 mt-3" data-testid={testid}>
    {items.map((it, i) => (
      <Badge key={i} variant="secondary"
        className="bg-indigo-50 text-indigo-700 border border-indigo-100 hover:bg-indigo-100 cursor-default pr-1 gap-1">
        {it}
        <button type="button" onClick={() => onRemove(i)} className="ml-1 hover:bg-indigo-200 rounded-full p-0.5">
          <X className="w-3 h-3" />
        </button>
      </Badge>
    ))}
    {items.length === 0 && <span className="text-xs text-slate-400">None yet</span>}
  </div>
);

const PresetChips = ({ presets, selected, onToggle, testid }) => {
  const isSelected = (v) => selected.some((s) => s.toLowerCase() === v.toLowerCase());
  return (
    <div className="mt-3" data-testid={testid}>
      <p className="text-xs text-slate-500 mb-2">Popular picks — click to add</p>
      <div className="flex flex-wrap gap-2">
        {presets.map((p) => {
          const active = isSelected(p);
          return (
            <button
              key={p}
              type="button"
              data-testid={`${testid}-${p.replace(/\s+/g, "-").toLowerCase()}`}
              onClick={() => onToggle(p)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                active
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50"
              }`}
            >
              {active ? "\u2713 " : "+ "}
              {p}
            </button>
          );
        })}
      </div>
    </div>
  );
};

const ExtractBlock = ({ title, items }) => (
  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{title}</p>
    <ul className="mt-2 space-y-1">
      {items && items.length > 0 ? items.slice(0, 8).map((it, i) => (
        <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
          <FileText className="w-3.5 h-3.5 text-indigo-600 mt-0.5 shrink-0" />
          <span>{typeof it === "string" ? it : JSON.stringify(it)}</span>
        </li>
      )) : <li className="text-sm text-slate-400">None found</li>}
    </ul>
  </div>
);
