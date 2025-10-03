import { NextRequest, NextResponse } from 'next/server';

/**
 * Handles GET request for webhook verification.
 * This is a one-time setup step with Meta.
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
  const body = await req.json();

  console.log('Received webhook event:', JSON.stringify(body, null, 2));

  // In a real application, you would:
  // 1. Verify the request signature to ensure it's from Instagram.
  // 2. Process the comment data from the `body`.
  // 3. Ignore comments from your own account.
  // 4. Look up automation rules in Firestore for the commented reel.
  // 5. If a keyword matches, send a DM using the Instagram Graph API.

  // For now, we'll just log the event and return a success response.
  
  return new NextResponse('Event received', { status: 200 });
}
