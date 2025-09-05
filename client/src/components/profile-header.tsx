import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MapPin, Building2, Link, Download } from "lucide-react";
import type { ProfileSummary } from "@/lib/types";
import { GitHubAPI } from "@/lib/github-api";
import { useToast } from "@/hooks/use-toast";

interface ProfileHeaderProps {
  summary: ProfileSummary;
}

export default function ProfileHeader({ summary }: ProfileHeaderProps) {
  const { user } = summary;
  const { toast } = useToast();

  const handleDownloadPDF = async () => {
    try {
      const blob = await GitHubAPI.downloadPDF(user.login);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `${user.login}-portfolio.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "PDF Generated",
        description: "Your portfolio PDF has been downloaded successfully.",
      });
    } catch (error) {
      console.error('PDF download error:', error);
      toast({
        title: "Download Failed",
        description: "Failed to generate PDF. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Card data-testid="profile-header">
      <CardContent className="pt-6">
        <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6">
          <Avatar className="w-24 h-24">
            <AvatarImage src={user.avatar_url} alt={user.name || user.login} />
            <AvatarFallback>{(user.name || user.login).charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          
          <div className="flex-1">
            <h1 className="text-2xl font-bold" data-testid="text-name">
              {user.name || user.login}
            </h1>
            <p className="text-primary font-medium" data-testid="text-username">
              @{user.login}
            </p>
            {user.bio && (
              <p className="text-muted-foreground mt-2" data-testid="text-bio">
                {user.bio}
              </p>
            )}
            
            <div className="flex flex-wrap gap-4 mt-4 text-sm text-muted-foreground">
              {user.location && (
                <span className="flex items-center" data-testid="text-location">
                  <MapPin className="w-4 h-4 mr-1" />
                  {user.location}
                </span>
              )}
              {user.company && (
                <span className="flex items-center" data-testid="text-company">
                  <Building2 className="w-4 h-4 mr-1" />
                  {user.company}
                </span>
              )}
              {user.blog && (
                <a 
                  href={user.blog.startsWith('http') ? user.blog : `https://${user.blog}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center text-primary hover:underline"
                  data-testid="link-website"
                >
                  <Link className="w-4 h-4 mr-1" />
                  {user.blog}
                </a>
              )}
            </div>
          </div>
          
          <Button 
            onClick={handleDownloadPDF} 
            className="flex items-center space-x-2"
            data-testid="button-pdf"
          >
            <Download className="w-4 h-4" />
            <span>Export PDF</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
