import type { AppData } from './models'
import { BRAND_DESCRIPTION, BRAND_NAME, BRAND_TAGLINE } from './brand'

export const DEFAULT_DATA: AppData = {
  settings: {
    stationName: BRAND_NAME,
    tagline: BRAND_TAGLINE,
    description: BRAND_DESCRIPTION,
    logoUrl: '/icons/radio-mark.svg',
    streamStatus: 'offline',
  },
  programs: [],
  news: [],
  presenters: [],
}
