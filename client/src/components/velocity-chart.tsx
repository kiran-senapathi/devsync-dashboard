import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import type { ContributionData } from "@/lib/types";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface VelocityChartProps {
  contributions: ContributionData;
}

export default function VelocityChart({ contributions }: VelocityChartProps) {
  // Get last 12 weeks of data
  const last12Weeks = contributions.weeks.slice(-12);
  
  const data = {
    labels: last12Weeks.map((_, index) => `Week ${index + 1}`),
    datasets: [
      {
        label: 'Commits',
        data: last12Weeks.map(week => week.c),
        borderColor: 'hsl(142, 76%, 36%)',
        backgroundColor: 'hsl(142, 76%, 36%, 0.1)',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            return `Commits: ${context.parsed.y}`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'hsl(217, 32%, 17%)',
        },
        ticks: {
          color: 'hsl(215, 20.2%, 65.1%)',
        },
      },
      x: {
        grid: {
          color: 'hsl(217, 32%, 17%)',
        },
        ticks: {
          color: 'hsl(215, 20.2%, 65.1%)',
        },
      },
    },
  };

  return (
    <Card data-testid="velocity-chart">
      <CardHeader>
        <CardTitle>Commit Velocity (Last 12 Weeks)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64 relative">
          <Line data={data} options={options} />
        </div>
      </CardContent>
    </Card>
  );
}
