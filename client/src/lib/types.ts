import type { 
  GitHubUser, 
  GitHubRepo, 
  ProfileSummary, 
  ContributionData 
} from "@shared/schema";

export type { GitHubUser, GitHubRepo, ProfileSummary, ContributionData };

export interface LanguageData {
  name: string;
  bytes: number;
  percentage: number;
}

export interface ChartData {
  labels: string[];
  datasets: {
    data: number[];
    backgroundColor: string[];
    borderWidth: number;
    spacing?: number;
  }[];
}

export interface VelocityData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    borderColor: string;
    backgroundColor: string;
    borderWidth: number;
    fill: boolean;
    tension: number;
  }[];
}

export interface ContributionCell {
  date: Date;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface RepoFilters {
  sort: 'stars' | 'forks' | 'updated';
  language: string | null;
}
