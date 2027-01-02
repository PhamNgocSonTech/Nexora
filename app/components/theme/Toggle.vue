<script setup lang="ts">
defineProps<{ title: string; note?: string }>()
const on = defineModel<boolean>({ required: true })
</script>

<template>
  <label class="toggle">
    <span>
      <b>{{ title }}</b>
      <small v-if="note">{{ note }}</small>
    </span>
    <input v-model="on" type="checkbox" role="switch" class="sr-only" />
    <span class="knob" aria-hidden="true" />
  </label>
</template>

<style scoped>
.toggle {
  position: relative;
  display: flex;
  min-height: 2.75rem;
  cursor: pointer;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}
b,
small {
  display: block;
}
b {
  font-size: 0.9375rem;
  font-weight: 600;
  color: rgb(var(--slate-50));
}
small {
  font-size: 0.8125rem;
  color: rgb(var(--slate-300));
}
.knob {
  position: relative;
  width: 2.875rem;
  height: 1.75rem;
  flex: none;
  border-radius: 999px;
  background: rgb(var(--slate-400) / 0.5);
  transition: background-color 200ms;
}
.knob::after {
  content: '';
  position: absolute;
  left: 3px;
  top: 3px;
  width: 1.375rem;
  height: 1.375rem;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 4px rgb(0 0 0 / 0.3);
  transition: transform 200ms;
}
input:checked + .knob {
  background: rgb(5 150 105);
}
input:checked + .knob::after {
  transform: translateX(1.125rem);
}
input:focus-visible + .knob {
  outline: 2px solid rgb(var(--slate-50));
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .knob,
  .knob::after {
    transition: none;
  }
}
</style>
