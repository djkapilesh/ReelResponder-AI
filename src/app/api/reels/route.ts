import { NextResponse } from 'next/server';
import type { Reel } from '@/lib/types';

export async function GET() {
  // In a real application, you would fetch this from an environment variable
  // or a secure configuration management system.
  const accountId = process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID;
  const accessToken = process.env.INSTAGRAM_PAGE_ACCESS_TOKEN;

  if (!accountId || !accessToken) {
    console.error("Instagram credentials not set in environment variables.");
    return new NextResponse(
        JSON.stringify({ message: 'Instagram credentials are not configured.' }),
        { status: 500 }
    );
  }

  const fields = 'id,caption,media_url,media_type,permalink,like_count,comments_count,thumbnail_url';
  const url = `https://graph.facebook.com/v20.0/${accountId}/media?fields=${fields}&access_token=${accessToken}`;

  try {
    const response = await fetch(url);
    const body = await response.json();

    if (!response.ok) {
      console.error('Failed to fetch reels from Instagram:', body);
      const errorMessage = body?.error?.message || 'An unknown API error occurred.';
      return new NextResponse(
        JSON.stringify({ message: `Failed to fetch reels from Instagram: ${errorMessage}` }),
        { status: response.status }
      );
    }
    
    // The API returns all media; filter for just Reels (VIDEO type) and CAROUSEL_ALBUM
    const reels: Reel[] = body.data.filter((item: any) => item.media_type === 'VIDEO' || item.media_type === 'CAROUSEL_ALBUM');

    return NextResponse.json(reels);
  } catch (error) {
    console.error('An unexpected error occurred while fetching reels:', error);
    const message = error instanceof Error ? error.message : 'An internal server error occurred.';
    return new NextResponse(
        JSON.stringify({ message }),
        { status: 500 }
    );
  }
}
