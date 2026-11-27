import { Platform } from 'react-native';

/** Opens the platform's maps app (or Google Maps on web) searching for a place. */
export function mapsUrl(place: string, os: typeof Platform.OS = Platform.OS) {
  const query = encodeURIComponent(place);
  if (os === 'ios') return `maps:?q=${query}`;
  if (os === 'android') return `geo:0,0?q=${query}`;
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export function telUrl(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}
