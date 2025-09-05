import { apiRequest } from "./queryClient";
import type { ProfileSummary, GitHubRepo, ContributionData, LanguageData } from "./types";

export class GitHubAPI {
  static async getProfileSummary(username: string): Promise<ProfileSummary> {
    const response = await apiRequest("GET", `/api/users/${username}/summary`);
    return response.json();
  }

  static async getRepositories(username: string, page = 1, perPage = 30): Promise<GitHubRepo[]> {
    const response = await apiRequest("GET", `/api/users/${username}/repos?page=${page}&per_page=${perPage}`);
    return response.json();
  }

  static async getLanguages(username: string): Promise<LanguageData[]> {
    const response = await apiRequest("GET", `/api/users/${username}/languages`);
    return response.json();
  }

  static async getContributions(username: string): Promise<ContributionData> {
    const response = await apiRequest("GET", `/api/users/${username}/contributions`);
    return response.json();
  }

  static async downloadPDF(username: string): Promise<Blob> {
    const response = await fetch(`/api/users/${username}/report.pdf`);
    if (!response.ok) {
      throw new Error(`Failed to generate PDF: ${response.statusText}`);
    }
    return response.blob();
  }
}
