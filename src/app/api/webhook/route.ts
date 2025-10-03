import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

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
      console.error('CRITICAL: INSTAGRAM_APP_SECRET is not set in environment variables.');
      return new NextResponse('Internal Server Error: App Secret not configured', { status: 500 });
  }

  if (!signature) {
    console.error('Webhook signature verification failed: Missing x-hub-signature-256 header.');
    return new NextResponse('Forbidden', { status: 403 });
  }

  if (!verifyRequestSignature(bodyText, signature)) {
    console.error('Webhook signature verification failed: Signature mismatch or error in verification.');
    return new NextResponse('Forbidden', { status: 403 });
  }

  const body = JSON.parse(bodyText);
  console.log('Received and verified webhook event:', JSON.stringify(body, null, 2));

  // The logic to process comments and send DMs requires a robust system
  // to associate an Instagram reel with a user in your database and their rules.
  // The current implementation is a placeholder and would need to be built out.
  // For now, we will just log the received comments.
  for (const entry of body.entry) {
    for (const change of entry.changes) {
      if (change.field === 'comments') {
        const comment = change.value;
        console.log(`Processing comment: "${comment.text}" on media ${comment.media.id} from user ${comment.from.id}`);
        // await processComment(comment); // This function would need to be implemented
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
  
  console.log('Received Signature:', signature);
  console.log('Expected Signature:', expectedSignature);

  // Use timingSafeEqual for security
  try {
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature));
  } catch (e) {
    // Catches errors if buffer lengths are different
    console.error('Error during signature comparison (likely buffer length mismatch):', e);
    return false;
  }
}

// The following functions would need a complete implementation that connects
// to your database correctly from the server, which is beyond the current scope.
// The logic is commented out to prevent runtime errors.

// async function processComment(comment: any) {
//   // 1. Find the user associated with the reel (media.id)
//   // 2. Fetch automation rules for that user and reel
//   // 3. Check if comment text matches a keyword
//   // 4. If match, call sendDm()
// }

// async function sendDm(recipientId: string, message: string) {
//   // ... implementation to send a DM via Instagram Graph API
// }
