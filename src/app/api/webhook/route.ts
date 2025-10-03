import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { initializeFirebase } from '@/firebase/server';
import { collection, query, where, getDocs } from 'firebase/firestore';

// Initialize Firebase Admin SDK
const { firestore } = initializeFirebase();

/**
 * Handles GET request for webhook verification.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  const VERIFY_TOKEN = process.env.INSTAGRAM_VERIFY_TOKEN;

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('Webhook verified successfully!');
    return new NextResponse(challenge, { status: 200 });
  } else {
    console.error('Webhook verification failed.');
    return new NextResponse('Forbidden', { status: 403 });
  }
}

/**
 * Handles POST request with webhook events (e.g., new comments).
 */
export async function POST(req: NextRequest) {
  const signature = req.headers.get('x-hub-signature-256');
  const bodyText = await req.text();
  
  if (!process.env.INSTAGRAM_APP_SECRET) {
      console.error('INSTAGRAM_APP_SECRET is not set.');
      return new NextResponse('Internal Server Error', { status: 500 });
  }

  if (!signature || !verifyRequestSignature(bodyText, signature)) {
    console.error('Webhook signature verification failed.');
    return new NextResponse('Forbidden', { status: 403 });
  }

  const body = JSON.parse(bodyText);
  console.log('Received and verified webhook event:', JSON.stringify(body, null, 2));

  // Process comments
  for (const entry of body.entry) {
    for (const change of entry.changes) {
      if (change.field === 'comments') {
        const comment = change.value;
        const pageId = entry.id; // This is the page ID

        // Ignore comments made by the page owner
        if (comment.from.id === pageId) {
          console.log('Ignoring comment from page owner.');
          continue;
        }
        await processComment(comment);
      }
    }
  }

  return new NextResponse('Event received', { status: 200 });
}

function verifyRequestSignature(body: string, signature: string) {
  const hash = crypto
    .createHmac('sha256', process.env.INSTAGRAM_APP_SECRET!)
    .update(body)
    .digest('hex');
  const expectedSignature = `sha256=${hash}`;
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature));
}

async function processComment(comment: any) {
  const { text, media, from, id: commentId } = comment;
  const reelId = media.id;
  const commenterId = from.id; // This is the PSID (Page-Scoped ID)

  console.log(`Processing comment "${text}" on reel ${reelId} from user ${commenterId}`);
  
  try {
    // Since rules are stored under a user, we need to find which user owns this reel.
    // This assumes reel IDs are unique across all users of your app. A more robust system
    // might involve having the webhook know which user to check, perhaps via a parameter in the webhook URL.
    const usersCollection = collection(firestore, 'users');
    const usersSnapshot = await getDocs(usersCollection);

    let ruleTriggered = false;

    for (const userDoc of usersSnapshot.docs) {
        const userId = userDoc.id;
        const rulesCollectionRef = collection(firestore, `users/${userId}/reels/${reelId}/automationRules`);
        const rulesSnapshot = await getDocs(rulesCollectionRef);

        if (rulesSnapshot.empty) {
            continue; // No rules for this user/reel combo
        }

        const lowercasedComment = text.toLowerCase();
        
        for (const ruleDoc of rulesSnapshot.docs) {
            const rule = ruleDoc.data();
            if (lowercasedComment.includes(rule.keyword.toLowerCase())) {
                console.log(`Keyword "${rule.keyword}" matched for user ${userId}! Triggering DM.`);
                
                await sendDm(commenterId, rule.dmResponse);
                
                ruleTriggered = true;
                break; // Stop checking rules for this user
            }
        }
        if (ruleTriggered) break; // Stop checking other users
    }

    if (!ruleTriggered) {
        console.log(`No keyword match found for comment "${text}"`);
    }

  } catch (error) {
    console.error(`Error processing comment for reel ${reelId}:`, error);
  }
}

async function sendDm(recipientId: string, message: string) {
  const pageAccessToken = process.env.INSTAGRAM_PAGE_ACCESS_TOKEN;
  const url = `https://graph.facebook.com/v20.0/me/messages`;

  const body = {
    recipient: { id: recipientId },
    message: { text: message },
    messaging_type: 'RESPONSE',
    access_token: pageAccessToken,
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Failed to send DM:', errorData);
      throw new Error(`Instagram API error sending DM: ${errorData.error.message}`);
    }

    console.log(`Successfully sent DM to user ${recipientId}.`);
    
  } catch (error) {
    console.error('Error in sendDm function:', error);
  }
}
