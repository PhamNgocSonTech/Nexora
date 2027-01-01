// What this tab knows about its own build and the one on the server.
export const useRelease = () => ({
  // Set once the server runs a different build from this tab.
  incoming: useState<Release | undefined>('release-incoming', () => undefined),
  checkedAt: useState<number | undefined>('release-checked', () => undefined),
  dismissed: useState('release-dismissed', () => false),
})
