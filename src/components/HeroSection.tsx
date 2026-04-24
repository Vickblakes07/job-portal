import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";

interface HeroSectionProps {
  onSearch: (query: string) => void;
}

const HeroSection = ({ onSearch }: HeroSectionProps) => {
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <section className="hero-gradient text-primary-foreground py-20 md:py-28">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl mx-auto text-center"
        >
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold font-heading mb-4 leading-tight">
            Find Retail &
            <span className="text-accent"> Service Jobs</span>
          </h1>
          <p className="text-lg md:text-xl opacity-80 mb-8 font-body">
            Browse thousands of positions at Walmart, Target, Amazon, Tesco, and more across the USA, Canada, UK & Germany.
          </p>

          <form onSubmit={handleSearch} className="flex gap-2 max-w-lg mx-auto">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search jobs by title, location..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-10 bg-card text-card-foreground border-0 h-12"
              />
            </div>
            <Button type="submit" size="lg" className="h-12 px-6">
              Search
            </Button>
          </form>

          <div className="mt-6 flex flex-wrap justify-center gap-2 text-sm opacity-70">
            <span>Popular:</span>
            {["Cashier", "Warehouse", "Store Associate", "Driver"].map((tag) => (
              <button
                key={tag}
                onClick={() => onSearch(tag)}
                className="underline underline-offset-2 hover:opacity-100 transition-opacity"
              >
                {tag}
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;