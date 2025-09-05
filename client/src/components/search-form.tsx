import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Github } from "lucide-react";

interface SearchFormProps {
  onSearch?: (username: string) => void;
}

export default function SearchForm({ onSearch }: SearchFormProps) {
  const [username, setUsername] = useState("");
  const [, setLocation] = useLocation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      const cleanUsername = username.trim();
      if (onSearch) {
        onSearch(cleanUsername);
      } else {
        setLocation(`/profile/${cleanUsername}`);
      }
    }
  };

  return (
    <section className="text-center mb-12" data-testid="search-section">
      <h2 className="text-4xl font-bold mb-4">Developer Profile Dashboard</h2>
      <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
        Transform your GitHub data into beautiful, interactive insights. Get language breakdowns, contribution heatmaps, and export professional portfolio reports.
      </p>
      
      <Card className="max-w-md mx-auto">
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Github className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                type="text"
                placeholder="Enter GitHub username..."
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="pl-10"
                data-testid="input-username"
              />
            </div>
            <Button type="submit" className="w-full" data-testid="button-search">
              <Search className="mr-2 h-4 w-4" />
              Search Profile
            </Button>
          </form>
        </CardContent>
      </Card>
    </section>
  );
}
