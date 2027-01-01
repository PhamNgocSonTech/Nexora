<script setup lang="ts">
const props = defineProps<{ harbor: HarborControls; away?: boolean }>()
const emit = defineEmits<{ dock: [IslandKey] }>()
const { me, count, dock, steering, hornReady, honk, release } = props.harbor

const crowd = computed(() => (count.value > 1 ? `${count.value} thuyền đang ở đây` : 'Chỉ có bạn trên biển lúc này'))
</script>

<template>
  <div class="helm" :class="{ ready: me && !away }" :inert="away">
    <template v-if="me">
      <p class="text-slate-100">
        Bạn là thuyền <strong class="font-semibold text-tint" :style="{ '--c': me.color }">{{ me.name }}</strong>.
        <span class="text-slate-300">{{ crowd }}.</span>
      </p>
      <p class="mt-1 text-sm text-slate-300">
        <template v-if="steering">
          <span class="max-sm:hidden">Lái bằng phím mũi tên hoặc bấm vào mặt biển. Esc để thôi lái.</span>
          <span class="sm:hidden">Chạm vào chỗ nào, thuyền đi tới đó.</span>
        </template>
        <template v-else>Chạm vào mặt biển để ra khơi.</template>
      </p>
      <div class="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" class="control max-sm:hidden" :aria-pressed="steering" @click="steering ? release() : (steering = true)">
          <Icon name="lucide:sailboat" class="h-4 w-4" />
          {{ steering ? 'Thôi lái' : 'Lái thuyền' }}
        </button>
        <button type="button" class="control" :aria-disabled="!hornReady" @click="honk()">
          <Icon name="lucide:megaphone" class="h-4 w-4" />
          Bóp còi
        </button>
        <a v-if="dock" :href="dock.to" class="control dock" :style="{ '--c': dock.color }" @click.exact.prevent="emit('dock', dock.key)">
          <Icon name="lucide:anchor" class="h-4 w-4" />
          Ghé {{ dock.name }}
        </a>
      </div>
    </template>
  </div>
</template>

<style scoped>
/* Space is reserved so the headline does not jump when the boat arrives. */
.helm {
  min-height: 7.25rem;
  opacity: 0;
  transition: opacity 400ms;
}
.helm.ready {
  opacity: 1;
}
.control {
  display: inline-flex;
  min-height: 2.75rem;
  align-items: center;
  gap: 0.5rem;
  border-radius: 0.6rem;
  background: var(--panel);
  padding: 0 0.9rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: rgb(var(--slate-100));
  transition: background-color 200ms;
}
.control:hover {
  background: var(--panel-hover);
}
.control[aria-pressed='true'] {
  background: rgb(var(--slate-100));
  color: rgb(var(--slate-950));
}
.control[aria-disabled='true'] {
  opacity: 0.55;
}
.dock {
  background: var(--c);
  color: #020617;
}
.dock:hover {
  background: color-mix(in oklab, var(--c), white 25%);
}
</style>
