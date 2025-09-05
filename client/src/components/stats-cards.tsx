import { Card, CardContent } from "@/components/ui/card";
import type { ProfileSummary } from "@/lib/types";

interface StatsCardsProps {
  summary: ProfileSummary;
}

export default function StatsCards({ summary }: StatsCardsProps) {
  const { user, totalStars } = summary;

  const stats = [
    {
      label: "Total Stars",
      value: totalStars.toLocaleString(),
      testId: "stat-stars"
    },
    {
      label: "Public Repos",
      value: user.public_repos.toLocaleString(),
      testId: "stat-repos"
    },
    {
      label: "Followers",
      value: user.followers.toLocaleString(),
      testId: "stat-followers"
    },
    {
      label: "Following",
      value: user.following.toLocaleString(),
      testId: "stat-following"
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4" data-testid="stats-cards">
      {stats.map((stat) => (
        <Card key={stat.label}>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary" data-testid={stat.testId}>
              {stat.value}
            </div>
            <div className="text-sm text-muted-foreground">{stat.label}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
