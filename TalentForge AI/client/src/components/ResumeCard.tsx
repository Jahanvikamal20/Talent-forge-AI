import { Resume } from "@shared/schema";
import { FileText, TrendingUp, AlertCircle, CheckCircle2, Trash2 } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useState } from "react";
import { useDeleteResume } from "@/hooks/use-resumes";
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

interface ResumeCardProps {
  resume: Resume;
}

export function ResumeCard({ resume }: ResumeCardProps) {
  const score = resume.atsScore || 0;
  const scoreColor = score >= 75 ? "#22C55E" : score >= 55 ? "#F59E0B" : "#EF4444";
  const scoreLabel = score >= 75 ? "Excellent" : score >= 55 ? "Good" : "Needs Work";
  const ScoreIcon = score >= 75 ? CheckCircle2 : score >= 55 ? TrendingUp : AlertCircle;

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const { mutate: deleteResume, isPending: isDeleting } = useDeleteResume();
  const { toast } = useToast();

  const handleDelete = () => {
    deleteResume(resume.id, {
      onSuccess: () => {
        toast({
          title: "Resume Deleted",
          description: "The resume has been successfully deleted.",
          variant: "default",
        });
        setShowDeleteConfirm(false);
      },
      onError: (error: any) => {
        toast({
          title: "Error",
          description: error?.message || "Failed to delete resume. Please try again.",
          variant: "destructive",
        });
      },
    });
  };

  return (
    <>
      <motion.div
        whileHover={{ y: -3 }}
        className="bg-card border border-border rounded-2xl p-5 cursor-pointer hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10 transition-all duration-300 group relative"
        data-testid={`card-resume-${resume.id}`}
      >
        <div className="flex items-start justify-between mb-4">
          <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center group-hover:bg-primary/30 transition-colors">
            <FileText className="w-5 h-5 text-primary" />
          </div>
          <div className="flex items-center gap-2">
            {resume.atsScore !== null && resume.atsScore !== undefined && (
              <div className="flex items-center gap-1.5">
                <ScoreIcon className="w-3.5 h-3.5" style={{ color: scoreColor }} />
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ color: scoreColor, background: `${scoreColor}20` }}>
                  {scoreLabel}
                </span>
              </div>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="w-8 h-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShowDeleteConfirm(true);
              }}
              data-testid={`delete-resume-${resume.id}`}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <Link href={`/resumes/${resume.id}`}>
          <div>
            <h3 className="font-semibold text-sm mb-1 text-foreground truncate">{resume.title}</h3>
            <p className="text-xs text-muted-foreground mb-4">
              {new Date(resume.createdAt!).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
            </p>

            {resume.atsScore !== null && resume.atsScore !== undefined ? (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">ATS Score</span>
                  <span className="text-sm font-bold" style={{ color: scoreColor }}>{score}/100</span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${score}%`, background: scoreColor }}
                  />
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">Analysis pending…</p>
            )}
          </div>
        </Link>
      </motion.div>

      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Resume?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{resume.title}"? This action cannot be undone and all associated data will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-3 justify-end">
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "Deleting..." : "Delete Resume"}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
