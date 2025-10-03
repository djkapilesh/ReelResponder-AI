import { NextResponse } from 'next/server';
import type { Reel } from '@/lib/types';

// This is a mock data implementation and should be replaced with a real API call
// to the Instagram Graph API.

const mockReels: Reel[] = [
  {
    id: '1791001',
    caption: 'Exploring the concrete jungle! 🏙️ Every corner has a story. What\'s your favorite city discovery? #CityLife #UrbanExploration',
    media_url: 'https://placehold.co/450x800/E84A5F/white?text=Reel+1',
    media_type: 'VIDEO',
    permalink: 'https://www.instagram.com/p/Cxyz001/',
    like_count: 12543,
    comments_count: 345,
  },
  {
    id: '1791002',
    caption: 'Chasing horizons and conquering peaks. ⛰️ The view from the top is always worth the climb. #MountainLover #HikingAdventures #GetOutside',
    media_url: 'https://placehold.co/450x800/99B898/white?text=Reel+2',
    media_type: 'VIDEO',
    permalink: 'https://www.instagram.com/p/Cxyz002/',
    like_count: 8902,
    comments_count: 210,
  },
  {
    id: '1791003',
    caption: 'A symphony of flavors in every bite. 🍝 Get the full recipe in my bio! What should I cook next? #Foodie #RecipeOfTheDay #HomeCooking',
    media_url: 'https://placehold.co/450x800/FECEA8/white?text=Reel+3',
    media_type: 'VIDEO',
    permalink: 'https://www.instagram.com/p/Cxyz003/',
    like_count: 23100,
    comments_count: 879,
  },
  {
    id: '1791004',
    caption: 'Unleashing pure joy and endless zoomies! 🐶 Life is better with a dog. #DogLife #PuppyLove #GoodBoy',
    media_url: 'https://placehold.co/450x800/FF847C/white?text=Reel+4',
    media_type: 'VIDEO',
    permalink: 'https://www.instagram.com/p/Cxyz004/',
    like_count: 35400,
    comments_count: 1204,
  },
  {
    id: '1791005',
    caption: 'Nature\'s masterpiece unfolding. 🌸 A reminder to appreciate the small wonders. #FlowerPower #TimeLapse #BeautyOfNature',
    media_url: 'https://placehold.co/450x800/474747/white?text=Reel+5',
    media_type: 'VIDEO',
    permalink: 'https://www.instagram.com/p/Cxyz005/',
    like_count: 15678,
    comments_count: 453,
  },
  {
    id: '1791006',
    caption: 'Bringing ideas to life, one brushstroke at a time. 🎨 What does this piece make you feel? #ArtProcess #ArtistOnInstagram #CreativeFlow',
    media_url: 'https://placehold.co/450x800/2A363B/white?text=Reel+6',
    media_type: 'CAROUSEL_ALBUM', // Example of a different media type
    permalink: 'https://www.instagram.com/p/Cxyz006/',
    like_count: 9870,
    comments_count: 332,
  },
];


export async function GET() {
  // In a real application, you would fetch this from an environment variable
  // or a secure configuration management system.
  const accountId = process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID;
  const accessToken = process.env.INSTAGRAM_PAGE_ACCESS_TOKEN;

  if (!accountId || !accessToken) {
    // Fallback to mock data if credentials are not set
    console.warn("Instagram credentials not set. Falling back to mock data.");
    return NextResponse.json(mockReels);
  }

  const fields = 'id,caption,media_url,media_type,permalink,like_count,comments_count';
  const url = `https://graph.facebook.com/v20.0/${accountId}/media?fields=${fields}&access_token=${accessToken}`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      console.error('Failed to fetch reels from Instagram, falling back to mock data.');
      // Fallback to mock data on API error
      return NextResponse.json(mockReels);
    }
    const { data } = await response.json();
    
    // The API returns all media; filter for just Reels (VIDEO type)
    const reels: Reel[] = data.filter((item: any) => item.media_type === 'VIDEO');

    return NextResponse.json(reels);
  } catch (error) {
    console.error('An unexpected error occurred while fetching reels, falling back to mock data:', error);
    // Fallback to mock data on any other unexpected error
    return NextResponse.json(mockReels);
  }
}
