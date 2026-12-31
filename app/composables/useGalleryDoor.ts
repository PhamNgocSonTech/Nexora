// What the room needs to remember between pages.
export function useGalleryDoor() {
  return {
    // The visitor is coming in through the roof, from the home page.
    arriving: useState('gallery-arriving', () => false),
    // The painting last opened, so coming back finds it where it hung.
    opened: useState<string | null>('gallery-opened', () => null),
  }
}
