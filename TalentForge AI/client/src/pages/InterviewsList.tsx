import { useInterviews, useDeleteInterview } from "@/hooks/use-interviews";
import { Navigation } from "@/components/Navigation";
import { StartInterviewDialog } from "@/components/StartInterviewDialog";
import { Loader2, MessageSquare, Clock, CheckCircle2, PlayCircle, Bot, Trash2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Interview } from "@shared/schema";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

function InterviewCard({ interview }: { interview: Interview }) {
  const isCompleted = interview.status === "completed";
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const { mutate: deleteInterview, isPending: isDeleting } = useDeleteInterview();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    deleteInterview(interview.id, {
      onSuccess: () => {
        toast({
          title: "Interview Deleted",
          description: "The interview session has been successfully deleted.",
          variant: "default",
        });
        setShowDeleteConfirm(false);
      },
      onError: (error: any) => {
        toast({
          title: "Error",
          description: error?.message || "Failed to delete interview. Please try again.",
          variant: "destructive",
        });
      },
    });
  };

  return (
    <>
      <motion.div
        variants={itemVariants}
        whileHover={{ y: -3 }}
        className="bg-card border border-border rounded-2xl p-5 cursor-pointer hover:border-secondary/40 hover:shadow-lg hover:shadow-secondary/10 transition-all duration-300 group relative"
        data-testid={`card-interview-${interview.id}`}
      >
        <div className="flex items-start justify-between mb-4">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center group-hover:opacity-80 transition-opacity" style={{ background: "rgba(139,92,246,0.2)" }}>
            <Bot className="w-5 h-5" style={{ color: "#8B5CF6" }} />
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5 ${
              isCompleted ? "bg-accent/15 text-accent" : "bg-amber-500/15 text-amber-400"
            }`}>
              {isCompleted ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
              {isCompleted ? "Completed" : "In Progress"}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="w-8 h-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShowDeleteConfirm(true);
              }}
              data-testid={`delete-interview-${interview.id}`}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <Link href={`/interviews/${interview.id}`} className="pointer-events-none">
          <div
            className="cursor-pointer"
            onClick={(e) => {
              // Only navigate if not clicking on the delete button area
              if (!(e.target as HTMLElement).closest('[data-testid*="delete"]')) {
                setLocation(`/interviews/${interview.id}`);
              }
            }}
          >
            <h3 className="font-semibold text-sm mb-1 text-foreground">{interview.jobRole}</h3>
            <p className="text-xs text-muted-foreground mb-4">
              {new Date(interview.createdAt!).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}
            </p>

            <div className="flex items-center justify-between">
              {interview.score ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Score:</span>
                  <span className="text-sm font-bold text-accent">{interview.score}/10</span>
                </div>
              ) : (
                <div />
              )}
              <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: "#8B5CF6" }}>
                <PlayCircle className="w-3.5 h-3.5" />
                Continue
              </div>
            </div>
          </div>
        </Link>
      </motion.div>

      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Interview?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the "{interview.jobRole}" interview session? This action cannot be undone and all associated messages and data will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-3 justify-end">
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "Deleting..." : "Delete Interview"}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export default function InterviewsList() {
  const { data: interviews, isLoading } = useInterviews();

  return (
    <div className="min-h-screen bg-background pb-20">
      <Navigation />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold">Mock Interviews</h1>
            <p className="text-muted-foreground mt-1 text-sm">
              {interviews?.length
                ? `${interviews.length} session${interviews.length !== 1 ? "s" : ""} — practice makes perfect`
                : "Start your first AI-powered mock interview"}
            </p>
          </div>
          <StartInterviewDialog />
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        ) : interviews && interviews.length > 0 ? (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {interviews.map(iv => (
              <InterviewCard key={iv.id} interview={iv} />
            ))}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-24 bg-card rounded-2xl border-2 border-dashed border-border"
          >
            <div className="w-16 h-16 rounded-2xl mx-auto mb-5 flex items-center justify-center" style={{ background: "rgba(139,92,246,0.15)" }}>
              <MessageSquare className="w-8 h-8" style={{ color: "#8B5CF6" }} />
            </div>
            <h3 className="text-lg font-display font-bold mb-2">No interviews yet</h3>
            <p className="text-muted-foreground text-sm mb-6 max-w-xs mx-auto">
              Practice with AI Alex for any role. Get per-answer feedback and build confidence.
            </p>
            <StartInterviewDialog />
          </motion.div>
        )}
      </main>
    </div>
  );
}
