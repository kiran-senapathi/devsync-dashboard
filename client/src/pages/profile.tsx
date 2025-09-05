import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Github, ArrowLeft, AlertCircle } from "lucide-react";
import { GitHubAPI } from "@/lib/github-api";
import ProfileHeader from "@/components/profile-header";
import StatsCards from "@/components/stats-cards";
import LanguageChart from "@/components/language-chart";
import VelocityChart from "@/components/velocity-chart";
import ContributionHeatmap from "@/components/contribution-heatmap";
import RepositoryList from "@/components/repository-list";
import ActivityTimeline from "@/components/activity-timeline";
import { ProfileSkeleton } from "@/components/loading-skeleton";

export default function Profile() {
  const { username } = useParams();

  const { data: summary, isLoading: summaryLoading, error: summaryError } = useQuery({
    queryKey: ['/api/users', username, 'summary'],
    queryFn: () => GitHubAPI.getProfileSummary(username!),
    enabled: !!username,
  });

  const { data: repositories, isLoading: reposLoading } = useQuery({
    queryKey: ['/api/users', username, 'repos'],
    queryFn: () => GitHubAPI.getRepositories(username!),
    enabled: !!username,
  });

  const { data: languages, isLoading: languagesLoading } = useQuery({
    queryKey: ['/api/users', username, 'languages'],
    queryFn: () => GitHubAPI.getLanguages(username!),
    enabled: !!username,
  });

  const { data: contributions, isLoading: contributionsLoading } = useQuery({
    queryKey: ['/api/users', username, 'contributions'],
    queryFn: () => GitHubAPI.getContributions(username!),
    enabled: !!username,
  });

  if (!username) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="h-8 w-8 text-destructive mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-2">Invalid URL</h1>
            <p className="text-muted-foreground mb-4">
              Please provide a valid GitHub username.
            </p>
            <Link to="/">
              <Button>Go Home</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (summaryError) {
    return (
      <div className="min-h-screen bg-background" data-testid="page-profile-error">
        {/* Header */}
        <header className="border-b border-border bg-card/50 backdrop-blur-sm">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center space-x-3">
              <Link to="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
              </Link>
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Github className="text-primary-foreground text-sm" />
              </div>
              <h1 className="text-xl font-bold">DevSync</h1>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {summaryError instanceof Error 
                ? summaryError.message 
                : "Failed to load profile. Please check the username and try again."}
            </AlertDescription>
          </Alert>
          
          <div className="mt-6 text-center">
            <Link to="/">
              <Button>Try Another Username</Button>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const isLoading = summaryLoading || reposLoading || languagesLoading || contributionsLoading;

  return (
    <div className="min-h-screen bg-background" data-testid="page-profile">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center space-x-3">
            <Link to="/">
              <Button variant="ghost" size="sm" data-testid="button-back">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Github className="text-primary-foreground text-sm" />
            </div>
            <h1 className="text-xl font-bold">DevSync</h1>
            {summary && (
              <span className="text-muted-foreground">
                - {summary.user.name || summary.user.login}
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {isLoading || !summary ? (
          <ProfileSkeleton />
        ) : (
          <div className="space-y-8">
            {/* Profile Header */}
            <ProfileHeader summary={summary} />

            {/* Stats Cards */}
            <StatsCards summary={summary} />

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {languages && <LanguageChart languages={languages} />}
              {contributions && <VelocityChart contributions={contributions} />}
            </div>

            {/* Contribution Heatmap */}
            {contributions && <ContributionHeatmap contributions={contributions} />}

            {/* Repository List */}
            {repositories && (
              <RepositoryList 
                repositories={repositories}
              />
            )}

            {/* Activity Timeline */}
            <ActivityTimeline username={username} />
          </div>
        )}
      </main>
    </div>
  );
}
