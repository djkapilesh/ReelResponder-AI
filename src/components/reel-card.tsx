'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, MessageCircle, ExternalLink, Send } from 'lucide-react';
import type { Reel, AutomationRule } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Badge } from './ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';

interface ReelCardProps {
  reel: Reel;
  userId?: string;
  onManageClick: () => void;
}

export default function ReelCard({ reel, userId, onManageClick }: ReelCardProps) {
  const [testComment, setTestComment] = useState('');
  const { toast } = useToast();
  const firestore = useFirestore();

  const rulesQuery = useMemoFirebase(() => {
    if (!userId) return null;
    return query(collection(firestore, `users/${userId}/reels/${reel.id}/automationRules`));
  }, [firestore, userId, reel.id]);

  const { data: rules, isLoading: areRulesLoading } = useCollection<AutomationRule>(rulesQuery);
  const activeRules = rules || [];

  const handleTestAutomation = () => {
    if (!testComment.trim()) return;

    const lowercasedComment = testComment.toLowerCase();
    const matchingRule = activeRules.find(rule =>
      lowercasedComment.includes(rule.keyword.toLowerCase())
    );

    if (matchingRule) {
      toast({
        title: '✅ DM Sent (Simulated)',
        description: (
          <div>
            <p className="font-semibold">Keyword: "{matchingRule.keyword}"</p>
            <p>Response: {matchingRule.dmResponse}</p>
          </div>
        ),
      });
    } else {
      toast({
        variant: 'destructive',
        title: '❌ No Match Found',
        description: 'No automation rule was triggered for this comment.',
      });
    }
    setTestComment('');
  };

  const imageUrl = reel.thumbnail_url || reel.media_url;

  return (
    <Card className="flex flex-col overflow-hidden shadow-lg hover:shadow-primary/20 transition-shadow duration-300">
      <CardHeader className="p-4">
        <div className="relative aspect-[9/16] w-full rounded-md overflow-hidden">
          <Image
            src={imageUrl}
            alt={reel.caption || 'Instagram Reel'}
            fill
            className="object-cover"
            data-ai-hint="social media post"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        </div>
      </CardHeader>
      <CardContent className="p-4 flex-1">
        <p className="text-sm text-muted-foreground line-clamp-3">{reel.caption}</p>
        <div className="flex items-center gap-4 mt-4 text-sm">
          <div className="flex items-center gap-1">
            <Heart className="h-4 w-4 text-red-500" />
            <span>{reel.like_count.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1">
            <MessageCircle className="h-4 w-4 text-blue-500" />
            <span>{reel.comments_count.toLocaleString()}</span>
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={reel.permalink} target="_blank" className="text-muted-foreground hover:text-primary">
                  <ExternalLink className="h-4 w-4" />
                </Link>
              </TooltipTrigger>
              <TooltipContent>
                <p>View on Instagram</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        {!areRulesLoading && activeRules.length > 0 && (
          <div className="mt-2">
            <Badge variant="secondary">{activeRules.length} Rule(s) Active</Badge>
          </div>
        )}
      </CardContent>
      <CardFooter className="p-4 flex-col items-stretch gap-2 bg-muted/50">
        <Button onClick={onManageClick}>Manage Automations</Button>
        <div className="flex gap-2">
          <Input
            placeholder="Simulate a comment..."
            value={testComment}
            onChange={e => setTestComment(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleTestAutomation()}
            className="bg-background"
          />
          <Button variant="ghost" size="icon" onClick={handleTestAutomation}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}

    