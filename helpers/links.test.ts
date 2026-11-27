import { mapsUrl, telUrl } from './links';

const PLACE = 'Central Bus Station, Bay 4';
const ENCODED = 'Central%20Bus%20Station%2C%20Bay%204';

describe('mapsUrl', () => {
  it('uses Apple Maps on iOS', () => {
    expect(mapsUrl(PLACE, 'ios')).toBe(`maps:?q=${ENCODED}`);
  });

  it('uses a geo intent on Android', () => {
    expect(mapsUrl(PLACE, 'android')).toBe(`geo:0,0?q=${ENCODED}`);
  });

  it('uses a Google Maps search on web', () => {
    expect(mapsUrl(PLACE, 'web')).toBe(
      `https://www.google.com/maps/search/?api=1&query=${ENCODED}`,
    );
  });
});

describe('telUrl', () => {
  it('strips spaces and dashes but keeps the leading plus', () => {
    expect(telUrl('+31 20 123-4567')).toBe('tel:+31201234567');
  });
});
