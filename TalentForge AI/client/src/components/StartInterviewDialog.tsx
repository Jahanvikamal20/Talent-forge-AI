import { useState } from "react";
import { useCreateInterview } from "@/hooks/use-interviews";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Loader2, PlayCircle, Briefcase } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

const JOB_ROLE_PRESETS = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Data Analyst",
  "Product Manager",
  "Software Engineer",
  "Cybersecurity Analyst",
  "DevOps Engineer",
];

export function StartInterviewDialog({ trigger }: { trigger?: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [jobRole, setJobRole] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const { mutate, isPending } = useCreateInterview();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobRole) return;

    mutate({ jobRole, jobDescription }, {
      onSuccess: (data) => {
        setIsOpen(false);
        setJobRole("");
        setJobDescription("");
        toast({
          title: "Interview session created!",
          description: "Your AI interviewer is ready. Good luck!",
        });
        setLocation(`/interviews/${data.id}`);
      },
      onError: (err) => {
        toast({
          title: "Failed to start interview",
          description: err.message,
          variant: "destructive",
        });
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button
            variant="outline"
            className="border-primary/30 text-primary hover:bg-primary/5 hover:-translate-y-0.5 transition-all"
            data-testid="button-start-interview"
          >
            <PlayCircle className="w-4 h-4 mr-2" /> Mock Interview
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">Start Mock Interview</DialogTitle>
          <p className="text-muted-foreground text-sm">
            Configure your AI interviewer and practice for your target role.
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 mt-2">
          {/* Role Input */}
          <div className="space-y-2">
            <Label htmlFor="role">Job Role / Title</Label>
            <div className="relative">
              <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="role"
                placeholder="e.g. Senior Frontend Developer"
                value={jobRole}
                onChange={(e) => setJobRole(e.target.value)}
                className="pl-9 rounded-xl"
                data-testid="input-job-role"
              />
            </div>
          </div>

          {/* Preset Roles */}
          <div>
            <p className="text-xs text-muted-foreground mb-2">Quick select:</p>
            <div className="flex flex-wrap gap-2">
              {JOB_ROLE_PRESETS.map(role => (
                <Badge
                  key={role}
                  variant={jobRole === role ? "default" : "outline"}
                  className="cursor-pointer hover:bg-primary/10 transition-colors text-xs py-1"
                  onClick={() => setJobRole(role)}
                  data-testid={`badge-role-${role.replace(/\s+/g, "-").toLowerCase()}`}
                >
                  {role}
                </Badge>
              ))}
            </div>
          </div>

          {/* Job Description */}
          <div className="space-y-2">
            <Label htmlFor="jd">
              Job Description <span className="text-muted-foreground font-normal">(optional)</span>
            </Label>
            <Textarea
              id="jd"
              placeholder="Paste the job description for more tailored questions..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              className="min-h-[100px] rounded-xl resize-none text-sm"
              data-testid="textarea-job-description"
            />
          </div>

          <Button
            type="submit"
            disabled={isPending || !jobRole}
            className="w-full rounded-xl h-11"
            data-testid="button-submit-interview"
          >
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Setting up your interviewer...
              </>
            ) : (
              <>
                <PlayCircle className="w-4 h-4 mr-2" /> Start Interview Session
              </>
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
