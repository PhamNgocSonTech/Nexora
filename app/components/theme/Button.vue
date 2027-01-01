<script setup lang="ts">
const { theme } = useAppearance()

// `auto` may be showing either, so look at the page rather than at the choice.
const turn = () => (theme.value = document.documentElement.classList.contains('light') ? 'dark' : 'light')
</script>

<template>
  <button type="button" class="turn grid h-10 w-10 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800/50 hover:text-slate-100" aria-label="Đổi nền sáng hoặc tối" @click="turn">
    <Icon name="lucide:sun" class="to-light h-[1.2rem] w-[1.2rem]" />
    <Icon name="lucide:moon" class="to-dark h-[1.2rem] w-[1.2rem]" />
  </button>
</template>

<style scoped>
.to-dark {
  display: none;
}
.light .to-dark {
  display: inline-block;
}
.light .to-light {
  display: none;
}
</style>
