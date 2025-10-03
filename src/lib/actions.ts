'use server';

import type { AutomationRule } from './types';
import { getFirebaseAdmin } from '@/firebase/server';
import { collection, getDocs, writeBatch, doc } from 'firebase/firestore';

export async function saveRules(userId: string, reelId: string, rules: AutomationRule[]): Promise<{ success: boolean, error?: string }> {
  if (!userId) {
    return { success: false, error: 'User not authenticated.' };
  }
  
  try {
    const { firestore } = await getFirebaseAdmin();
    console.log(`Saving ${rules.length} rules for reel ${reelId} for user ${userId}:`);
    
    const rulesCollectionRef = collection(firestore, `users/${userId}/reels/${reelId}/automationRules`);
    
    // Get existing rules to delete them
    const existingRulesSnapshot = await getDocs(rulesCollectionRef);
    
    const batch = writeBatch(firestore);

    // Delete all old rules
    existingRulesSnapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });

    // Add all new rules
    rules.forEach(rule => {
      // Use the client-side generated ID if available, otherwise let Firestore generate one
      const ruleRef = rule.id.startsWith('temp-') ? doc(rulesCollectionRef) : doc(rulesCollectionRef, rule.id);
      batch.set(ruleRef, { 
        reelId: reelId,
        keyword: rule.keyword, 
        dmResponse: rule.dmResponse,
      });
    });
    
    await batch.commit();

    console.log(`Successfully saved rules for reel ${reelId}`);

    return { success: true };
  } catch (error) {
    console.error(`Error saving rules for reel ${reelId}:`, error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return { success: false, error: `Failed to save rules. Please try again. ${errorMessage}` };
  }
}
