<script setup lang="ts">
defineProps<{ lines: SheetLine[] }>()
</script>

<template>
  <ul class="lines">
    <li v-for="(l, i) in lines" :key="i" :class="{ bullet: l.bullet }" :style="{ '--level': l.level }">
      <span>
        <component
          :is="s.url ? 'a' : 'span'" v-for="(s, j) in l.spans" :key="j" :href="s.url" :target="s.url && '_blank'" :rel="s.url && 'noopener'"
          :class="{ 'font-bold': s.bold, italic: s.italic }"
        >{{ s.text }}<Icon v-if="s.url" name="lucide:link" class="chain" /></component>
      </span>
    </li>
  </ul>
</template>

<style scoped>
.lines {
  list-style: none;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.bullet {
  display: grid;
  grid-template-columns: 0.9em minmax(0, 1fr);
  padding-left: calc(var(--level) * 1em);
}
.bullet::before {
  content: '';
  width: 4px;
  height: 4px;
  margin: calc((1lh - 4px) / 2) 0 0 0.12em;
  border-radius: 50%;
  background: currentColor;
}
.chain {
  display: inline-block;
  width: 0.85em;
  height: 0.85em;
  margin-left: 0.25em;
  vertical-align: -0.1em;
  color: var(--cv);
}
a:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
