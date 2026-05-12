import { useParams, Link } from "wouter";
import { Navigation } from "@/components/Navigation";
import { useResume, useAnalyzeResume } from "@/hooks/use-resumes";
import { AnalysisResult, JobMatchResult } from "@shared/schema";
import { api } from "@shared/routes";
import {
  Loader2, ArrowLeft, CheckCircle, XCircle, Lightbulb,
  TrendingUp, Tag, Briefcase, Target, Zap, ChevronRight, AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

function ScoreRing({ score }: { score: number }) {
  const r = 44;
  const c = 2 * Math.PI * r;
  const offset = c - (score / 100) * c;
  const color = score >= 75 ? "#22C55E" : score >= 55 ? "#F59E0B" : "#EF4444";

  return (
    <div className="relative w-28 h-28 flex items-center justify-center">
      <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={r} fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
        <circle
          cx="50" cy="50" r={r}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 1.5s ease" }}
        />
      </svg>
      <div className="text-center z-10">
        <span className="text-3xl font-display font-bold block leading-none" style={{ color }}>{score}</span>
        <span className="text-xs text-muted-foreground">/ 100</span>
      </div>
    </div>
  );
}

function MatchGauge({ score }: { score: number }) {
  const color = score >= 70 ? "#22C55E" : score >= 45 ? "#F59E0B" : "#EF4444";
  const label = score >= 70 ? "Strong Match" : score >= 45 ? "Moderate Match" : "Weak Match";
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-24 h-24 flex items-center justify-center">
        <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="44" fill="none" stroke="hsl(var(--muted))" strokeWidth="9" />
          <circle cx="50" cy="50" r="44" fill="none" stroke={color} strokeWidth="9"
            strokeDasharray={2 * Math.PI * 44}
            strokeDashoffset={2 * Math.PI * 44 - (score / 100) * 2 * Math.PI * 44}
            strokeLinecap="round" style={{ transition: "stroke-dashoffset 1s ease" }}
          />
        </svg>
        <div className="z-10 text-center">
          <span className="text-2xl font-display font-bold" style={{ color }}>{score}%</span>
        </div>
      </div>
      <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: `${color}20`, color }}>
        {label}
      </span>
    </div>
  );
}

