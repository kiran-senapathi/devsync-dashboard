import { 
  GitHubUser, 
  GitHubRepo, 
  GitHubLanguages,
  ContributionData,
  ProfileSummary,
  githubUserSchema,
  githubRepoSchema,
  githubLanguagesSchema,
  contributionDataSchema
} from "@shared/schema";
import { CacheService } from "./cache";

const GITHUB_TOKEN = process.env.GITHUB_TOKEN || process.env.GITHUB_ACCESS_TOKEN || "";
const GITHUB_API_BASE = "https://api.github.com";

export class GitHubService {
  private static async makeRequest(
    url: string, 
    options: RequestInit = {}
  ): Promise<Response> {
    const headers: Record<string, string> = {
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'DevSync-Dashboard',
      ...(options.headers as Record<string, string> || {}),
    };

    if (GITHUB_TOKEN) {
      headers['Authorization'] = `token ${GITHUB_TOKEN}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('GitHub user not found');
      }
      if (response.status === 403) {
        throw new Error('GitHub API rate limit exceeded');
      }
      throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
    }

    return response;
  }

  private static async makeRequestWithCache<T>(
    url: string,
    cacheKey: string,
    cacheType: 'user' | 'repos' | 'languages' | 'contributions',
    validator: (data: any) => T
  ): Promise<T> {
    // Check cache first
    const cached = await CacheService.get<T>(cacheKey);
    if (cached) {
      return cached;
    }

    // Check ETag for conditional request
    const etag = await CacheService.getEtag(cacheKey);
    const headers: HeadersInit = {};
    if (etag) {
      headers['If-None-Match'] = etag;
    }

    const response = await this.makeRequest(url, { headers });

    if (response.status === 304) {
      // Not modified, return cached data
      const cachedData = await CacheService.get<T>(cacheKey);
      if (cachedData) {
        return cachedData;
      }
    }

    const data = await response.json();
    const validatedData = validator(data);
    
    // Cache the response
    const responseEtag = response.headers.get('etag');
    await CacheService.set(cacheKey, validatedData, cacheType, responseEtag || undefined);

    return validatedData;
  }

  static async getUser(username: string): Promise<GitHubUser> {
    const cacheKey = `github:user:${username}`;
    const url = `${GITHUB_API_BASE}/users/${username}`;
    
    return this.makeRequestWithCache(
      url,
      cacheKey,
      'user',
      (data) => githubUserSchema.parse(data)
    );
  }

  static async getUserRepos(username: string, page = 1, perPage = 30): Promise<GitHubRepo[]> {
    const cacheKey = `github:repos:${username}:${page}:${perPage}`;
    const url = `${GITHUB_API_BASE}/users/${username}/repos?page=${page}&per_page=${perPage}&sort=updated`;
    
    return this.makeRequestWithCache(
      url,
      cacheKey,
      'repos',
      (data) => githubRepoSchema.array().parse(data)
    );
  }

  static async getRepoLanguages(username: string, repo: string): Promise<GitHubLanguages> {
    const cacheKey = `github:languages:${username}:${repo}`;
    const url = `${GITHUB_API_BASE}/repos/${username}/${repo}/languages`;
    
    return this.makeRequestWithCache(
      url,
      cacheKey,
      'languages',
      (data) => githubLanguagesSchema.parse(data)
    );
  }

  static async getUserContributions(username: string): Promise<ContributionData> {
    const cacheKey = `github:contributions:${username}`;
    
    // For contributions, we need to use the GraphQL API or parse from profile page
    // For now, we'll create a simplified version using commit activity
    const url = `${GITHUB_API_BASE}/users/${username}/events?per_page=100`;
    
    try {
      const response = await this.makeRequest(url);
      const events = await response.json();
      
      // Process events to create contribution-like data
      const weeks = [];
      const now = new Date();
      const weekMs = 7 * 24 * 60 * 60 * 1000;
      
      for (let i = 0; i < 52; i++) {
        const weekStart = new Date(now.getTime() - (i * weekMs));
        const weekCommits = events.filter((event: any) => {
          if (event.type !== 'PushEvent') return false;
          const eventDate = new Date(event.created_at);
          return eventDate >= weekStart && eventDate < new Date(weekStart.getTime() + weekMs);
        }).length;
        
        weeks.unshift({
          w: Math.floor(weekStart.getTime() / 1000),
          a: weekCommits,
          d: 0,
          c: weekCommits,
        });
      }
      
      const contributionData = {
        total: weeks.reduce((sum, week) => sum + week.c, 0),
        weeks,
      };
      
      await CacheService.set(cacheKey, contributionData, 'contributions');
      return contributionDataSchema.parse(contributionData);
    } catch (error) {
      // Fallback data if API fails
      const fallbackData = {
        total: 0,
        weeks: Array.from({ length: 52 }, (_, i) => ({
          w: Math.floor((Date.now() - (i * 7 * 24 * 60 * 60 * 1000)) / 1000),
          a: 0,
          d: 0,
          c: 0,
        })),
      };
      return contributionDataSchema.parse(fallbackData);
    }
  }

  static async getProfileSummary(username: string): Promise<ProfileSummary> {
    const user = await this.getUser(username);
    const repos = await this.getUserRepos(username, 1, 100);
    
    // Calculate total stars and forks
    const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
    const totalForks = repos.reduce((sum, repo) => sum + repo.forks, 0);
    
    // Get language data for all repos
    const languagePromises = repos
      .filter(repo => repo.language && !repo.fork)
      .slice(0, 20) // Limit to prevent rate limiting
      .map(repo => this.getRepoLanguages(username, repo.name));
    
    const languageResults = await Promise.allSettled(languagePromises);
    const languageData: Record<string, number> = {};
    
    languageResults.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        const repoLanguages = result.value;
        Object.entries(repoLanguages).forEach(([lang, bytes]) => {
          languageData[lang] = (languageData[lang] || 0) + bytes;
        });
      }
    });
    
    const totalBytes = Object.values(languageData).reduce((sum, bytes) => sum + bytes, 0);
    const topLanguages = Object.entries(languageData)
      .map(([name, bytes]) => ({
        name,
        bytes,
        percentage: totalBytes > 0 ? (bytes / totalBytes) * 100 : 0,
      }))
      .sort((a, b) => b.bytes - a.bytes)
      .slice(0, 5);
    
    return {
      user,
      totalStars,
      totalForks,
      topLanguages,
    };
  }
}
