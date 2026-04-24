import { useState, useMemo } from "react";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import JobCard from "@/components/JobCard";
import { sampleJobs } from "@/data/sampleJobs";

const Index = () => {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredJobs = useMemo(() => {
    if (!searchQuery) return sampleJobs;
    const q = searchQuery.toLowerCase();
    return sampleJobs.filter(
      (job) =>
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q) ||
        job.description.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection onSearch={setSearchQuery} />

      <section className="container py-12 md:py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground">
              {searchQuery ? `Results for "${searchQuery}"` : "Latest Opportunities"}
            </h2>
            <p className="text-muted-foreground mt-1">
              {filteredJobs.length} job{filteredJobs.length !== 1 ? "s" : ""} available
            </p>
          </div>
        </div>

        {filteredJobs.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredJobs.map((job, i) => (
              <JobCard key={job.id} job={job} index={i} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-muted-foreground">
            <p className="text-lg">No jobs found matching your search.</p>
            <button
              onClick={() => setSearchQuery("")}
              className="text-primary underline mt-2"
            >
              Clear search
            </button>
          </div>
        )}
      </section>

      <footer className="border-t border-border py-8 mt-8">
        <div className="container text-center text-sm text-muted-foreground">
          © 2026 JobBoard. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default Index;