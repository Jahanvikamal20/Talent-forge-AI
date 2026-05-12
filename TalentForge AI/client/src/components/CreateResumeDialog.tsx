import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Upload, FileText, X, CloudUpload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useLocation } from "wouter";

export function CreateResumeDialog({ trigger }: { trigger?: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isPending, setIsPending] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles[0]) {
      setFile(acceptedFiles[0]);
      if (!title) {
        setTitle(acceptedFiles[0].name.replace(/\.[^/.]+$/, ""));
      }
    }
  }, [title]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "text/plain": [".txt"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file && !title) return;

    setIsPending(true);
    try {
      const formData = new FormData();
      if (file) formData.append("resume", file);
      formData.append("title", title || file?.name.replace(/\.[^/.]+$/, "") || "My Resume");

      const res = await fetch(api.resumes.create.path, {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Upload failed");
      }

      const data = await res.json();
      await queryClient.invalidateQueries({ queryKey: [api.resumes.list.path] });

      setIsOpen(false);
      setFile(null);
      setTitle("");

      toast({
        title: "Resume analyzed!",
        description: "Your resume has been processed successfully.",
      });

      setLocation(`/resumes/${data.id}`);
    } catch (err: any) {
      toast({
        title: "Upload failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setIsPending(false);
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="shadow-md shadow-primary/20 hover:shadow-primary/30 hover:-translate-y-0.5 transition-all" data-testid="button-upload-resume">
            <Upload className="w-4 h-4 mr-2" /> Upload Resume
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">Upload Your Resume</DialogTitle>
          <p className="text-muted-foreground text-sm">
            Upload your PDF resume for instant AI-powered ATS analysis.
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 mt-2">
          {/* Drop Zone */}
          <div
            {...getRootProps()}
            data-testid="dropzone-resume"
            className={`
              relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200
              ${isDragActive
                ? "border-primary bg-primary/5 scale-[1.02]"
                : file
                  ? "border-accent/50 bg-accent/10"
                  : "border-border hover:border-primary/60 hover:bg-primary/3"}
            `}
          >
            <input {...getInputProps()} />
            {file ? (
              <div className="flex flex-col items-center gap-3">
                <div className="w-12 h-12 bg-accent/20 rounded-xl flex items-center justify-center">
                  <FileText className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-foreground">{file.name}</p>
                  <p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground hover:text-destructive h-7 text-xs"
                  onClick={(e) => { e.stopPropagation(); setFile(null); }}
                >
                  <X className="w-3 h-3 mr-1" /> Remove
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${isDragActive ? "bg-primary/20" : "bg-muted"}`}>
                  <CloudUpload className={`w-7 h-7 transition-colors ${isDragActive ? "text-primary" : "text-muted-foreground"}`} />
                </div>
                <div>
                  <p className="font-semibold text-sm">
                    {isDragActive ? "Drop your resume here!" : "Drag & drop your resume"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">or click to browse files</p>
                </div>
                <p className="text-xs text-muted-foreground/70">PDF, DOC, DOCX, TXT — max 10MB</p>
              </div>
            )}
          </div>

          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="resume-title">Resume Title</Label>
            <Input
              id="resume-title"
              placeholder="e.g. Software Engineer Resume 2025"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-xl"
              data-testid="input-resume-title"
            />
          </div>

          <Button
            type="submit"
            disabled={isPending || (!file && !title)}
            className="w-full rounded-xl h-11"
            data-testid="button-analyze-resume"
          >
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analyzing resume — this may take a moment...
              </>
            ) : (
              <>
                <FileText className="w-4 h-4 mr-2" /> Analyze Resume
              </>
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
