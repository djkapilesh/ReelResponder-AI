import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

/**
 * Handles GET request for webhook verification.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get('hub.mode');
  const token = search_params.get('hub.verify_token');
  const challenge = search_params.get('hub.challenge');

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
  // UNCONDITIONAL LOG: This will run for ANY POST request received.
  console.log('--- RECEIVED A POST REQUEST ON /api/webhook ---');
  
  const bodyText = await req.text();
  console.log('--- RAW REQUEST BODY ---');
  console.log(bodyText);

  // For now, we are just logging. The original logic is temporarily commented out.
  /*
  const signature = req.headers.get('x-hub-signature-256');
  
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

  for (const entry of body.entry) {
    for (const change of entry.changes) {
      if (change.field === 'comments') {
        const comment = change.value;
        console.log(`Processing comment: "${comment.text}" on media ${comment.media.id} from user ${comment.from.id}`);
        // await processComment(comment);
      }
    }
  }
  */

  return new NextResponse('Event received and logged', { status: 200 });
}

/**
 * Verifies the integrity and origin of the webhook request.
 * @param body The raw text body of the request.
 * @param signature The full value of the 'x-hub-signature-256' header.
 * @param appSecret The Instagram App Secret from environment variables.
 * @returns {boolean} True if the signature is valid, false otherwise.
 */
function verifyRequestSignature(body: string, signature: string, appSecret: string): boolean {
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
  
  try {
    const receivedBuffer = Buffer.from(receivedHash, 'hex');
    const expectedBuffer = Buffer.from(expectedHash, 'hex');
    
    if (receivedBuffer.length !== expectedBuffer.length) {
      console.error('Signature hash length mismatch.');
      return false;
    }

    return crypto.timingSafeEqual(receivedBuffer, expectedBuffer);
  } catch (e) {
    console.error('Error during signature comparison:', e);
    return false;
  }
}
