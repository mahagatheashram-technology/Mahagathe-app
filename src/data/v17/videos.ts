/**
 * The most-watched videos on the Mahagathe YouTube channel (@Mahagathe), by view count on 16 Dec 2026.
 * Titles are shortened from YouTube's. Refresh this list by hand until a backend feed exists.
 */
export type ChannelVideo = { id: string; title: string; minutes: number };
export const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@Mahagathe';
export const youtubeWatchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
export const youtubeThumbUrl = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
export const TOP_VIDEOS: ChannelVideo[] = [
  { id: '74Hyq1g5qzU', title: 'Sri Kamakhya Stotram, Veda Vyasa Virachita', minutes: 6 },
  { id: '2i_Qq6dEKLc', title: 'Yuva Approach towards Dharma', minutes: 28 },
  { id: 'CAfF-A00lW4', title: 'Rukmini, Draupadi: the facts you were never told', minutes: 54 },
  { id: 'gOqZmG9d4bM', title: 'Yuva Approach towards Dharma, Episode 2', minutes: 19 },
  { id: '5itHfcCTiBw', title: 'Seven scientific secrets in Sanatana Dharma', minutes: 47 },
  { id: 'iE0aki0C4RI', title: 'Parameshwara Stotram', minutes: 4 },
  { id: 'aG6Lw1Sia6s', title: 'Do Hindus know about the Itihasas?', minutes: 53 },
  { id: 'CG9E3QSmWJ4', title: 'Sanskrit and Dharma, with Udaya Shreyas', minutes: 52 },
];

/**
 * Hand-picked reels from instagram.com/mahagathe (the team chooses the most popular). Each needs its
 * reel link and a 9:16 cover bundled in assets/reels. Empty: Wisdom shows only the profile link.
 */
export type InstagramReel = { url: string; title: string; cover: number };
export const INSTAGRAM_PROFILE_URL = 'https://www.instagram.com/mahagathe';
const reel = (id: string) => `https://www.instagram.com/reel/${id}/`;
/** Chosen by the owner on 18 Dec 2026. Titles are shortened from each reel's caption; covers are Instagram's own. */
export const TOP_REELS: InstagramReel[] = [
  { url: reel('DAP2RSFPTuW'), title: 'Why temples feel so calm', cover: require('@/assets/reels/DAP2RSFPTuW.jpg') },
  { url: reel('C1MepZyvZfI'), title: 'Why Sanskrit matters', cover: require('@/assets/reels/C1MepZyvZfI.jpg') },
  { url: reel('C5ho3nePAxP'), title: 'Ugadi: why festivals matter', cover: require('@/assets/reels/C5ho3nePAxP.jpg') },
  { url: reel('DXMWNbvoiFY'), title: 'Vedic wisdom on nature', cover: require('@/assets/reels/DXMWNbvoiFY.jpg') },
  { url: reel('DXHMH35DYyH'), title: 'Which path is better?', cover: require('@/assets/reels/DXHMH35DYyH.jpg') },
  { url: reel('DU71X0NCOhQ'), title: '40,000 voices chanting together', cover: require('@/assets/reels/DU71X0NCOhQ.jpg') },
];

