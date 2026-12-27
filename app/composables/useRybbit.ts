/** The calls @nuxt/scripts' Rybbit wrapper lacks, which window.rybbit has. */
interface RybbitClient {
  identify: (userId: string, traits?: Record<string, unknown>) => void
  setTraits: (traits: Record<string, unknown>) => void
  error: (error: Error, context?: Record<string, unknown>) => void
  flag: (key: string, fallback: boolean) => boolean
}

/**
 * Rybbit's calls for the page. Each waits for the script, and for Rybbit's own setup after it:
 * they do nothing at all only when there is no site ID.
 */
export function useRybbit() {
  const { rybbit } = useRuntimeConfig().public
  const enabled = Boolean(rybbit.siteId)

  // The user the page signed in, which the status line shows. Rybbit keeps it in localStorage, so
  // it survives a reload.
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

  /**
   * Runs a call once Rybbit is ready. When the script's load event fires, window.rybbit is still
   * a stub that queues calls and answers getUserId with null: onReady is what waits for its
   * configuration, and hands over the real client.
   */
  function whenReady(call: (client: RybbitClient) => void) {
    script.onLoaded((api) => {
      ;(window.rybbit as unknown as { onReady: (callback: typeof call) => void }).onReady(
        (client) => {
          call(client)
          userId.value = api.getUserId()
        },
      )
    })
  }

  if (import.meta.client) whenReady(() => {})

  return {
    enabled,
    userId,
    event: script.proxy.event,
    // The wrapper's identify takes no traits
    identify: (id: string, traits?: Record<string, unknown>) =>
      whenReady((client) => client.identify(id, traits)),
    // The wrapper has no setTraits, error or flag
    setTraits: (traits: Record<string, unknown>) => whenReady((client) => client.setTraits(traits)),
    clearUserId() {
      script.proxy.clearUserId()
      whenReady(() => {})
    },
    error: (error: Error, context?: Record<string, unknown>) =>
      whenReady((client) => client.error(error, context)),
    onReady: whenReady,
  }
}
