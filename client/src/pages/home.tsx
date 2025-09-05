import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Github, BarChart3, Download, Zap } from "lucide-react";
import SearchForm from "@/components/search-form";

export default function Home() {
  return (
    <div className="min-h-screen bg-background" data-testid="page-home">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Github className="text-primary-foreground text-sm" />
              </div>
              <h1 className="text-xl font-bold">DevSync</h1>
            </div>
            <nav className="hidden md:flex items-center space-x-6">
              <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">
                Features
              </a>
              <a href="#about" className="text-muted-foreground hover:text-foreground transition-colors">
                About
              </a>
              <Button variant="outline" data-testid="button-github-signin">
                Sign in with GitHub
              </Button>
            </nav>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <SearchForm />

        {/* Features Section */}
        <section id="features" className="mt-16">
          <h3 className="text-2xl font-bold text-center mb-8">Key Features</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="pt-6 text-center">
                <BarChart3 className="w-12 h-12 text-primary mx-auto mb-4" />
                <h4 className="font-semibold mb-2">Interactive Visualizations</h4>
                <p className="text-sm text-muted-foreground">
                  Beautiful charts showing language breakdown, contribution heatmaps, and commit velocity.
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6 text-center">
                <Github className="w-12 h-12 text-primary mx-auto mb-4" />
                <h4 className="font-semibold mb-2">GitHub Integration</h4>
                <p className="text-sm text-muted-foreground">
                  Seamlessly pulls data from GitHub API with intelligent caching and rate limiting.
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6 text-center">
                <Download className="w-12 h-12 text-primary mx-auto mb-4" />
                <h4 className="font-semibold mb-2">PDF Export</h4>
                <p className="text-sm text-muted-foreground">
                  Generate professional portfolio reports that you can share with potential employers.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Demo Section */}
        <section className="mt-16 text-center">
          <h3 className="text-2xl font-bold mb-4">Try it with popular developers</h3>
          <div className="flex flex-wrap justify-center gap-4">
            {['torvalds', 'gaearon', 'sindresorhus', 'addyosmani'].map(username => (
              <Link key={username} to={`/profile/${username}`}>
                <Button variant="outline" data-testid={`link-demo-${username}`}>
                  @{username}
                </Button>
              </Link>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 mt-16" id="about">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center space-x-3 mb-4 md:mb-0">
              <div className="w-6 h-6 bg-primary rounded flex items-center justify-center">
                <Github className="text-primary-foreground text-xs" />
              </div>
              <span className="font-medium">DevSync</span>
            </div>
            <div className="text-sm text-muted-foreground">
              Built with ❤️ for developers. Powered by GitHub API.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
