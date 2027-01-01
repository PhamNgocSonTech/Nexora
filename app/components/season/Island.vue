<script setup lang="ts">
defineProps<{ season: SeasonKey; island: IslandKey }>()
</script>

<template>
  <!-- eslint-disable-next-line vue/no-v-html -- drawings from seasonArt.ts -->
  <g class="season-deco" v-html="islandDeco(season, island)" />
</template>
