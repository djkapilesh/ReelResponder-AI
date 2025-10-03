import { NextResponse } from 'next/server';
import type { Reel } from '@/lib/types';
import { mockReels } from '@/lib/mock-data';

export async function GET() {
  const accountId = process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID;
  const accessToken = process.env.INSTAGRAM_PAGE_ACCESS_TOKEN;

  if (!accountId || !accessToken) {
    console.error('Instagram credentials (INSTAGRAM_BUSINESS_ACCOUNT_ID or INSTAGRAM_PAGE_ACCESS_TOKEN) are not set in the environment.');
    // Using a more informative error response
    return NextResponse.json({ error: 'Server configuration error: Instagram credentials are not set.' }, { status: 500 });
  }

  const fields = 'id,caption,media_url,thumbnail_url,media_type,permalink,like_count,comments_count';
  const url = `https://graph.facebook.com/v20.0/${accountId}/media?fields=${fields}&access_token=${accessToken}`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      const errorData = await response.json();
      console.error('Failed to fetch reels from Instagram. API Error:', errorData.error.message);
      return NextResponse.json({ error: `Failed to fetch reels from Instagram: ${errorData.error.message}` }, { status: response.status });
    }
    const { data } = await response.json();

    // The API returns all media; filter for just Reels (VIDEO type)
    const reels: Reel[] = data.filter((item: any) => item.media_type === 'VIDEO');

    return NextResponse.json(reels);
  } catch (error) {
    console.error('An unexpected error occurred while fetching reels:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({ error: `An unexpected error occurred: ${errorMessage}` }, { status: 500 });
  }
}
