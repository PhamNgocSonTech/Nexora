<script setup lang="ts">
const { festive } = useAppearance()
</script>

<template>
  <label class="switch">
    <input v-model="festive" type="checkbox" role="switch" class="sr-only" />
    <span class="knob" aria-hidden="true" />
    Hiệu ứng theo dịp
  </label>
</template>

<style scoped>
.switch {
  position: relative;
  display: inline-flex;
  min-height: 2.75rem;
  cursor: pointer;
  align-items: center;
  gap: 0.625rem;
  font-size: 0.875rem;
}
.knob {
  position: relative;
  width: 2.375rem;
  height: 1.375rem;
  flex: none;
  border-radius: 999px;
  background: rgb(var(--slate-600));
  transition: background-color 200ms;
}
.knob::after {
  content: '';
  position: absolute;
  left: 3px;
  top: 3px;
  width: 1rem;
  height: 1rem;
  border-radius: 50%;
  background: #fff;
  transition: transform 200ms;
}
input:checked + .knob {
  background: rgb(5 150 105);
}
input:checked + .knob::after {
  transform: translateX(1rem);
}
input:focus-visible + .knob {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .knob,
  .knob::after {
    transition: none;
  }
}
</style>
