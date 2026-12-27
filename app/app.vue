<script setup lang="ts">
const { rybbit } = useRuntimeConfig().public
</script>

<template>
  <UApp>
    <NuxtRouteAnnouncer />
    <div class="window ws-term">
      <header class="ws-tab-bar">
        <span class="ws-tab-bar__brand">nuxt-rybbit-demo</span>
        <nav class="ws-tabs" aria-label="Main">
          <ul>
            <li><NuxtLink to="/">home</NuxtLink></li>
            <li><NuxtLink to="/about">about</NuxtLink></li>
          </ul>
        </nav>
        <div class="ws-tab-bar__end">
          <a class="ws-arrow" :href="rybbit.host">rybbit dashboard</a>
        </div>
      </header>

      <main class="window-main">
        <NuxtPage />
      </main>

      <AppStatusLine />
    </div>
  </UApp>
</template>
