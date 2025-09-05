import { useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import type { LanguageData } from "@/lib/types";

ChartJS.register(ArcElement, Tooltip, Legend);

interface LanguageChartProps {
  languages: LanguageData[];
}

export default function LanguageChart({ languages }: LanguageChartProps) {
  const topLanguages = languages.slice(0, 5);

  const data = {
    labels: topLanguages.map(lang => lang.name),
    datasets: [
      {
        data: topLanguages.map(lang => lang.percentage),
        backgroundColor: [
          'hsl(217, 91%, 60%)',
          'hsl(47, 96%, 53%)',
          'hsl(262, 83%, 58%)',
          'hsl(142, 76%, 36%)',
          'hsl(0, 72%, 51%)',
        ],
        borderWidth: 0,
        spacing: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: 'hsl(215, 20.2%, 65.1%)',
          padding: 20,
          usePointStyle: true,
        },
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const label = context.label || '';
            const value = context.parsed || 0;
            return `${label}: ${value.toFixed(1)}%`;
          },
        },
      },
    },
  };

  if (topLanguages.length === 0) {
    return (
      <Card data-testid="language-chart">
        <CardHeader>
          <CardTitle>Language Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center text-muted-foreground">
            No language data available
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="language-chart">
      <CardHeader>
        <CardTitle>Language Breakdown</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64 relative">
          <Doughnut data={data} options={options} />
        </div>
      </CardContent>
    </Card>
  );
}
