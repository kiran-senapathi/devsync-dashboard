import { ProfileSummary, GitHubRepo } from "@shared/schema";

export class PDFService {
  static async generateProfilePDF(
    username: string,
    summary: ProfileSummary,
    repos: GitHubRepo[]
  ): Promise<Buffer> {
    // For now, we'll generate a simple HTML-based PDF
    // In a real implementation, you might use puppeteer, playwright, or a PDF library
    
    const html = this.generateHTMLReport(summary, repos);
    
    // Since we don't have puppeteer installed, we'll return a placeholder
    // In production, you would use something like:
    // const browser = await puppeteer.launch();
    // const page = await browser.newPage();
    // await page.setContent(html);
    // const pdf = await page.pdf({ format: 'A4' });
    // await browser.close();
    // return pdf;
    
    // For now, return the HTML as a buffer
    return Buffer.from(html, 'utf-8');
  }

  private static generateHTMLReport(summary: ProfileSummary, repos: GitHubRepo[]): string {
    const { user, totalStars, totalForks, topLanguages } = summary;
    const topRepos = repos
      .sort((a, b) => b.stargazers_count - a.stargazers_count)
      .slice(0, 10);

    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Developer Portfolio - ${user.name || user.login}</title>
    <style>
        body {
            font-family: 'Arial', sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
        }
        .header {
            text-align: center;
            border-bottom: 2px solid #22c55e;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .avatar {
            width: 120px;
            height: 120px;
            border-radius: 50%;
            margin: 0 auto 20px;
            display: block;
        }
        .stats {
            display: flex;
            justify-content: space-around;
            margin: 30px 0;
            text-align: center;
        }
        .stat {
            padding: 15px;
            background: #f8f9fa;
            border-radius: 8px;
            margin: 0 10px;
        }
        .stat-value {
            font-size: 24px;
            font-weight: bold;
            color: #22c55e;
        }
        .section {
            margin: 30px 0;
        }
        .section h2 {
            color: #22c55e;
            border-bottom: 1px solid #e5e7eb;
            padding-bottom: 10px;
        }
        .repo {
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            padding: 15px;
            margin: 10px 0;
        }
        .repo-name {
            font-weight: bold;
            color: #1f2937;
            margin-bottom: 5px;
        }
        .repo-stats {
            font-size: 14px;
            color: #6b7280;
            margin-top: 10px;
        }
        .language {
            display: inline-block;
            background: #22c55e;
            color: white;
            padding: 2px 8px;
            border-radius: 12px;
            font-size: 12px;
            margin-right: 5px;
        }
        .languages-list {
            list-style: none;
            padding: 0;
        }
        .languages-list li {
            padding: 8px 0;
            border-bottom: 1px solid #f3f4f6;
        }
    </style>
</head>
<body>
    <div class="header">
        <img src="${user.avatar_url}" alt="${user.name || user.login}" class="avatar">
        <h1>${user.name || user.login}</h1>
        <p>@${user.login}</p>
        ${user.bio ? `<p><em>${user.bio}</em></p>` : ''}
        <div style="margin-top: 15px;">
            ${user.location ? `📍 ${user.location}` : ''}
            ${user.company ? ` • 🏢 ${user.company}` : ''}
            ${user.blog ? ` • 🌐 ${user.blog}` : ''}
        </div>
    </div>

    <div class="stats">
        <div class="stat">
            <div class="stat-value">${totalStars}</div>
            <div>Total Stars</div>
        </div>
        <div class="stat">
            <div class="stat-value">${user.public_repos}</div>
            <div>Public Repos</div>
        </div>
        <div class="stat">
            <div class="stat-value">${user.followers}</div>
            <div>Followers</div>
        </div>
        <div class="stat">
            <div class="stat-value">${user.following}</div>
            <div>Following</div>
        </div>
    </div>

    <div class="section">
        <h2>Top Languages</h2>
        <ul class="languages-list">
            ${topLanguages.map(lang => `
                <li>
                    <strong>${lang.name}</strong> - ${lang.percentage.toFixed(1)}% 
                    (${(lang.bytes / 1024).toFixed(0)} KB)
                </li>
            `).join('')}
        </ul>
    </div>

    <div class="section">
        <h2>Top Repositories</h2>
        ${topRepos.map(repo => `
            <div class="repo">
                <div class="repo-name">${repo.name}</div>
                ${repo.description ? `<p>${repo.description}</p>` : ''}
                ${repo.language ? `<span class="language">${repo.language}</span>` : ''}
                <div class="repo-stats">
                    ⭐ ${repo.stargazers_count} stars • 
                    🍴 ${repo.forks} forks • 
                    Updated ${new Date(repo.updated_at).toLocaleDateString()}
                </div>
            </div>
        `).join('')}
    </div>

    <div style="text-align: center; margin-top: 50px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #6b7280;">
        <p>Generated by DevSync • ${new Date().toLocaleDateString()}</p>
    </div>
</body>
</html>`;
  }
}
