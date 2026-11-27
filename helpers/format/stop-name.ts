/** "Central Bus Station, Bay 4" → "Central Bus Station": the name up to the first comma. */
export function shortStopName(stop: string) {
  return stop.split(',')[0]?.trim() || stop;
}