export default function ResumeDetail() {
  const { id } = useParams();
  const { data: resume, isLoading } = useResume(Number(id));
  const [jobDesc, setJobDesc] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const jobMatchMutation = useMutation({
    mutationFn: async (jobDescription: string) => {
      const res = await apiRequest("POST", `/api/resumes/${id}/job-match`, { jobDescription });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.resumes.get.path, Number(id)] });
      toast({ title: "Match analysis complete!", description: "Your resume has been compared against the job description." });
      // Also update missing keywords based on JD
      analyzeMutation.mutate({ id: Number(id), jobDescription: jobDesc });
    },
    onError: () => {
      toast({ title: "Analysis failed", description: "Could not complete the match. Please try again.", variant: "destructive" });
    },
  });

  const analyzeMutation = useAnalyzeResume();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  if (!resume) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-center">
        <div>
          <AlertCircle className="w-10 h-10 text-destructive mx-auto mb-3" />
          <p className="text-lg font-bold mb-2">Resume not found</p>
          <Link href="/resumes"><Button variant="outline" className="rounded-xl">Go Back</Button></Link>
        </div>
      </div>
    );
  }

  const analysis = resume.analysis as AnalysisResult | null;
  const jobMatch = resume.jobMatchAnalysis as JobMatchResult | null;

  return (
    <div className="min-h-screen bg-background pb-20">
      <Navigation />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link href="/resumes">
            <Button variant="ghost" size="icon" className="rounded-full h-9 w-9 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-display font-bold">{resume.title}</h1>
            <p className="text-sm text-muted-foreground">
              Uploaded {new Date(resume.createdAt!).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}
            </p>
          </div>
        </div>

        {/* ATS Score + Overview */}
        {analysis ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card border border-border rounded-2xl p-6"
          >
            <h2 className="text-base font-display font-bold mb-5 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" /> ATS Analysis
            </h2>
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex flex-col items-center gap-3 md:border-r border-border md:pr-6">
                <ScoreRing score={analysis.atsScore} />
                <p className="text-sm text-muted-foreground font-medium text-center">ATS Score</p>
              </div>
              <div className="flex-1 grid md:grid-cols-2 gap-5">
                {analysis.strengths.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-accent uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5" /> Strengths
                    </h3>
                    <ul className="space-y-1.5">
                      {analysis.strengths.slice(0, 4).map((s, i) => (
                        <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0 mt-1.5" />
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {analysis.weaknesses.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-destructive uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                      <XCircle className="w-3.5 h-3.5" /> Weaknesses
                    </h3>
                    <ul className="space-y-1.5">
                      {analysis.weaknesses.slice(0, 4).map((s, i) => (
                        <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-destructive flex-shrink-0 mt-1.5" />
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="bg-card border border-border rounded-2xl p-6 text-center">
            <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Analysis in progress…</p>
          </div>
        )}

        {/* Suggestions */}
        {analysis && analysis.suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card border border-border rounded-2xl p-6"
          >
            <h2 className="text-base font-display font-bold mb-4 flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-400" /> Suggestions to Improve
            </h2>
            <div className="space-y-2.5">
              {analysis.suggestions.map((s, i) => (
                <div key={i} className="flex items-start gap-3 bg-muted/40 rounded-xl px-4 py-3">
                  <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center flex-shrink-0 font-bold mt-0.5">
                    {i + 1}
                  </span>
                  <p className="text-sm text-muted-foreground leading-relaxed">{s}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Missing Keywords */}
        {analysis && analysis.missingKeywords && analysis.missingKeywords.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-card border border-border rounded-2xl p-6"
          >
            <h2 className="text-base font-display font-bold mb-2 flex items-center gap-2">
              <Tag className="w-4 h-4 text-secondary" /> Missing Keywords
            </h2>
            <p className="text-sm text-muted-foreground mb-2">
              {analysis.basedOn === 'jobDescription' ? 'Based on job description' : 'Based on your resume domain'}
            </p>
            {analysis.basedOn === 'resumeDomain' && analysis.domain && (
              <p className="text-sm text-muted-foreground mb-4">
                Detected Domain: <span className="font-medium">{analysis.domain}</span>
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {analysis.missingKeywords.map((kw, i) => (
                <span key={i} className="px-3 py-1.5 rounded-full text-xs font-medium bg-secondary/15 text-secondary border border-secondary/25">
                  {kw}
                </span>
              ))}
            </div>
          </motion.div>
        )}

        {/* === JOB MATCH SECTION === */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card border border-border rounded-2xl p-6 space-y-5"
        >
          <h2 className="text-base font-display font-bold flex items-center gap-2">
            <Target className="w-4 h-4 text-primary" /> Resume vs Job Description Match
          </h2>

          <div className="space-y-3">
            <label className="text-sm text-muted-foreground block">Paste the job description you want to target:</label>
            <Textarea
              value={jobDesc}
              onChange={(e) => setJobDesc(e.target.value)}
              placeholder="Paste the full job posting here — requirements, responsibilities, preferred skills…"
              className="min-h-[130px] resize-none rounded-xl border-border bg-muted/40 text-sm"
              data-testid="textarea-job-description"
            />
            <Button
              onClick={() => {
                if (!jobDesc.trim()) return;
                jobMatchMutation.mutate(jobDesc);
              }}
              disabled={!jobDesc.trim() || jobMatchMutation.isPending}
              className="rounded-xl gradient-btn text-white gap-2"
              data-testid="button-analyze-match"
            >
              {jobMatchMutation.isPending ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing Match…</>
              ) : (
                <><Zap className="w-4 h-4" /> Analyze Match</>
              )}
            </Button>
          </div>

          <AnimatePresence>
            {jobMatch && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="overflow-hidden"
              >
                <div className="border-t border-border pt-5 space-y-5">
                  <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                    <MatchGauge score={jobMatch.matchScore} />
                    <div className="flex-1 grid md:grid-cols-2 gap-4">
                      {jobMatch.missingSkills && jobMatch.missingSkills.length > 0 && (
                        <div>
                          <h3 className="text-xs font-semibold uppercase tracking-wider mb-2.5 flex items-center gap-1.5 text-destructive">
                            <XCircle className="w-3.5 h-3.5" /> Missing Skills
                          </h3>
                          <div className="flex flex-wrap gap-2">
                            {jobMatch.missingSkills.map((skill, i) => (
                              <span key={i} className="px-2.5 py-1 rounded-full text-xs font-medium bg-destructive/10 text-destructive border border-destructive/20">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {jobMatch.suggestions && jobMatch.suggestions.length > 0 && (
                        <div>
                          <h3 className="text-xs font-semibold uppercase tracking-wider mb-2.5 flex items-center gap-1.5 text-accent">
                            <CheckCircle className="w-3.5 h-3.5" /> How to Improve
                          </h3>
                          <ul className="space-y-2">
                            {jobMatch.suggestions.map((s, i) => (
                              <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                                <ChevronRight className="w-3 h-3 text-accent flex-shrink-0 mt-0.5" />
                                {s}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Raw Content */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="bg-card border border-border rounded-2xl p-6"
        >
          <h2 className="text-base font-display font-bold mb-4 flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-muted-foreground" /> Parsed Resume Content
          </h2>
          <div className="bg-muted/40 rounded-xl p-4 text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap font-mono max-h-56 overflow-y-auto">
            {resume.content}
          </div>
        </motion.div>
      </main>
    </div>
  );
}
