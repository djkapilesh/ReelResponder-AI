import { NextResponse } from 'next/server';
import type { Reel } from '@/lib/types';
import { mockReels } from '@/lib/mock-data';

export async function GET() {
  const accountId = process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID;
  const accessToken = process.env.INSTAGRAM_PAGE_ACCESS_TOKEN;

  if (!accountId || !accessToken) {
    console.warn('Instagram credentials (ACCOUNT_ID or ACCESS_TOKEN) are not set. Falling back to mock data.');
    return NextResponse.json(mockReels);
  }

  const fields = 'id,caption,media_url,thumbnail_url,media_type,permalink,like_count,comments_count';
  const url = `https://graph.facebook.com/v20.0/${accountId}/media?fields=${fields}&access_token=${accessToken}`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      const errorData = await response.json();
      console.error('Failed to fetch reels from Instagram, falling back to mock data. API Error:', errorData.error.message);
      // Fallback to mock data if the API call fails
      return NextResponse.json(mockReels);
    }
    const { data } = await response.json();

    // The API returns all media; filter for just Reels (VIDEO type)
    const reels: Reel[] = data.filter((item: any) => item.media_type === 'VIDEO');

    return NextResponse.json(reels);
  } catch (error) {
    console.error('An unexpected error occurred while fetching reels, falling back to mock data:', error);
    // Fallback to mock data on any other error
    return NextResponse.json(mockReels);
  }
}
