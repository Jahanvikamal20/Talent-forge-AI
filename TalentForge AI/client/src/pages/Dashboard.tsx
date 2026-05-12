import { useAuth } from "@/hooks/use-auth";
import { useResumes } from "@/hooks/use-resumes";
import { useInterviews } from "@/hooks/use-interviews";
import { Navigation } from "@/components/Navigation";
import { ResumeCard } from "@/components/ResumeCard";
import { CreateResumeDialog } from "@/components/CreateResumeDialog";
import { StartInterviewDialog } from "@/components/StartInterviewDialog";
import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from "recharts";
import { Loader2, ArrowRight, TrendingUp, FileText, MessageSquare, Sparkles, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

export default function Dashboard() {
  const { user } = useAuth();
  const { data: resumes, isLoading: resumesLoading } = useResumes();
  const { data: interviews, isLoading: interviewsLoading } = useInterviews();

  const isLoading = resumesLoading || interviewsLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
          <p className="text-sm text-muted-foreground">Loading your workspace...</p>
        </div>
      </div>
    );
  }

  const avgScore = resumes?.length
    ? Math.round(resumes.reduce((acc, r) => acc + (r.atsScore || 0), 0) / resumes.length)
    : 0;

  const chartData = resumes?.slice(0, 6).map(r => ({
    name: r.title.length > 12 ? r.title.substring(0, 12) + "…" : r.title,
    score: r.atsScore || 0,
  })) || [];

  const getBarColor = (s: number) => s >= 75 ? "#22C55E" : s >= 55 ? "#F59E0B" : "#EF4444";

  return (
    <div className="min-h-screen bg-background pb-20">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 space-y-8">
        {/* Welcome */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col md:flex-row md:items-center justify-between gap-6"
        >
          <motion.div variants={itemVariants}>
            <h1 className="text-3xl sm:text-4xl font-display font-bold">
              Welcome back, <span className="gradient-text">{user?.firstName || "there"}</span> 👋
            </h1>
            <p className="text-muted-foreground mt-1">Your AI-powered career preparation hub.</p>
          </motion.div>
          <motion.div variants={itemVariants} className="flex gap-3">
            <CreateResumeDialog />
            <StartInterviewDialog />
          </motion.div>
        </motion.div>

        {/* Stats */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-3 gap-5"
        >
          {/* ATS Score */}
          <motion.div variants={itemVariants} className="bg-card rounded-2xl p-6 border border-border">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-primary" />
              </div>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                avgScore >= 75 ? "bg-accent/20 text-accent"
                : avgScore >= 55 ? "bg-amber-500/20 text-amber-400"
                : "bg-destructive/20 text-destructive"
              }`}>
                {avgScore >= 75 ? "Excellent" : avgScore >= 55 ? "Good" : "Needs Work"}
              </span>
            </div>
            <p className="text-muted-foreground text-sm mb-1">Average ATS Score</p>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-display font-bold text-foreground">{avgScore}</span>
              <span className="text-muted-foreground text-sm">/ 100</span>
            </div>
          </motion.div>

          {/* Interviews */}
          <motion.div variants={itemVariants} className="bg-card rounded-2xl p-6 border border-border">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(139,92,246,0.2)" }}>
                <MessageSquare className="w-5 h-5" style={{ color: "#8B5CF6" }} />
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-secondary/20 text-secondary">Sessions</span>
            </div>
            <p className="text-muted-foreground text-sm mb-1">Mock Interviews</p>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-display font-bold text-foreground">{interviews?.length || 0}</span>
              <span className="text-muted-foreground text-sm">completed</span>
            </div>
          </motion.div>

          {/* CTA */}
          <motion.div
            variants={itemVariants}
            className="rounded-2xl p-6 text-white relative overflow-hidden"
            style={{ background: "linear-gradient(135deg, #6366F1, #8B5CF6)" }}
          >
            <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-20" style={{ background: "white", transform: "translate(30%, -30%)" }} />
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-white/70" />
              <span className="text-sm text-white/70">Recommended</span>
            </div>
            <p className="text-base font-bold mb-4">
              {!resumes?.length ? "Upload your first resume" : !interviews?.length ? "Start a mock interview" : "Keep improving your score!"}
            </p>
            {!resumes?.length ? (
              <CreateResumeDialog
                trigger={
                  <Button size="sm" className="w-full bg-white/20 hover:bg-white/30 text-white border border-white/30 rounded-xl">
                    Upload Resume <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                }
              />
            ) : (
              <StartInterviewDialog
                trigger={
                  <Button size="sm" className="w-full bg-white/20 hover:bg-white/30 text-white border border-white/30 rounded-xl">
                    Start Interview <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                }
              />
            )}
          </motion.div>
        </motion.div>

        {/* Chart */}
        {resumes && resumes.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="bg-card rounded-2xl p-6 border border-border"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-base font-bold font-display">ATS Score History</h3>
              <Link href="/resumes">
                <Button variant="ghost" size="sm" className="text-primary text-xs hover:text-primary/80">View All</Button>
              </Link>
            </div>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barSize={32}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} dy={8} />
                  <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                  <Tooltip
                    cursor={{ fill: "hsl(var(--muted))", radius: 6 }}
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "12px",
                      fontSize: 12,
                      color: "hsl(var(--foreground))"
                    }}
                  />
                  <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                    {chartData.map((entry, i) => (
                      <Cell key={i} fill={getBarColor(entry.score)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}

        {/* Resumes */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold font-display flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" /> Recent Resumes
            </h2>
            <Link href="/resumes">
              <Button variant="ghost" size="sm" className="text-primary text-xs">View All</Button>
            </Link>
          </div>
          {resumes && resumes.length > 0 ? (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
            >
              {resumes.slice(0, 3).map(r => (
                <motion.div key={r.id} variants={itemVariants}>
                  <ResumeCard resume={r} />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="text-center py-14 bg-card rounded-2xl border-2 border-dashed border-border">
              <FileText className="w-10 h-10 text-primary/40 mx-auto mb-3" />
              <p className="text-sm font-medium mb-1">No resumes yet</p>
              <p className="text-xs text-muted-foreground mb-5">Upload a PDF to get your AI-powered ATS score.</p>
              <CreateResumeDialog />
            </div>
          )}
        </section>

        {/* Interviews */}
        {interviews && interviews.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold font-display flex items-center gap-2">
                <MessageSquare className="w-4 h-4" style={{ color: "#8B5CF6" }} /> Recent Interviews
              </h2>
              <Link href="/interviews">
                <Button variant="ghost" size="sm" className="text-xs" style={{ color: "#8B5CF6" }}>View All</Button>
              </Link>
            </div>
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
            >
              {interviews.slice(0, 3).map(iv => (
                <motion.div key={iv.id} variants={itemVariants}>
                  <Link href={`/interviews/${iv.id}`}>
                    <div className="bg-card rounded-2xl p-5 border border-border hover:border-secondary/50 hover:shadow-lg hover:shadow-secondary/10 hover:-translate-y-1 transition-all duration-300 cursor-pointer group">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "rgba(139,92,246,0.2)" }}>
                          <MessageSquare className="w-4 h-4" style={{ color: "#8B5CF6" }} />
                        </div>
                        <div>
                          <p className="font-semibold text-sm">{iv.jobRole}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(iv.createdAt!).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                          iv.status === "completed" ? "bg-accent/20 text-accent"
                          : "bg-amber-500/20 text-amber-400"
                        }`}>
                          {iv.status || "Pending"}
                        </span>
                        {iv.score && <span className="text-sm font-bold">{iv.score}/10</span>}
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          </section>
        )}
      </main>
    </div>
  );
}
