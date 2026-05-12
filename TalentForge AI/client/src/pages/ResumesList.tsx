import { useResumes } from "@/hooks/use-resumes";
import { Navigation } from "@/components/Navigation";
import { ResumeCard } from "@/components/ResumeCard";
import { CreateResumeDialog } from "@/components/CreateResumeDialog";
import { Loader2, Plus, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function ResumesList() {
  const { data: resumes, isLoading } = useResumes();
  const [search, setSearch] = useState("");

  const filteredResumes = resumes?.filter(r => 
    r.title.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) {
    return <div className="min-h-screen grid place-items-center"><Loader2 className="animate-spin" /></div>;
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold">My Resumes</h1>
            <p className="text-muted-foreground">Manage and track your resume versions.</p>
          </div>
          <CreateResumeDialog />
        </div>

        {/* Filters */}
        <div className="mb-8 relative max-w-md">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search resumes..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 rounded-xl border-border/50 focus:ring-primary/20"
          />
        </div>

        {filteredResumes && filteredResumes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResumes.map((resume) => (
              <ResumeCard key={resume.id} resume={resume} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-muted/20 rounded-3xl border border-dashed border-border">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-bold">No resumes found</h3>
            <p className="text-muted-foreground mb-6">Upload your first resume to get started with AI analysis.</p>
            <CreateResumeDialog />
          </div>
        )}
      </main>
    </div>
  );
}
