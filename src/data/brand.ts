export const BRAND_NAME = 'radio.sd'
export const BRAND_TAGLINE = 'sudanese radio online'
export const BRAND_AR_TAGLINE = 'راديو السودان عبر الإنترنت'
export const BRAND_DESCRIPTION = 'منصة radio.sd للاستماع عبر مشغل Caster.fm الرسمي ومتابعة البرامج والمحتوى المنشور من المحطة.'

const LEGACY_BRAND = /\bKassala\b|كسلا|khartoumradio\.radio/i

export function publicBrandCopy(value: string | undefined, fallback: string) {
  const copy = value?.trim()
  return copy && !LEGACY_BRAND.test(copy) ? copy : fallback
}

export function publicStationName(value: string | undefined) {
  return publicBrandCopy(value, BRAND_NAME)
}
