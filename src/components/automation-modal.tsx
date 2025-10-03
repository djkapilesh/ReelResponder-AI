'use client';

import { useState, useEffect, useTransition } from 'react';
import type { Reel, AutomationRule } from '@/lib/types';
import { getAiSuggestions, saveRules } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Wand2, Plus, Trash2, Pencil, Loader2, Bot, CircleAlert } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import { Skeleton } from './ui/skeleton';

interface AutomationModalProps {
  reel: Reel;
  userId: string;
  isOpen: boolean;
  onClose: () => void;
  onSave: (reelId: string, rules: AutomationRule[]) => void;
}

export default function AutomationModal({ reel, userId, isOpen, onClose, onSave }: AutomationModalProps) {
  const [rules, setRules] = useState<AutomationRule[]>([]);
  const [keyword, setKeyword] = useState('');
  const [dmResponse, setDmResponse] = useState('');
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  
  const [isAiLoading, startAiTransition] = useTransition();
  const [isSaving, startSavingTransition] = useTransition();

  const [aiSuggestions, setAiSuggestions] = useState<{ keyword: string; dmResponse: string }[]>([]);
  const [aiError, setAiError] = useState<string | null>(null);
  
  const { toast } = useToast();
  const firestore = useFirestore();

  const rulesQuery = useMemoFirebase(() => {
    if (!userId || !reel.id) return null;
    return query(collection(firestore, `users/${userId}/reels/${reel.id}/automationRules`));
  }, [firestore, userId, reel.id]);

  const { data: initialRules, isLoading: areRulesLoading } = useCollection<AutomationRule>(rulesQuery);
  
  useEffect(() => {
    if (initialRules) {
      setRules(initialRules);
    }
  }, [initialRules]);
  
  useEffect(() => {
    // Reset state when modal is reopened for a new reel
    if (isOpen) {
        setRules(initialRules || []);
        setAiSuggestions([]);
        setAiError(null);
        setKeyword('');
        setDmResponse('');
        setEditingRuleId(null);
    }
  }, [isOpen, initialRules]);

  const handleAddOrUpdateRule = () => {
    if (!keyword.trim() || !dmResponse.trim()) {
      toast({ variant: 'destructive', title: 'Error', description: 'Keyword and response cannot be empty.' });
      return;
    }

    if (editingRuleId) {
      setRules(rules.map(r => r.id === editingRuleId ? { ...r, keyword, dmResponse } : r));
      setEditingRuleId(null);
    } else {
      // Create a temporary ID for the new rule
      const tempId = `temp-${Date.now()}`;
      setRules([...rules, { id: tempId, reelId: reel.id, keyword, dmResponse }]);
    }
    setKeyword('');
    setDmResponse('');
  };

  const handleEditRule = (rule: AutomationRule) => {
    setEditingRuleId(rule.id);
    setKeyword(rule.keyword);
    setDmResponse(rule.dmResponse);
  };

  const handleDeleteRule = (id: string) => {
    setRules(rules.filter(r => r.id !== id));
  };
  
  const handleGetAiSuggestions = () => {
    startAiTransition(async () => {
      setAiError(null);
      const result = await getAiSuggestions({ reelCaption: reel.caption, reelPermalink: reel.permalink });
      if (result.success && result.suggestions) {
        setAiSuggestions(result.suggestions);
      } else {
        setAiError(result.error || 'An unknown error occurred.');
      }
    });
  };

  const handleAddSuggestion = (suggestion: { keyword: string; dmResponse: string }) => {
    const tempId = `temp-${Date.now()}`;
    setRules(prev => [...prev, { id: tempId, reelId: reel.id, ...suggestion }]);
    setAiSuggestions(prev => prev.filter(s => s.keyword !== suggestion.keyword));
  };

  const handleSave = () => {
    startSavingTransition(async () => {
      const result = await saveRules(userId, reel.id, rules);
      if (result.success) {
        // We don't call onSave here anymore, because the useCollection hook will update the UI
        toast({ title: 'Success', description: 'Automation rules saved.' });
        onClose();
      } else {
        toast({ variant: 'destructive', title: 'Error saving rules', description: result.error });
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="font-headline">Automations for Reel</DialogTitle>
          <DialogDescription className="line-clamp-2">{reel.caption || 'No caption'}</DialogDescription>
        </DialogHeader>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 min-h-0">
          <Card className="flex flex-col">
            <CardHeader>
              <CardTitle className="text-lg font-headline">Your Rules ({rules.length})</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col gap-4">
              <ScrollArea className="flex-1 pr-4 -mr-4">
                {areRulesLoading ? (
                    <div className="space-y-3">
                        <Skeleton className="h-24 w-full" />
                        <Skeleton className="h-24 w-full" />
                    </div>
                ) : rules.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">No rules defined yet.</p>
                ) : (
                  <div className="space-y-3">
                    {rules.map(rule => (
                      <div key={rule.id} className="p-3 border rounded-lg bg-card-foreground/5">
                        <p className="font-semibold text-sm">Keyword: <span className="font-normal bg-muted px-2 py-1 rounded-md">{rule.keyword}</span></p>
                        <p className="mt-2 text-sm text-muted-foreground line-clamp-2">Response: {rule.dmResponse}</p>
                        <div className="flex gap-2 mt-2">
                           <Button variant="ghost" size="sm" onClick={() => handleEditRule(rule)}><Pencil className="h-3 w-3 mr-1" /> Edit</Button>
                           <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => handleDeleteRule(rule.id)}><Trash2 className="h-3 w-3 mr-1" /> Delete</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
              <Separator />
               <div>
                  <h3 className="text-md font-semibold mb-2">{editingRuleId ? 'Edit Rule' : 'Add New Rule'}</h3>
                   <div className="space-y-2">
                      <Input placeholder="Keyword" value={keyword} onChange={e => setKeyword(e.target.value)} />
                      <Textarea placeholder="DM Response Message" value={dmResponse} onChange={e => setDmResponse(e.target.value)} />
                      <Button onClick={handleAddOrUpdateRule} className="w-full">
                        <Plus className="h-4 w-4 mr-2"/>
                        {editingRuleId ? 'Update Rule' : 'Add Rule'}
                      </Button>
                   </div>
               </div>
            </CardContent>
          </Card>
          
          <Card className="flex flex-col bg-accent/10">
            <CardHeader>
              <CardTitle className="text-lg font-headline flex items-center gap-2"><Bot className="text-accent"/> AI Suggestions</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col gap-4">
               <Button onClick={handleGetAiSuggestions} disabled={isAiLoading} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                  {isAiLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2"/> : <Wand2 className="h-4 w-4 mr-2" />}
                  Generate Suggestions
               </Button>
               <ScrollArea className="flex-1 pr-4 -mr-4">
                {isAiLoading && aiSuggestions.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                    <p>Thinking...</p>
                  </div>
                )}
                {aiError && (
                  <div className="text-center py-8 text-destructive">
                    <CircleAlert className="h-8 w-8 mx-auto mb-2" />
                    <p>{aiError}</p>
                  </div>
                )}
                {!isAiLoading && !aiError && aiSuggestions.length === 0 && (
                   <p className="text-sm text-muted-foreground text-center py-8">Click "Generate Suggestions" to get started.</p>
                )}
                <div className="space-y-3">
                  {aiSuggestions.map(s => (
                    <div key={s.keyword} className="p-3 border border-accent/50 rounded-lg bg-card transition-all hover:border-accent">
                        <p className="font-semibold text-sm">Keyword: <span className="font-normal bg-muted px-2 py-1 rounded-md">{s.keyword}</span></p>
                        <p className="mt-2 text-sm text-muted-foreground line-clamp-2">Response: {s.dmResponse}</p>
                        <Button variant="outline" size="sm" className="mt-2" onClick={() => handleAddSuggestion(s)}>
                          <Plus className="h-3 w-3 mr-1" /> Add to my rules
                        </Button>
                    </div>
                  ))}
                </div>
               </ScrollArea>
            </CardContent>
          </Card>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave} disabled={isSaving || areRulesLoading}>
            {(isSaving || areRulesLoading) && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
