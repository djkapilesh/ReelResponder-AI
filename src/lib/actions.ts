'use server';

import { suggestAutomationRules } from '@/ai/flows/suggest-automation-rules';
import type { SuggestAutomationRulesInput, SuggestAutomationRulesOutput } from '@/ai/flows/suggest-automation-rules';
import type { AutomationRule } from './types';

export async function getAiSuggestions(
  input: SuggestAutomationRulesInput
): Promise<{ success: boolean; suggestions?: SuggestAutomationRulesOutput; error?: string }> {
  try {
    console.log('Fetching AI suggestions for:', input.reelCaption);
    const suggestions = await suggestAutomationRules(input);
    return { success: true, suggestions };
  } catch (error) {
    console.error('Error fetching AI suggestions:', error);
    return { success: false, error: 'Failed to fetch AI suggestions. Please try again.' };
  }
}

export async function saveRules(reelId: string, rules: AutomationRule[]): Promise<{ success: boolean, error?: string }> {
  try {
    console.log(`Saving ${rules.length} rules for reel ${reelId}:`);
    console.log(JSON.stringify(rules, null, 2));
    // In a real application, you would replace this with a database call, e.g.:
    // await firestore.collection('reels').doc(reelId).set({ rules }, { merge: true });
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    return { success: true };
  } catch (error) {
    console.error(`Error saving rules for reel ${reelId}:`, error);
    return { success: false, error: 'Failed to save rules. Please try again.' };
  }
}
