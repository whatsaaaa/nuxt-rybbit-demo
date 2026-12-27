<script setup lang="ts">
useSeoMeta({ title: 'About - Rybbit demo' })
</script>

<template>
  <div class="px-4 pt-6 pb-12 lg:px-12 lg:pt-10 lg:pb-16">
    <header class="max-w-content">
      <h1 class="font-mono text-h1-compact lg:text-h1">About</h1>
      <p class="mt-2 text-lead text-text-secondary">
        This page exists to be a second pageview. Rybbit saw the home page, then this one, with no
        call from the code: it watches the router.
      </p>
      <p class="mt-6">
        <NuxtLink class="ws-arrow" to="/">Back to the demo</NuxtLink>
      </p>
    </header>
  </div>
</template>
