<script setup lang="ts">
const rybbit = useRybbit()

const email = ref('')
const subscribed = ref(false)
const bannerOn = ref(false)

function subscribe() {
  // Rybbit has already counted the click: data-rybbit-event on the button does it
  subscribed.value = true
  email.value = ''
}

function signIn() {
  rybbit.identify('marko', {
    name: 'Marko Petrović',
    email: 'marko@example.com',
    plan: 'free',
  })
}

function throwError() {
  // A click handler's throw is caught by Vue. Thrown from a timer it reaches window, whose error
  // event is what Rybbit's error capture listens to.
  setTimeout(() => {
    throw new Error('The demo threw an error')
  })
}

function reportError() {
  try {
    throw new Error('The payment failed')
  } catch (error) {
    rybbit.error(error as Error, { feature: 'checkout' })
  }
}

onMounted(() => {
  rybbit.onReady((client) => {
    bannerOn.value = client.flag('new_banner', false)
  })
})
</script>

<template>
  <div class="px-4 pt-6 pb-12 lg:px-12 lg:pt-10 lg:pb-16">
    <header class="max-w-content">
      <h1 class="font-mono text-h1-compact lg:text-h1">Rybbit demo</h1>
      <p class="mt-2 text-lead text-text-secondary">
        Each button below makes one call to
        <a class="ws-arrow" href="https://rybbit.com/docs">Rybbit</a>. Press it, then find what it
        sent in the Rybbit dashboard.
      </p>
    </header>

    <aside v-if="!rybbit.enabled" class="ws-callout ws-callout--warning mt-8 max-w-content">
      <p class="ws-callout__title">Rybbit is not set up</p>
      <p>
        Add a site in your Rybbit dashboard, copy its site ID into
        <code>NUXT_PUBLIC_RYBBIT_SITE_ID</code> in <code>.env</code> and restart
        <code>pnpm dev</code>, or run <code>pnpm build</code> again. Until then the page loads no
        Rybbit script and the buttons do nothing. The README has the steps.
      </p>
    </aside>

    <aside v-if="bannerOn" class="ws-callout ws-callout--tip mt-8 max-w-content">
      <p class="ws-callout__title">New banner</p>
      <p>The <code>new_banner</code> feature flag is on for you.</p>
    </aside>

    <div class="mt-12 flex max-w-content flex-col gap-12">
      <section aria-labelledby="pageviews-title">
        <h2 id="pageviews-title" class="ws-prompt">1. Pageviews</h2>
        <p class="mt-2 text-body-sm text-text-secondary">
          Rybbit counts a pageview for every page, and for every route change of this single-page
          app, on its own.
        </p>
        <UButton class="mt-4" to="/about" label="Go to About" />
      </section>

      <section aria-labelledby="events-title">
        <h2 id="events-title" class="ws-prompt">2. Events</h2>
        <p class="mt-2 text-body-sm text-text-secondary">
          One event from code, <code>rybbit.event('add_to_cart', { plan: 'pro' })</code>, and one
          from markup, <code>data-rybbit-event="newsletter_signup"</code> on the Subscribe button.
        </p>
        <UButton
          class="mt-4"
          color="neutral"
          variant="outline"
          label="Add to cart"
          @click="rybbit.event('add_to_cart', { plan: 'pro' })"
        />
        <form class="mt-4 flex items-end gap-3" @submit.prevent="subscribe">
          <UFormField label="Email" name="email">
            <UInput v-model="email" type="email" required autocomplete="off" />
          </UFormField>
          <UButton type="submit" label="Subscribe" data-rybbit-event="newsletter_signup" />
        </form>
        <p v-if="subscribed" class="mt-2 text-body-sm">Subscribed.</p>
      </section>

      <section aria-labelledby="users-title">
        <h2 id="users-title" class="ws-prompt">3. Users</h2>
        <p class="mt-2 text-body-sm text-text-secondary">
          Identify the visitor with an ID and traits, change a trait, then forget the user. The
          status line shows who Rybbit thinks is here.
        </p>
        <div class="mt-4 flex flex-wrap gap-2">
          <UButton label="Sign in as Marko Petrović" @click="signIn" />
          <UButton
            color="neutral"
            variant="outline"
            label="Upgrade to Pro"
            @click="rybbit.setTraits({ plan: 'pro' })"
          />
          <UButton
            color="neutral"
            variant="outline"
            label="Sign out"
            @click="rybbit.clearUserId()"
          />
        </div>
      </section>

      <section aria-labelledby="errors-title">
        <h2 id="errors-title" class="ws-prompt">4. Errors</h2>
        <p class="mt-2 text-body-sm text-text-secondary">
          Rybbit captures an uncaught error by itself, and takes one you caught with
          <code>rybbit.error(error, { feature: 'checkout' })</code>.
        </p>
        <div class="mt-4 flex flex-wrap gap-2">
          <UButton color="error" label="Throw an error" @click="throwError" />
          <UButton
            color="neutral"
            variant="outline"
            label="Report a caught error"
            @click="reportError"
          />
        </div>
      </section>

      <section aria-labelledby="flag-title">
        <h2 id="flag-title" class="ws-prompt">5. Feature flag</h2>
        <p class="mt-2 text-body-sm text-text-secondary">
          The page asks Rybbit for <code>new_banner</code> when it loads, and shows the banner above
          while the flag is on. Create the flag in the dashboard to see it.
        </p>
      </section>
    </div>
  </div>
</template>
