import type { AppData } from './models'

export const DEFAULT_DATA: AppData = {
  settings: {
    stationName: 'إذاعة وتلفزيون كسلا',
    tagline: 'صوت كسلا… يصل إليك أينما كنت',
    description: 'منصة إذاعة وتلفزيون كسلا الرقمية.',
    logoUrl: '/icons/radio-mark.svg',
    streamStatus: 'offline',
  },
  programs: [],
  news: [],
  presenters: [],
}
