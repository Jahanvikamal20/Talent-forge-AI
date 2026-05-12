import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Sparkles, Upload, BarChart3, MessageSquare, TrendingUp,
  CheckCircle2, Star, ArrowRight, Zap, Brain, Target,
  Users, Award, ChevronRight, Mic, FileSearch, Bot, Lightbulb
} from "lucide-react";
import { Link, useSearch } from "wouter";
import { AuthModal } from "@/components/AuthModal";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease: "easeOut" }
};

const stagger = {
  animate: { transition: { staggerChildren: 0.1 } }
};

export default function Landing() {
  const [showAuth, setShowAuth] = useState(false);
  const search = useSearch();
  useEffect(() => {
    if (search.includes("login=true")) setShowAuth(true);
  }, [search]);

  const openAuth = (e?: React.MouseEvent) => { e?.preventDefault(); setShowAuth(true); };

  const steps = [
    { icon: Upload, title: "Upload Resume", desc: "Drag and drop your PDF — parsed instantly with full text extraction.", color: "bg-primary/20 text-primary" },
    { icon: BarChart3, title: "Get ATS Score", desc: "AI analyzes your resume for keywords, gaps, and ATS compatibility.", color: "bg-secondary/20 text-secondary" },
    { icon: Target, title: "Match Jobs", desc: "Paste any job description and see your match score with missing skills.", color: "bg-amber-500/20 text-amber-400" },
    { icon: Mic, title: "Voice Interview", desc: "Practice with AI Alex using voice. Get instant scored feedback.", color: "bg-accent/20 text-accent" },
  ];

  const highlights = [
    { emoji: "🎤", icon: Mic, title: "Voice Mock Interview", desc: "Speak your answers — AI listens, evaluates, and coaches you in real time." },
    { emoji: "📄", icon: FileSearch, title: "Resume vs Job Match", desc: "Paste any job description and get a detailed compatibility score instantly." },
    { emoji: "🤖", icon: Bot, title: "AI Resume Analyzer", desc: "Full ATS audit: score, strengths, weaknesses, and keyword gaps." },
    { emoji: "🧠", icon: Lightbulb, title: "Smart Interview Feedback", desc: "Score, strengths, and improvement tips after every answer." },
  ];

  const features = [
    { icon: Zap, title: "Instant ATS Scoring", desc: "Get a detailed ATS compatibility score with keyword analysis in seconds.", color: "bg-primary/15 text-primary border-primary/20" },
    { icon: Brain, title: "Smart AI Feedback", desc: "Conversational interviews that adapt to your role and grade each answer.", color: "bg-secondary/15 text-secondary border-secondary/20" },
    { icon: Target, title: "Job Description Match", desc: "See exactly which skills you're missing for any job posting.", color: "bg-amber-500/15 text-amber-400 border-amber-500/20" },
    { icon: Mic, title: "Voice Interviews", desc: "Use your mic to answer — speech-to-text feeds directly to the AI interviewer.", color: "bg-accent/15 text-accent border-accent/20" },
    { icon: BarChart3, title: "Progress Tracking", desc: "Visual dashboards to monitor improvement across resume versions.", color: "bg-rose-500/15 text-rose-400 border-rose-500/20" },
    { icon: Users, title: "Role-Specific Practice", desc: "Tailored questions for Frontend Dev, Data Analyst, PM, DevOps, and more.", color: "bg-cyan-500/15 text-cyan-400 border-cyan-500/20" },
  ];

  const testimonials = [
    { name: "Priya Sharma", role: "Software Engineer at Google", avatar: "PS", text: "TalentForge boosted my ATS score from 52 to 88. The voice mock interviews were remarkably realistic — I felt fully prepared.", rating: 5 },
    { name: "Marcus Chen", role: "Data Analyst at Netflix", avatar: "MC", text: "The AI voice interviewer caught weaknesses in my answers I never noticed. Practiced for 2 weeks and nailed it!", rating: 5 },
    { name: "Aisha Patel", role: "Product Manager at Stripe", avatar: "AP", text: "The job match feature was a game-changer. I knew exactly what to add before applying. Three callbacks in one week.", rating: 5 },
  ];

  const stats = [
    { value: "50K+", label: "Resumes Analyzed" },
    { value: "87%", label: "Interview Success Rate" },
    { value: "92pts", label: "Avg ATS Improvement" },
    { value: "4.9★", label: "User Rating" },
  ];

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">

      {/* Free Banner */}
      <div className="w-full text-center py-2.5 text-sm font-medium text-white" style={{ background: "linear-gradient(90deg, #6366F1, #8B5CF6)" }}>
        🔥 Currently free for all users — try all features for free
      </div>

      {/* Navigation */}
      <nav className="sticky top-0 w-full z-50 bg-card/90 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-primary/15 p-2 rounded-xl">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight">
              TalentForge <span className="text-primary">AI</span>
            </span>
          </div>

          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
            <a href="#how-it-works" className="hover:text-foreground transition-colors">How It Works</a>
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#testimonials" className="hover:text-foreground transition-colors">Testimonials</a>
            <Link href="/demo" className="hover:text-foreground transition-colors text-primary font-semibold">Live Demo 🎤</Link>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" className="font-medium" asChild>
              <button onClick={openAuth} className="font-medium text-sm">Login / Signup</button>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-24 pb-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_-20%,rgba(99,102,241,0.15),transparent_60%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_80%,rgba(139,92,246,0.08),transparent_60%)] pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative">
          <motion.div {...fadeUp} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 border border-primary/20">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
            </span>
            Powered by GPT-5.1 · Free for all users
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl sm:text-6xl lg:text-7xl font-display font-bold tracking-tight text-foreground leading-[1.06] mb-6"
          >
            AI Resume +{" "}
            <span className="text-transparent bg-clip-text" style={{ backgroundImage: "linear-gradient(135deg, #6366F1, #8B5CF6)" }}>
              Voice Interview
            </span>
            {" "}Platform
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Analyze your resume, match it with jobs, and practice real AI voice interviews — all in one place.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Button
              size="lg"
              className="rounded-full px-8 h-13 text-base text-white shadow-xl shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all"
              style={{ background: "linear-gradient(135deg, #6366F1, #8B5CF6)" }}
              onClick={openAuth}
            >
                Start Free <ArrowRight className="w-4 h-4 ml-2" />
            </Button>

            <Link href="/demo">
              <Button
                size="lg"
                variant="outline"
                className="rounded-full px-8 h-13 text-base border-primary/30 text-primary hover:bg-primary/5 hover:-translate-y-0.5 transition-all gap-2"
              >
                <Mic className="w-4 h-4" />
                Try Live AI Interview 🎤
              </Button>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex flex-wrap items-center justify-center gap-5 mt-8 text-sm text-muted-foreground"
          >
            <div className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-accent" /> No credit card required</div>
            <div className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-accent" /> 100% free right now</div>
            <div className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-accent" /> Voice + text interviews</div>
          </motion.div>
        </div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.65 }}
          className="max-w-4xl mx-auto mt-16 grid grid-cols-2 md:grid-cols-4 gap-5"
        >
          {stats.map((s, i) => (
            <div key={i} className="text-center bg-card/80 backdrop-blur rounded-2xl p-5 border border-border">
              <div className="text-3xl font-display font-bold text-primary mb-1">{s.value}</div>
              <div className="text-xs text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Feature Highlights — 4 key features */}
      <section className="py-16 px-6 bg-muted/20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-display font-bold mb-3">What TalentForge AI Does</h2>
            <p className="text-muted-foreground">Four powerful tools to get you hired faster</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {highlights.map((h, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-card rounded-2xl p-6 border border-border hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-1 transition-all duration-300"
              >
                <div className="text-3xl mb-3">{h.emoji}</div>
                <h3 className="font-display font-bold text-sm mb-2">{h.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{h.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 px-6 bg-background">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/20 text-secondary text-sm font-medium mb-4">
              Simple Process
            </div>
            <h2 className="text-3xl sm:text-4xl font-display font-bold mb-4">From Upload to Job-Ready</h2>
            <p className="text-muted-foreground">Four steps to your next offer</p>
          </div>

          <motion.div
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, margin: "-80px" }}
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {steps.map((step, i) => (
              <motion.div key={i} variants={fadeUp} className="relative">
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-10 left-[calc(100%-1rem)] w-8 h-px bg-border z-10">
                    <ChevronRight className="w-4 h-4 text-muted-foreground absolute -top-2 -right-2" />
                  </div>
                )}
                <div className="bg-card rounded-2xl p-6 border border-border hover:shadow-lg hover:-translate-y-1 transition-all duration-300 h-full">
                  <div className={`w-12 h-12 ${step.color} rounded-xl flex items-center justify-center mb-5`}>
                    <step.icon className="w-6 h-6" />
                  </div>
                  <div className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">Step {i + 1}</div>
                  <h3 className="text-base font-bold mb-2">{step.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6 bg-muted/20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 text-primary text-sm font-medium mb-4">
              Features
            </div>
            <h2 className="text-3xl sm:text-4xl font-display font-bold mb-4">Everything You Need to Succeed</h2>
            <p className="text-muted-foreground">Comprehensive tools designed for the modern job seeker</p>
          </div>

          <motion.div
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, margin: "-80px" }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {features.map((f, i) => (
              <motion.div key={i} variants={fadeUp}
                className="bg-card rounded-2xl p-6 border border-border hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >
                <div className={`w-11 h-11 ${f.color} border rounded-xl flex items-center justify-center mb-4`}>
                  <f.icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 px-6 bg-background">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 text-sm font-medium mb-4">
              Testimonials
            </div>
            <h2 className="text-3xl sm:text-4xl font-display font-bold mb-4">Loved by Job Seekers</h2>
            <p className="text-muted-foreground">Real stories from people who landed their dream jobs</p>
          </div>

          <motion.div
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, margin: "-80px" }}
            className="grid md:grid-cols-3 gap-6"
          >
            {testimonials.map((t, i) => (
              <motion.div key={i} variants={fadeUp}
                className="bg-card rounded-2xl p-6 border border-border hover:shadow-lg transition-all duration-300"
              >
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-foreground text-sm leading-relaxed mb-6">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/15 text-primary flex items-center justify-center text-xs font-bold">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6" style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.9), rgba(139,92,246,0.9))" }}>
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Award className="w-12 h-12 text-white/80 mx-auto mb-6" />
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-white mb-4">
              Ready to Land Your Dream Job?
            </h2>
            <p className="text-white/80 text-lg mb-8 leading-relaxed">
              Join 50,000+ job seekers who've improved their resumes and aced their voice interviews with TalentForge AI.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="rounded-full px-10 h-13 text-base bg-white text-primary hover:bg-white/90 shadow-xl hover:-translate-y-0.5 transition-all" asChild>
                <button onClick={openAuth} className="inline-flex items-center">Get Started Free <ArrowRight className="w-4 h-4 ml-2" /></button>
              </Button>
              <Link href="/demo">
                <Button size="lg" className="rounded-full px-10 h-13 text-base bg-white/15 text-white border border-white/30 hover:bg-white/25 hover:-translate-y-0.5 transition-all gap-2">
                  <Mic className="w-4 h-4" />
                  Try Live Demo 🎤
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-10 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="bg-primary/10 p-1.5 rounded-lg">
              <Sparkles className="w-4 h-4 text-primary" />
            </div>
            <span className="font-display font-bold text-sm">TalentForge <span className="text-primary">AI</span></span>
          </div>
          <p className="text-sm text-muted-foreground">© 2025 TalentForge AI — Free for all users.</p>
          <div className="flex gap-4 text-sm text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
            <a href="#" className="hover:text-foreground transition-colors">Terms</a>
            <a href="#" className="hover:text-foreground transition-colors">Contact</a>
          </div>
        </div>
      </footer>

      <AuthModal open={showAuth} onClose={() => setShowAuth(false)} />
    </div>
  );
}
