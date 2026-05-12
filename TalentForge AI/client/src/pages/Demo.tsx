import { useState, useRef, useCallback, useEffect } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Sparkles, Mic, MicOff, Volume2, Square, Send, Loader2,
  Bot, ArrowLeft, RefreshCw, Lightbulb, CheckCircle, ArrowRight
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const JOB_ROLE = "Frontend Developer";

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

type EvalResult = {
  score: number;
  good: string;
  improve: string;
};

type Stage = "loading" | "question" | "answering" | "evaluating" | "result";

export default function Demo() {
  const [stage, setStage] = useState<Stage>("loading");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [evaluation, setEvaluation] = useState<EvalResult | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null);
  const { toast } = useToast();

  const loadQuestion = useCallback(async () => {
    setStage("loading");
    setAnswer("");
    setEvaluation(null);
    try {
      const res = await fetch("/api/demo/question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobRole: JOB_ROLE }),
      });
      const data = await res.json();
      setQuestion(data.question || "Tell me about a challenging project you've worked on.");
      setStage("question");
    } catch {
      setQuestion("Tell me about your experience with React and modern frontend development.");
      setStage("question");
    }
  }, []);

  useEffect(() => { loadQuestion(); }, [loadQuestion]);

  const speakQuestion = useCallback(() => {
    if (!window.speechSynthesis) {
      toast({ title: "Not supported", description: "Speech synthesis isn't available in your browser.", variant: "destructive" });
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(question);
    utter.rate = 0.95;
    utter.pitch = 1;
    utter.onstart = () => setIsSpeaking(true);
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utter);
  }, [question, toast]);

  const stopSpeaking = () => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  };

  const startRecording = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast({ title: "Not supported", description: "Voice input isn't available in your browser. Try Chrome.", variant: "destructive" });
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";
    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results).map((r: any) => r[0].transcript).join("");
      setAnswer(transcript);
      setStage("answering");
    };
    recognition.onerror = () => {
      setIsRecording(false);
      toast({ title: "Recording error", description: "Check microphone permissions and try again.", variant: "destructive" });
    };
    recognition.onend = () => setIsRecording(false);
    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
    setStage("answering");
  }, [toast]);

  const stopRecording = () => {
    recognitionRef.current?.stop();
    setIsRecording(false);
  };

  const submitAnswer = async () => {
    if (!answer.trim()) return;
    stopRecording();
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
    setStage("evaluating");

    try {
      const res = await fetch("/api/demo/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, answer, jobRole: JOB_ROLE }),
      });
      const data = await res.json();
      setEvaluation(data);
      setStage("result");
    } catch {
      toast({ title: "Evaluation failed", description: "Could not get AI feedback. Try again.", variant: "destructive" });
      setStage("answering");
    }
  };

  const scoreColor = (s: number) => s >= 8 ? "#22C55E" : s >= 6 ? "#F59E0B" : "#EF4444";
  const scoreLabel = (s: number) => s >= 8 ? "Excellent" : s >= 6 ? "Good" : "Needs Work";

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <nav className="sticky top-0 z-40 bg-card/90 backdrop-blur-md border-b border-border">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4" /> Back
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <div className="bg-primary/15 p-1.5 rounded-lg">
              <Sparkles className="w-4 h-4 text-primary" />
            </div>
            <span className="font-display font-bold text-sm">
              TalentForge <span className="text-primary">AI</span>
            </span>
          </div>
          <a href="/api/login">
            <Button size="sm" className="rounded-full text-white text-xs" style={{ background: "linear-gradient(135deg, #6366F1, #8B5CF6)" }}>
              Sign Up Free
            </Button>
          </a>
        </div>
      </nav>

      <main className="max-w-2xl mx-auto px-4 py-12 space-y-8">
        {/* Title */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-3 border border-primary/20">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            Live AI Interview Demo
          </div>
          <h1 className="text-3xl font-display font-bold mb-2">
            Practice with AI Alex
          </h1>
          <p className="text-muted-foreground text-sm">
            Role: <span className="text-primary font-semibold">{JOB_ROLE}</span> · Type or speak your answer · No login required
          </p>
        </motion.div>

        {/* AI Question Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-2xl border border-border p-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
              <Bot className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-sm">Alex — AI Interviewer</p>
              <p className="text-xs text-muted-foreground">Frontend Developer Interview</p>
            </div>
          </div>

          {stage === "loading" ? (
            <div className="flex items-center gap-3 py-4">
              <Loader2 className="w-5 h-5 text-primary animate-spin" />
              <p className="text-sm text-muted-foreground">Alex is preparing your question...</p>
            </div>
          ) : (
            <>
              <p className="text-sm leading-relaxed mb-5">{question}</p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl gap-2 text-xs border-border text-muted-foreground hover:text-foreground"
                  onClick={() => isSpeaking ? stopSpeaking() : speakQuestion()}
                  data-testid="button-listen-question"
                >
                  {isSpeaking ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  {isSpeaking ? "Stop" : "Listen to Question"}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="rounded-xl gap-2 text-xs text-muted-foreground hover:text-foreground"
                  onClick={loadQuestion}
                  disabled={stage === "loading"}
                >
                  <RefreshCw className="w-3.5 h-3.5" /> New Question
                </Button>
              </div>
            </>
          )}
        </motion.div>

        {/* Answer Section */}
        <AnimatePresence>
          {(stage === "question" || stage === "answering" || stage === "evaluating" || stage === "result") && stage !== "loading" && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-card rounded-2xl border border-border p-6 space-y-4"
            >
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Your Answer</h3>

              {/* Recording indicator */}
              <AnimatePresence>
                {isRecording && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-2 text-xs text-accent bg-accent/10 border border-accent/25 rounded-xl px-3 py-2"
                  >
                    <motion.div className="w-2 h-2 rounded-full bg-accent" animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1, repeat: Infinity }} />
                    Recording… speak your answer clearly
                  </motion.div>
                )}
              </AnimatePresence>

              <Textarea
                value={answer}
                onChange={(e) => { setAnswer(e.target.value); setStage("answering"); }}
                placeholder="Type your answer here or use the microphone button below…"
                className="min-h-[120px] resize-none rounded-xl border-border bg-muted/40 text-sm"
                disabled={stage === "evaluating" || stage === "result"}
                data-testid="textarea-demo-answer"
              />

              <div className="flex items-center gap-3">
                {/* Voice input */}
                <Button
                  variant="outline"
                  size="sm"
                  className={`rounded-xl gap-2 text-xs transition-all ${
                    isRecording
                      ? "bg-destructive/15 border-destructive text-destructive animate-pulse"
                      : "border-border text-muted-foreground hover:text-primary hover:border-primary"
                  }`}
                  onClick={() => isRecording ? stopRecording() : startRecording()}
                  disabled={stage === "evaluating" || stage === "result"}
                  data-testid="button-voice-answer"
                >
                  {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  {isRecording ? "Stop Recording" : "Answer with Voice"}
                </Button>

                {/* Submit */}
                <Button
                  size="sm"
                  className="rounded-xl gap-2 text-xs text-white ml-auto"
                  style={{ background: "linear-gradient(135deg, #6366F1, #8B5CF6)" }}
                  onClick={submitAnswer}
                  disabled={!answer.trim() || stage === "evaluating" || stage === "result"}
                  data-testid="button-submit-demo-answer"
                >
                  {stage === "evaluating" ? (
                    <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Evaluating...</>
                  ) : (
                    <><Send className="w-3.5 h-3.5" /> Get AI Feedback</>
                  )}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Evaluation Result */}
        <AnimatePresence>
          {stage === "result" && evaluation && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="bg-card rounded-2xl border border-border p-6 space-y-5"
            >
              <div className="flex items-center gap-2 mb-1">
                <Lightbulb className="w-4 h-4 text-amber-400" />
                <h3 className="font-display font-bold text-sm">AI Evaluation</h3>
              </div>

              {/* Score */}
              <div className="flex items-center gap-5">
                <div className="flex flex-col items-center justify-center w-20 h-20 rounded-2xl border-2 flex-shrink-0"
                  style={{ borderColor: scoreColor(evaluation.score), background: `${scoreColor(evaluation.score)}15` }}
                >
                  <span className="text-3xl font-display font-bold" style={{ color: scoreColor(evaluation.score) }}>
                    {evaluation.score}
                  </span>
                  <span className="text-xs text-muted-foreground">/10</span>
                </div>
                <div>
                  <span className="text-sm font-semibold px-3 py-1 rounded-full" style={{ color: scoreColor(evaluation.score), background: `${scoreColor(evaluation.score)}20` }}>
                    {scoreLabel(evaluation.score)}
                  </span>
                  <p className="text-xs text-muted-foreground mt-2">for {JOB_ROLE} role</p>
                </div>
              </div>

              {/* Good / Improve */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-accent/10 border border-accent/25 rounded-xl px-4 py-3">
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-accent" />
                    <span className="text-xs font-semibold text-accent">Good</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{evaluation.good}</p>
                </div>
                <div className="bg-amber-500/10 border border-amber-500/25 rounded-xl px-4 py-3">
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-xs font-semibold text-amber-400">Improve</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{evaluation.improve}</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-border">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl gap-2 text-xs flex-1"
                  onClick={loadQuestion}
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Try Another Question
                </Button>
                <Button
                  size="sm"
                  className="rounded-xl gap-2 text-xs flex-1 text-white"
                  style={{ background: "linear-gradient(135deg, #6366F1, #8B5CF6)" }}
                  asChild
                >
                  <a href="/api/login">
                    Sign Up for Full Access <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Upsell Banner */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="rounded-2xl p-5 text-center border border-primary/20"
          style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.08), rgba(139,92,246,0.08))" }}
        >
          <p className="text-sm font-semibold mb-1">Want full access? It's free! 🎉</p>
          <p className="text-xs text-muted-foreground mb-3">Upload your resume, get ATS score, match jobs, and practice unlimited voice interviews.</p>
          <a href="/api/login">
            <Button size="sm" className="rounded-full px-6 text-xs text-white" style={{ background: "linear-gradient(135deg, #6366F1, #8B5CF6)" }}>
              Sign Up Free — No Credit Card
            </Button>
          </a>
        </motion.div>
      </main>
    </div>
  );
}
