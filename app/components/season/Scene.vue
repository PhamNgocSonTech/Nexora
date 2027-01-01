<script setup lang="ts">
// The raft and the cords between the islands. Sits inside the archipelago and shares its units.
const props = defineProps<{ season: Season; shores: Shore[] }>()
const raft = computed(() => seasonRaft(props.season.key, props.season.year, 'raft-sea'))
const cords = computed(() => seasonCords(props.season.key))
</script>

<template>
  <!-- eslint-disable vue/no-v-html -- drawings from seasonArt.ts -->
  <div class="contents" aria-hidden="true">
    <svg viewBox="-130 -140 260 230" class="raft" v-html="raft" />
    <svg :viewBox="`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`" class="cords" v-html="cords" />
    <ClientOnly><SeasonFall v-if="season.key === 'tet' || season.key === 'christmas'" :key="season.key" :kind="season.key === 'tet' ? 'petal' : 'snow'" :shores="shores" /></ClientOnly>
  </div>
</template>

<style scoped>
.raft,
.cords {
  position: absolute;
  overflow: visible;
  pointer-events: none;
}
.raft {
  left: 73.5%;
  top: 65%;
  z-index: 900;
  width: 43%;
  animation: afloat 4.5s ease-in-out infinite alternate;
}
.cords {
  inset: 0;
  z-index: 1300;
  width: 100%;
  height: 100%;
}
@media (max-width: 767px) {
  .raft {
    left: 66%;
    top: 69%;
    width: 42%;
  }
}
@media (prefers-reduced-motion: reduce) {
  .raft {
    animation: none;
  }
}
</style>
