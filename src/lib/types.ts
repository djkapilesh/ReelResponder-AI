export interface Reel {
  id: string;
  caption: string;
  media_url: string;
  thumbnail_url?: string;
  media_type: 'VIDEO' | 'CAROUSEL_ALBUM' | 'IMAGE';
  permalink: string;
  like_count: number;
  comments_count: number;
}

export interface AutomationRule {
  id: string;
  reelId: string;
  keyword: string;
  dmResponse: string;
}
