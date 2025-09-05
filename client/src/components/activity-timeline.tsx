import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GitBranch, Star, GitPullRequest, GitCommit } from "lucide-react";

interface ActivityItem {
  id: string;
  type: 'push' | 'star' | 'pr' | 'commit';
  message: string;
  repo?: string;
  timestamp: string;
}

interface ActivityTimelineProps {
  username: string;
}

export default function ActivityTimeline({ username }: ActivityTimelineProps) {
  // This would typically fetch real activity data from the API
  // For now, we'll show a placeholder since we don't have a specific activity endpoint
  const activities: ActivityItem[] = [
    {
      id: '1',
      type: 'push',
      message: 'Pushed 3 commits',
      repo: 'awesome-react-dashboard',
      timestamp: '2 hours ago',
    },
    {
      id: '2',
      type: 'star',
      message: 'Starred',
      repo: 'vercel/next.js',
      timestamp: '1 day ago',
    },
    {
      id: '3',
      type: 'pr',
      message: 'Created pull request',
      repo: 'python-data-pipeline',
      timestamp: '3 days ago',
    },
  ];

  const getActivityIcon = (type: ActivityItem['type']) => {
    switch (type) {
      case 'push':
      case 'commit':
        return <GitCommit className="w-4 h-4 text-primary" />;
      case 'star':
        return <Star className="w-4 h-4 text-yellow-400" />;
      case 'pr':
        return <GitPullRequest className="w-4 h-4 text-blue-400" />;
      default:
        return <GitBranch className="w-4 h-4 text-primary" />;
    }
  };

  return (
    <Card data-testid="activity-timeline">
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => (
            <div key={activity.id} className="flex items-start space-x-3" data-testid={`activity-${activity.id}`}>
              <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center mt-1">
                {getActivityIcon(activity.type)}
              </div>
              <div className="flex-1">
                <p className="text-sm">
                  <span className="font-medium">{activity.message}</span>
                  {activity.repo && (
                    <>
                      {' to '}
                      <a href="#" className="text-primary hover:underline">
                        {activity.repo}
                      </a>
                    </>
                  )}
                </p>
                <p className="text-xs text-muted-foreground">{activity.timestamp}</p>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-6 text-center">
          <p className="text-sm text-muted-foreground">
            Activity timeline shows recent GitHub events. Connect with GitHub API for real-time data.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
