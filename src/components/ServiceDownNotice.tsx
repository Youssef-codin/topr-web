import { ExternalLinkIcon } from 'lucide-react';
import { NoticeScreen } from '#/components/NoticeScreen';
import { Button } from '#/components/ui/button';
import '../styles.css';

export const GITHUB_URL = 'https://github.com/Youssef-codin/NexusPayApp';

export function ServiceDownNotice() {
  return (
    <NoticeScreen
      eyebrow="503 · Funds not found"
      title="AWS pulled the plug"
      description="The free tier ran dry and Jeff wants his money. Ironic for a payments app, I know. The code's still up for grabs though."
    >
      <Button asChild size="lg">
        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
          Take me to GitHub
          <ExternalLinkIcon />
        </a>
      </Button>
    </NoticeScreen>
  );
}
