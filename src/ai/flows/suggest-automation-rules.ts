'use server';

/**
 * @fileOverview A Genkit flow for suggesting automation rules (keywords and DM responses) for Instagram Reels using AI.
 *
 * - suggestAutomationRules - A function that suggests automation rules for a given reel.
 * - SuggestAutomationRulesInput - The input type for the suggestAutomationRules function.
 * - SuggestAutomationRulesOutput - The return type for the suggestAutomationRules function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestAutomationRulesInputSchema = z.object({
  reelCaption: z.string().describe('The caption of the Instagram Reel.'),
  reelPermalink: z.string().describe('The permalink of the Instagram Reel.'),
});
export type SuggestAutomationRulesInput = z.infer<typeof SuggestAutomationRulesInputSchema>;

const SuggestAutomationRulesOutputSchema = z.array(
  z.object({
    keyword: z.string().describe('A keyword to trigger the automation rule.'),
    dmResponse: z.string().describe('The DM response to send when the keyword is matched.'),
  })
).describe('An array of suggested automation rules (keyword and DM response pairs).');
export type SuggestAutomationRulesOutput = z.infer<typeof SuggestAutomationRulesOutputSchema>;

export async function suggestAutomationRules(input: SuggestAutomationRulesInput): Promise<SuggestAutomationRulesOutput> {
  return suggestAutomationRulesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestAutomationRulesPrompt',
  input: {schema: SuggestAutomationRulesInputSchema},
  output: {schema: SuggestAutomationRulesOutputSchema},
  prompt: `You are an AI assistant that suggests automation rules (keywords and DM responses) for Instagram Reels.

  Given the following reel caption and permalink, suggest 3 automation rules that would be effective for engaging with viewers.

  Reel Caption: {{{reelCaption}}}
  Reel Permalink: {{{reelPermalink}}}

  Each automation rule should consist of a keyword and a DM response message. Consider the reel content when generating keyword/response pairs.

  Return the automation rules as a JSON array.
  `,
});

const suggestAutomationRulesFlow = ai.defineFlow(
  {
    name: 'suggestAutomationRulesFlow',
    inputSchema: SuggestAutomationRulesInputSchema,
    outputSchema: SuggestAutomationRulesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
