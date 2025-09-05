import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ContributionData, ContributionCell } from "@/lib/types";

interface ContributionHeatmapProps {
  contributions: ContributionData;
}

export default function ContributionHeatmap({ contributions }: ContributionHeatmapProps) {
  // Convert weeks data to heatmap grid
  const generateHeatmapData = (): ContributionCell[] => {
    const cells: ContributionCell[] = [];
    const now = new Date();
    const oneDay = 24 * 60 * 60 * 1000;
    
    // Start from 52 weeks ago
    const startDate = new Date(now.getTime() - (52 * 7 * oneDay));
    
    for (let week = 0; week < 53; week++) {
      for (let day = 0; day < 7; day++) {
        const date = new Date(startDate.getTime() + (week * 7 * oneDay) + (day * oneDay));
        
        // Find matching week data
        const weekData = contributions.weeks[week];
        const count = weekData ? weekData.c : 0;
        
        // Determine level based on count
        let level: 0 | 1 | 2 | 3 | 4 = 0;
        if (count > 0) {
          if (count >= 10) level = 4;
          else if (count >= 7) level = 3;
          else if (count >= 4) level = 2;
          else level = 1;
        }
        
        cells.push({ date, count, level });
      }
    }
    
    return cells;
  };

  const heatmapData = generateHeatmapData();

  const getLevelClass = (level: 0 | 1 | 2 | 3 | 4): string => {
    const classes = {
      0: 'bg-muted',
      1: 'bg-primary/30',
      2: 'bg-primary/60',
      3: 'bg-primary/80',
      4: 'bg-primary',
    };
    return classes[level];
  };

  return (
    <Card data-testid="contribution-heatmap">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>Contribution Heatmap</CardTitle>
          <div className="flex items-center space-x-2 text-sm text-muted-foreground mt-2 sm:mt-0">
            <span>Less</span>
            <div className="flex space-x-1">
              {[0, 1, 2, 3, 4].map(level => (
                <div
                  key={level}
                  className={`w-3 h-3 rounded-sm ${getLevelClass(level as 0 | 1 | 2 | 3 | 4)}`}
                />
              ))}
            </div>
            <span>More</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <div 
            className="grid gap-1 min-w-full"
            style={{ 
              gridTemplateColumns: 'repeat(53, 12px)',
              gridTemplateRows: 'repeat(7, 12px)',
              gridAutoFlow: 'column'
            }}
          >
            {heatmapData.map((cell, index) => (
              <div
                key={index}
                className={`w-3 h-3 rounded-sm ${getLevelClass(cell.level)} transition-colors hover:ring-1 hover:ring-ring`}
                title={`${cell.date.toLocaleDateString()}: ${cell.count} contributions`}
                data-testid={`contribution-cell-${index}`}
              />
            ))}
          </div>
        </div>
        
        <div className="mt-4 text-sm text-muted-foreground" data-testid="text-total-contributions">
          {contributions.total.toLocaleString()} contributions in the last year
        </div>
      </CardContent>
    </Card>
  );
}
