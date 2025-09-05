import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Star, GitFork, ExternalLink, Eye } from "lucide-react";
import type { GitHubRepo, RepoFilters } from "@/lib/types";

interface RepositoryListProps {
  repositories: GitHubRepo[];
  onLoadMore?: () => void;
  hasMore?: boolean;
  isLoading?: boolean;
}

export default function RepositoryList({ 
  repositories, 
  onLoadMore, 
  hasMore = false, 
  isLoading = false 
}: RepositoryListProps) {
  const [filters, setFilters] = useState<RepoFilters>({
    sort: 'stars',
    language: null,
  });

  // Get unique languages from repositories
  const languages = Array.from(
    new Set(repositories.map(repo => repo.language).filter(Boolean))
  ).sort();

  // Filter and sort repositories
  const filteredRepos = repositories
    .filter(repo => !filters.language || repo.language === filters.language)
    .sort((a, b) => {
      switch (filters.sort) {
        case 'stars':
          return b.stargazers_count - a.stargazers_count;
        case 'forks':
          return b.forks - a.forks;
        case 'updated':
          return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
        default:
          return 0;
      }
    });

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.ceil(diffDays / 30)} months ago`;
    return `${Math.ceil(diffDays / 365)} years ago`;
  };

  return (
    <Card data-testid="repository-list">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>Top Repositories</CardTitle>
          <div className="flex items-center space-x-2 mt-2 sm:mt-0">
            <Select
              value={filters.sort}
              onValueChange={(value) => setFilters(prev => ({ ...prev, sort: value as RepoFilters['sort'] }))}
            >
              <SelectTrigger className="w-[150px]" data-testid="select-sort">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="stars">Sort by Stars</SelectItem>
                <SelectItem value="forks">Sort by Forks</SelectItem>
                <SelectItem value="updated">Sort by Updated</SelectItem>
              </SelectContent>
            </Select>
            
            <Select
              value={filters.language || "all"}
              onValueChange={(value) => setFilters(prev => ({ 
                ...prev, 
                language: value === "all" ? null : value 
              }))}
            >
              <SelectTrigger className="w-[140px]" data-testid="select-language">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Languages</SelectItem>
                {languages.map(lang => (
                  <SelectItem key={lang} value={lang!}>{lang}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {filteredRepos.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No repositories found matching the current filters.
          </div>
        ) : (
          filteredRepos.map((repo) => (
            <div
              key={repo.id}
              className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 border border-border rounded-lg hover:bg-accent/50 transition-colors"
              data-testid={`repo-${repo.name}`}
            >
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h4 className="font-medium text-primary hover:underline cursor-pointer">
                    {repo.name}
                  </h4>
                  {repo.language && (
                    <Badge variant="secondary" className="text-xs">
                      {repo.language}
                    </Badge>
                  )}
                  {repo.private && (
                    <Badge variant="outline" className="text-xs">
                      Private
                    </Badge>
                  )}
                </div>
                
                {repo.description && (
                  <p className="text-sm text-muted-foreground mb-2" data-testid={`repo-description-${repo.name}`}>
                    {repo.description}
                  </p>
                )}
                
                <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                  <span className="flex items-center" data-testid={`repo-stars-${repo.name}`}>
                    <Star className="w-3 h-3 mr-1 text-yellow-400" />
                    {repo.stargazers_count.toLocaleString()}
                  </span>
                  <span className="flex items-center" data-testid={`repo-forks-${repo.name}`}>
                    <GitFork className="w-3 h-3 mr-1" />
                    {repo.forks.toLocaleString()}
                  </span>
                  {repo.watchers_count > 0 && (
                    <span className="flex items-center">
                      <Eye className="w-3 h-3 mr-1" />
                      {repo.watchers_count.toLocaleString()}
                    </span>
                  )}
                  <span>Updated {formatDate(repo.updated_at)}</span>
                </div>
              </div>
              
              <a
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 sm:mt-0 text-primary hover:underline text-sm flex items-center"
                data-testid={`link-repo-${repo.name}`}
              >
                View Repository
                <ExternalLink className="w-3 h-3 ml-1" />
              </a>
            </div>
          ))
        )}
        
        {hasMore && (
          <div className="text-center pt-4">
            <Button
              variant="outline"
              onClick={onLoadMore}
              disabled={isLoading}
              data-testid="button-load-more"
            >
              {isLoading ? "Loading..." : "Load More Repositories"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
