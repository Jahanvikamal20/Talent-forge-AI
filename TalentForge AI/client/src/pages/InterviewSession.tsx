import { useParams, Link, useLocation } from "wouter";
import { useInterview, useAddInterviewMessage, useEndInterview } from "@/hooks/use-interviews";
import { Navigation } from "@/components/Navigation";
import {
  Loader2, ArrowLeft, Send, Lightbulb, Bot,
  Volume2, Mic, MicOff, Square
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useState, useRef, useEffect, useCallback } from "react";
import { InterviewMessage } from "@shared/schema";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

function TypingIndicator() {
  return (
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center flex-shrink-0">
        <Bot className="w-4 h-4 text-primary" />
      </div>
      <div className="bg-card border border-border rounded-2xl rounded-tl-sm px-4 py-3">
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map(i => (
            <motion.div
              key={i}
              className="w-2 h-2 rounded-full bg-primary/50"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 0.55, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export default function InterviewSession() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { data, isLoading } = useInterview(Number(id));
  const { mutate: sendMessage, isPending: isSending } = useAddInterviewMessage();
  const { mutate: endInterview, isPending: isEndingSession } = useEndInterview();
  const [input, setInput] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const { toast } = useToast();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [data?.messages, isSending]);

  // Text-to-Speech: read AI question aloud
  const speakText = useCallback((text: string) => {
    if (!window.speechSynthesis) {
      toast({ title: "Not supported", description: "Your browser doesn't support speech synthesis.", variant: "destructive" });
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.95;
    utter.pitch = 1;
    utter.onstart = () => setIsSpeaking(true);
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utter);
  }, [toast]);

  const stopSpeaking = () => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  };

  // Speech-to-Text: record voice answer
  const startRecording = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast({ title: "Not supported", description: "Your browser doesn't support speech recognition. Try Chrome.", variant: "destructive" });
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((r: any) => r[0].transcript)
        .join("");
      setInput(transcript);
    };

    recognition.onerror = () => {
      setIsRecording(false);
      toast({ title: "Recording error", description: "Could not capture audio. Check microphone permissions.", variant: "destructive" });
    };

    recognition.onend = () => setIsRecording(false);

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
  }, [toast]);

  const stopRecording = () => {
    recognitionRef.current?.stop();
    setIsRecording(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">Loading interview session...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-center">
        <div>
          <p className="text-lg font-bold mb-2">Interview not found</p>
          <Link href="/"><Button variant="outline">Back to Dashboard</Button></Link>
        </div>
      </div>
    );
  }

  const handleSend = () => {
    if (!input.trim() || isSending) return;
    stopRecording();
    sendMessage({ id: data.interview.id, content: input }, {
      onSuccess: () => setInput(""),
    });
  };

  const handleEndSession = () => {
    if (!data?.interview.id || data.interview.status === "completed") return;
    endInterview(data.interview.id, {
      onSuccess: () => {
        toast({
          title: "Interview Completed",
          description: "Your interview session has ended. Redirecting to dashboard...",
          variant: "default",
        });
        setTimeout(() => {
          setLocation("/");
        }, 1000);
      },
      onError: (error: any) => {
        const errorMsg = error?.message || "Failed to end interview. Please try again.";
        toast({
          title: "Error",
          description: errorMsg.includes("already completed") ? "This interview has already been completed." : errorMsg,
          variant: "destructive",
        });
      },
    });
    setShowEndConfirm(false);
  };

  const lastAiMessage = [...(data.messages || [])].reverse().find(m => m.role === "assistant");

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navigation />

      <div className="flex-1 flex flex-col max-w-4xl w-full mx-auto pt-16 h-screen">
        {/* Header */}
        <div className="sticky top-16 z-40 flex items-center justify-between px-4 py-3 border-b border-border bg-card/60 backdrop-blur-sm flex-shrink-0">
          <div className="flex items-center gap-3">
            <Link href="/interviews">
              <Button variant="ghost" size="icon" className="rounded-full h-8 w-8 text-muted-foreground hover:text-foreground">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center">
                <Bot className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="font-display font-bold text-sm">{data.interview.jobRole} Interview</h1>
                <div className="flex items-center gap-1.5">
                  {data.interview.status === "completed" ? (
                    <>
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                      <p className="text-xs text-green-500">Interview Completed</p>
                    </>
                  ) : (
                    <>
                      <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                      <p className="text-xs text-muted-foreground">AI Interviewer Alex • Live</p>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Read aloud last AI question */}
            {lastAiMessage && data.interview.status !== "completed" && (
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl text-xs h-8 border-border text-muted-foreground hover:text-foreground gap-1.5"
                onClick={() => isSpeaking ? stopSpeaking() : speakText(lastAiMessage.content)}
                data-testid="button-listen"
              >
                {isSpeaking ? <Square className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                {isSpeaking ? "Stop" : "Listen"}
              </Button>
            )}
            {/* Show End Session button only if interview is not completed */}
            {data.interview.status !== "completed" ? (
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl text-xs h-8 border-destructive/40 text-destructive hover:bg-destructive/10"
                onClick={() => setShowEndConfirm(true)}
                disabled={isEndingSession}
                data-testid="button-end-session"
              >
                {isEndingSession ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin mr-1" />
                    Ending...
                  </>
                ) : (
                  "End Session"
                )}
              </Button>
            ) : (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-green-500/10 border border-green-500/25">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                <span className="text-xs font-medium text-green-600">Completed</span>
              </div>
            )}
          </div>
        </div>

        {/* Messages - positioned below sticky header */}
        <ScrollArea className="flex-1 px-4 py-5">
          <div className="space-y-5 max-w-3xl mx-auto">
            {data.messages.length === 0 && (
              <div className="text-center py-14 text-muted-foreground">
                <Bot className="w-12 h-12 text-primary/30 mx-auto mb-3" />
                <p className="text-sm">Your interview is starting. Alex will greet you shortly...</p>
              </div>
            )}

            <AnimatePresence initial={false}>
              {data.messages.map((msg: InterviewMessage) => {
                const isUser = msg.role === "user";
                const feedback = msg.feedback as any;

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, ease: "easeOut" }}
                    className={`flex items-start gap-3 ${isUser ? "flex-row-reverse" : ""}`}
                  >
                    {/* Avatar */}
                    {!isUser ? (
                      <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Bot className="w-4 h-4 text-primary" />
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-muted border border-border flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold text-muted-foreground">
                        ME
                      </div>
                    )}

                    <div className={`max-w-[78%] space-y-2 flex flex-col ${isUser ? "items-end" : "items-start"}`}>
                      <div className={`
                        px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-wrap
                        ${isUser
                          ? "text-white rounded-tr-sm"
                          : "bg-card border border-border text-foreground rounded-tl-sm"}
                      `}
                        style={isUser ? { background: "linear-gradient(135deg, #6366F1, #8B5CF6)" } : {}}
                      >
                        {msg.content}
                      </div>

                      {/* Per-answer feedback pill */}
                      {isUser && feedback && (feedback.comment || feedback.rating) && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          transition={{ duration: 0.25, delay: 0.15 }}
                          className="bg-amber-500/10 border border-amber-500/25 rounded-xl px-3.5 py-2.5 text-xs max-w-[90%]"
                          data-testid={`feedback-message-${msg.id}`}
                        >
                          <div className="flex items-center gap-1.5 mb-1 text-amber-400">
                            <Lightbulb className="w-3.5 h-3.5 flex-shrink-0" />
                            <span className="font-semibold">
                              AI Feedback {feedback.rating ? `— ${feedback.rating}/10` : ""}
                            </span>
                          </div>
                          <p className="leading-relaxed text-amber-200/80">{feedback.comment}</p>
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {isSending && <TypingIndicator />}
            <div ref={bottomRef} />
          </div>
        </ScrollArea>

        {/* Input Area - Hide when interview is completed */}
        {data.interview.status !== "completed" && (
        <div className="px-4 pb-4 pt-3 border-t border-border bg-card/60 backdrop-blur-sm flex-shrink-0">
          <div className="max-w-3xl mx-auto">
            {/* Voice recording banner */}
            <AnimatePresence>
              {isRecording && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-3 flex items-center gap-2 text-xs text-accent bg-accent/10 border border-accent/25 rounded-xl px-3 py-2"
                >
                  <motion.div
                    className="w-2 h-2 rounded-full bg-accent"
                    animate={{ opacity: [1, 0.3, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                  Recording… speak your answer clearly
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex gap-2 items-end">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
                }}
                placeholder="Type your answer… (Enter to send, Shift+Enter for new line)"
                className="resize-none min-h-[56px] max-h-[120px] rounded-2xl border-border bg-muted/40 text-sm focus:ring-primary/30"
                data-testid="textarea-answer"
              />

              {/* Voice input button */}
              <Button
                size="icon"
                variant="outline"
                className={`rounded-2xl h-14 w-12 flex-shrink-0 border-border transition-all ${
                  isRecording
                    ? "bg-destructive/20 border-destructive text-destructive animate-pulse"
                    : "text-muted-foreground hover:text-primary hover:border-primary"
                }`}
                onClick={() => isRecording ? stopRecording() : startRecording()}
                title={isRecording ? "Stop recording" : "Answer with voice"}
                data-testid="button-voice"
              >
                {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </Button>

              {/* Send button */}
              <Button
                size="icon"
                onClick={handleSend}
                disabled={!input.trim() || isSending}
                className="rounded-2xl h-14 w-12 flex-shrink-0"
                style={{ background: "linear-gradient(135deg, #6366F1, #8B5CF6)" }}
                data-testid="button-send-answer"
              >
                {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </Button>
            </div>

            <p className="text-xs text-muted-foreground mt-2 text-center">
              Use the mic button for voice answers, or type your response above
            </p>
          </div>
        </div>
        )}

        {/* End Session Confirmation Dialog */}
        <AlertDialog open={showEndConfirm && data.interview.status !== "completed"} onOpenChange={setShowEndConfirm}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>End Interview Session?</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to end this interview? This action cannot be undone and your session will be marked as completed.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="flex gap-3 justify-end">
              <AlertDialogCancel disabled={isEndingSession}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleEndSession}
                disabled={isEndingSession || data.interview.status === "completed"}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {isEndingSession ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Ending...
                  </>
                ) : (
                  "End Session"
                )}
              </AlertDialogAction>
            </div>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
