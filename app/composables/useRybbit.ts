/** The calls @nuxt/scripts' Rybbit wrapper lacks, which window.rybbit has. */
interface RybbitClient {
  identify: (userId: string, traits?: Record<string, unknown>) => void
  setTraits: (traits: Record<string, unknown>) => void
  error: (error: Error, context?: Record<string, unknown>) => void
  flag: (key: string, fallback: boolean) => boolean | Promise<boolean>
  onReady: (callback: (rybbit: RybbitClient) => void) => void
}

/** Rybbit's calls for the page. They do nothing until the script has loaded. */
export function useRybbit() {
  const { rybbit } = useRuntimeConfig().public
  const enabled = Boolean(rybbit.siteId)

  // The user the page signed in, which the status line shows. window.rybbit.getUserId() reads it
  // back from localStorage, so it survives a reload.
  const userId = useState<string | null>('rybbit-user-id', () => null)

  if (!enabled) {
    // A page without a site ID has no script: every call is a no-op
    const noop = () => {}
    return {
      enabled,
      userId,
      event: noop,
      identify: noop,
      setTraits: noop,
      clearUserId: noop,
      error: noop,
      onReady: noop,
    }
  }

  // The wrapper loads the script once, after Nuxt is ready, and queues pageview, event, identify
  // and clearUserId until it has
  const script = useScriptRybbitAnalytics({
    siteId: rybbit.siteId,
    analyticsHost: `${rybbit.host}/api`,
    scriptOptions: { trigger: 'onNuxtReady' },
  })

  // The wrapper has no wrapper for these: they go to window.rybbit once the script has loaded
  function withClient(call: (client: RybbitClient) => void) {
    script.onLoaded(() => call(window.rybbit as unknown as RybbitClient))
  }

  function syncUser() {
    userId.value = window.rybbit?.getUserId() ?? null
  }

  if (import.meta.client) script.onLoaded(syncUser)

  return {
    enabled,
    userId,
    event: script.proxy.event,
    identify(id: string, traits?: Record<string, unknown>) {
      // The wrapper's identify takes no traits
      withClient((client) => {
        client.identify(id, traits)
        syncUser()
      })
    },
    setTraits: (traits: Record<string, unknown>) =>
      withClient((client) => client.setTraits(traits)),
    clearUserId() {
      withClient(() => {
        window.rybbit.clearUserId()
        syncUser()
      })
    },
    error: (error: Error, context?: Record<string, unknown>) =>
      withClient((client) => client.error(error, context)),
    onReady: (callback: (client: RybbitClient) => void) =>
      withClient((client) => client.onReady(callback)),
  }
}
