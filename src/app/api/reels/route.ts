import { NextResponse } from 'next/server';
import { mockReels } from '@/lib/mock-data';

export async function GET() {
  // In a real app, you would fetch this data from the Instagram Graph API
  // using the user's access token stored in environment variables.
  // e.g., const response = await fetch(`https://graph.instagram.com/v19.0/me/media?fields=...`);
  
  // Simulate a network delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  return NextResponse.json(mockReels);
}
