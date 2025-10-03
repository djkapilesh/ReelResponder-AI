
import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { firebaseConfig } from '@/firebase/config';
import type { AutomationRule } from '@/lib/types';
import { credential } from 'firebase-admin';

// Initialize Firebase Admin SDK
// This allows us to access Firestore from the server-side route handler.
if (!getApps().length) {
  initializeApp({
    credential: credential.applicationDefault(),
    databaseURL: `https://${firebaseConfig.projectId}.firebaseio.com`
  });
}
const db = getFirestore();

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
  console.log('--- RECEIVED A POST REQUEST ON /api/webhook ---');
  
  const signature = req.headers.get('x-hub-signature-256');
  const bodyText = await req.text();

  if (!process.env.INSTAGRAM_APP_SECRET) {
      console.error('CRITICAL: INSTAGRAM_APP_SECRET is not set in environment variables.');
      return new NextResponse('Internal Server Error: App Secret not configured', { status: 500 });
  }

  if (!signature) {
    console.error('Webhook signature verification failed: Missing x-hub-signature-256 header.');
    return new NextResponse('Forbidden', { status: 403 });
  }
  
  if (!verifyRequestSignature(bodyText, signature, process.env.INSTAGRAM_APP_SECRET)) {
    console.error('Webhook signature verification failed: Signature mismatch or error in verification.');
    return new NextResponse('Forbidden', { status: 403 });
  }
  
  console.log('Webhook signature VERIFIED.');
  const body = JSON.parse(bodyText);
  console.log('Received and verified webhook event:', JSON.stringify(body, null, 2));

  // Process each entry and change
  // We use Promise.all to handle all changes concurrently.
  await Promise.all(body.entry.map(async (entry: any) => {
    await Promise.all(entry.changes.map(async (change: any) => {
      // We only care about new comments on media.
      if (change.field === 'comments' && change.value) {
        const comment = change.value;
        console.log(`Processing comment: "${comment.text}" on media ${comment.media.id}`);
        await processComment(comment);
      }
    }));
  }));

  return new NextResponse('Event received and processed.', { status: 200 });
}

/**
 * Main logic to process a new comment.
 * Finds the relevant automation rule and triggers a DM.
 * @param comment The comment object from the webhook payload.
 */
async function processComment(comment: any) {
  const reelId = comment.media.id;
  const commentText = comment.text.toLowerCase();
  const commenterIgId = comment.from.id;
  const commentId = comment.id;

  try {
    // 1. Find all automation rules across all users.
    const rulesSnapshot = await db.collectionGroup('automationRules').get();
    if (rulesSnapshot.empty) {
      console.log('No automation rules found in the database.');
      return;
    }

    // 2. Find the rule that matches the reel ID and comment keyword.
    let matchingRule: (AutomationRule & { ownerId: string }) | null = null;
    for (const doc of rulesSnapshot.docs) {
      const rule = doc.data() as AutomationRule;
      // The parent of an automationRule is the reel, and the parent of the reel is the user.
      const ownerId = doc.ref.parent.parent?.parent?.id;

      if (rule.reelId === reelId && commentText.includes(rule.keyword.toLowerCase()) && ownerId) {
        matchingRule = { ...rule, id: doc.id, ownerId };
        break; // Found the first matching rule, stop searching.
      }
    }

    if (!matchingRule) {
      console.log(`No matching rule found for comment on reel ${reelId} with text "${comment.text}"`);
      return;
    }
    
    console.log(`Found matching rule: "${matchingRule.keyword}". Preparing to send DM.`);

    // 3. Send the Direct Message.
    await sendDirectMessage(commenterIgId, matchingRule.dmResponse);
    console.log(`Successfully sent DM to user ${commenterIgId} in response to comment ${commentId}.`);

  } catch (error) {
    console.error('Error processing comment:', error);
  }
}

/**
 * Sends a Direct Message using the Instagram Graph API.
 * @param recipientId The Instagram Scoped User ID of the recipient.
 * @param message The text message to send.
 */
async function sendDirectMessage(recipientId: string, message: string) {
    const pageId = process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID;
    const pageAccessToken = process.env.INSTAGRAM_PAGE_ACCESS_TOKEN;

    if (!pageId || !pageAccessToken) {
        console.error('Cannot send DM: Instagram page credentials are not configured.');
        throw new Error('Server is not configured to send DMs.');
    }

    const url = `https://graph.facebook.com/v20.0/${pageId}/messages`;

    const requestBody = {
        recipient: { id: recipientId },
        message: { text: message },
        messaging_type: 'RESPONSE',
        access_token: pageAccessToken
    };

    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
    });

    const responseData = await response.json();

    if (!response.ok) {
        console.error('Failed to send DM:', responseData);
        throw new Error(responseData.error?.message || 'Unknown error sending DM.');
    }

    console.log('DM send API call successful:', responseData);
}

/**
 * Verifies the integrity and origin of the webhook request.
 * @param body The raw text body of the request.
 * @param signature The full value of the 'x-hub-signature-256' header.
 * @param appSecret The Instagram App Secret from environment variables.
 * @returns {boolean} True if the signature is valid, false otherwise.
 */
function verifyRequestSignature(body: string, signature: string, appSecret: string): boolean {
  try {
    const signatureParts = signature.split('=');
    if (signatureParts.length !== 2 || signatureParts[0] !== 'sha256') {
      console.error('Invalid signature format. Expected "sha256=...". Received:', signature);
      return false;
    }
    const receivedHash = signatureParts[1];

    const expectedHash = crypto
      .createHmac('sha256', appSecret)
      .update(body)
      .digest('hex');

    console.log('Received Hash:', receivedHash);
    console.log('Expected Hash:', expectedHash);
    
    // Use timingSafeEqual to prevent timing attacks
    return crypto.timingSafeEqual(Buffer.from(receivedHash, 'hex'), Buffer.from(expectedHash, 'hex'));
  } catch (e) {
    const error = e as Error;
    console.error('Error during signature comparison:', error.message);
    return false;
  }
}
