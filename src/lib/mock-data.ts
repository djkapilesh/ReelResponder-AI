import type { Reel } from './types';
import { PlaceHolderImages } from './placeholder-images';

const getPlaceholder = (id: string) => {
    const placeholder = PlaceHolderImages.find(p => p.id === id);
    return placeholder ? { url: placeholder.imageUrl, hint: placeholder.imageHint } : { url: 'https://placehold.co/450x800', hint: 'placeholder image' };
}

export const mockReels: Reel[] = [
  {
    id: '1791001',
    caption: 'Exploring the concrete jungle! 🏙️ Every corner has a story. What\'s your favorite city discovery? #CityLife #UrbanExploration',
    media_url: getPlaceholder('reel-1').url,
    media_type: 'VIDEO',
    permalink: 'https://www.instagram.com/p/Cxyz001/',
    like_count: 12543,
    comments_count: 345,
  },
  {
    id: '1791002',
    caption: 'Chasing horizons and conquering peaks. ⛰️ The view from the top is always worth the climb. #MountainLover #HikingAdventures #GetOutside',
    media_url: getPlaceholder('reel-2').url,
    media_type: 'VIDEO',
    permalink: 'https://www.instagram.com/p/Cxyz002/',
    like_count: 8902,
    comments_count: 210,
  },
  {
    id: '1791003',
    caption: 'A symphony of flavors in every bite. 🍝 Get the full recipe in my bio! What should I cook next? #Foodie #RecipeOfTheDay #HomeCooking',
    media_url: getPlaceholder('reel-3').url,
    media_type: 'VIDEO',
    permalink: 'https://www.instagram.com/p/Cxyz003/',
    like_count: 23100,
    comments_count: 879,
  },
  {
    id: '1791004',
    caption: 'Unleashing pure joy and endless zoomies! 🐶 Life is better with a dog. #DogLife #PuppyLove #GoodBoy',
    media_url: getPlaceholder('reel-4').url,
    media_type: 'VIDEO',
    permalink: 'https://www.instagram.com/p/Cxyz004/',
    like_count: 35400,
    comments_count: 1204,
  },
  {
    id: '1791005',
    caption: 'Nature\'s masterpiece unfolding. 🌸 A reminder to appreciate the small wonders. #FlowerPower #TimeLapse #BeautyOfNature',
    media_url: getPlaceholder('reel-5').url,
    media_type: 'VIDEO',
    permalink: 'https://www.instagram.com/p/Cxyz005/',
    like_count: 15678,
    comments_count: 453,
  },
  {
    id: '1791006',
    caption: 'Bringing ideas to life, one brushstroke at a time. 🎨 What does this piece make you feel? #ArtProcess #ArtistOnInstagram #CreativeFlow',
    media_url: getPlaceholder('reel-6').url,
    media_type: 'CAROUSEL_ALBUM',
    permalink: 'https://www.instagram.com/p/Cxyz006/',
    like_count: 9870,
    comments_count: 332,
  },
];
