import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { GitHubService } from "./services/github";
import { PDFService } from "./services/pdf";
import { z } from "zod";

const usernameSchema = z.string().regex(/^[A-Za-z0-9-]{1,39}$/, "Invalid GitHub username format");

export async function registerRoutes(app: Express): Promise<Server> {
  // CORS for development
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
      res.sendStatus(200);
      return;
    }
    next();
  });

  // Get user profile summary
  app.get("/api/users/:username/summary", async (req, res) => {
    try {
      const username = usernameSchema.parse(req.params.username);
      const summary = await GitHubService.getProfileSummary(username);
      res.json(summary);
    } catch (error) {
      console.error('Summary endpoint error:', error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid username format" });
        return;
      }
      const message = error instanceof Error ? error.message : "Failed to fetch user summary";
      res.status(500).json({ message });
    }
  });

  // Get user repositories
  app.get("/api/users/:username/repos", async (req, res) => {
    try {
      const username = usernameSchema.parse(req.params.username);
      const page = parseInt(req.query.page as string) || 1;
      const perPage = Math.min(parseInt(req.query.per_page as string) || 30, 100);
      const repos = await GitHubService.getUserRepos(username, page, perPage);
      res.json(repos);
    } catch (error) {
      console.error('Repos endpoint error:', error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid username format" });
        return;
      }
      const message = error instanceof Error ? error.message : "Failed to fetch repositories";
      res.status(500).json({ message });
    }
  });

  // Get user languages
  app.get("/api/users/:username/languages", async (req, res) => {
    try {
      const username = usernameSchema.parse(req.params.username);
      const repos = await GitHubService.getUserRepos(username, 1, 100);
      
      const languageData: Record<string, number> = {};
      
      // Get languages for top repos (limit to prevent rate limiting)
      const topRepos = repos
        .filter(repo => repo.language && !repo.fork)
        .slice(0, 20);
      
      const languagePromises = topRepos.map(async (repo) => {
        try {
          return await GitHubService.getRepoLanguages(username, repo.name);
        } catch (error) {
          console.warn(`Failed to get languages for ${repo.name}:`, error);
          return {};
        }
      });
      
      const languageResults = await Promise.all(languagePromises);
      
      languageResults.forEach(repoLanguages => {
        Object.entries(repoLanguages).forEach(([lang, bytes]) => {
          languageData[lang] = (languageData[lang] || 0) + bytes;
        });
      });
      
      const totalBytes = Object.values(languageData).reduce((sum, bytes) => sum + bytes, 0);
      const languagesWithPercentage = Object.entries(languageData)
        .map(([name, bytes]) => ({
          name,
          bytes,
          percentage: totalBytes > 0 ? (bytes / totalBytes) * 100 : 0,
        }))
        .sort((a, b) => b.bytes - a.bytes);
      
      res.json(languagesWithPercentage);
    } catch (error) {
      console.error('Languages endpoint error:', error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid username format" });
        return;
      }
      const message = error instanceof Error ? error.message : "Failed to fetch languages";
      res.status(500).json({ message });
    }
  });

  // Get user contribution data
  app.get("/api/users/:username/contributions", async (req, res) => {
    try {
      const username = usernameSchema.parse(req.params.username);
      const contributions = await GitHubService.getUserContributions(username);
      res.json(contributions);
    } catch (error) {
      console.error('Contributions endpoint error:', error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid username format" });
        return;
      }
      const message = error instanceof Error ? error.message : "Failed to fetch contributions";
      res.status(500).json({ message });
    }
  });

  // Generate PDF report
  app.get("/api/users/:username/report.pdf", async (req, res) => {
    try {
      const username = usernameSchema.parse(req.params.username);
      const summary = await GitHubService.getProfileSummary(username);
      const repos = await GitHubService.getUserRepos(username, 1, 30);
      
      const pdfBuffer = await PDFService.generateProfilePDF(username, summary, repos);
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${username}-portfolio.pdf"`);
      res.send(pdfBuffer);
    } catch (error) {
      console.error('PDF endpoint error:', error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid username format" });
        return;
      }
      const message = error instanceof Error ? error.message : "Failed to generate PDF";
      res.status(500).json({ message });
    }
  });

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  const httpServer = createServer(app);
  return httpServer;
}
