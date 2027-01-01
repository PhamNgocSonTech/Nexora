<script setup lang="ts">
const { theme } = useAppearance()
const OPTIONS: { value: Theme; text: string }[] = [
  { value: 'auto', text: 'Theo thiết bị' },
  { value: 'light', text: 'Sáng' },
  { value: 'dark', text: 'Tối' },
]
</script>

<template>
  <fieldset class="picker">
    <legend class="sr-only">Nền trang</legend>
    <label v-for="o in OPTIONS" :key="o.value">
      <input v-model="theme" type="radio" name="theme" :value="o.value" class="sr-only" />
      <span>{{ o.text }}</span>
    </label>
  </fieldset>
</template>

<style scoped>
.picker {
  position: relative;
  display: flex;
  border-radius: 0.6rem;
  background: color-mix(in oklab, currentColor 13%, transparent);
  padding: 3px;
}
span {
  display: flex;
  min-height: 2.375rem;
  cursor: pointer;
  align-items: center;
  border-radius: 0.5rem;
  padding: 0 0.75rem;
  font-size: 0.8125rem;
  white-space: nowrap;
}
input:checked + span {
  background: var(--foot-text);
  font-weight: 600;
  color: var(--foot);
}
input:focus-visible + span {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}
</style>
