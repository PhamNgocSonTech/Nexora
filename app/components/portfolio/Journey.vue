<script setup lang="ts">
defineProps<{ stints: Stint[] }>()

const KIND = { job: 'Đi làm', school: 'Đi học', own: 'Dự án cá nhân' } as const
</script>

<template>
  <ol class="journey">
    <li v-for="s in stints" :key="s.key" :class="s.kind">
      <p class="when tabular">{{ periodOf(s) }}</p>
      <div class="what">
        <h3>
          <a v-if="s.url" :href="s.url" target="_blank" rel="noopener">{{ s.place.vi }}</a>
          <NuxtLink v-else-if="s.slugs?.length === 1" :to="`/portfolio/${s.slugs[0]}`">{{ s.place.vi }}</NuxtLink>
          <template v-else>{{ s.place.vi }}</template>
          <span class="kind">{{ KIND[s.kind] }}</span>
        </h3>
        <p class="role">{{ s.role.vi }}</p>
        <ul v-if="s.points">
          <li v-for="p in s.points" :key="p.vi">{{ p.vi }}</li>
        </ul>
        <p v-if="s.tech" class="tech">{{ s.tech.join(', ') }}</p>
      </div>
    </li>
  </ol>
</template>

<style scoped>
.journey > li {
  position: relative;
  display: grid;
  grid-template-columns: 10.5rem 1fr;
  column-gap: 3.5rem;
  padding-bottom: 2.25rem;
}
/* The road, with a stop for every stretch of it. */
.journey > li::before,
.journey > li::after {
  content: '';
  position: absolute;
  left: 12.2rem;
}
.journey > li::before {
  top: 0.8rem;
  bottom: -0.8rem;
  width: 1px;
  background: rgb(var(--slate-700));
}
.journey > li:last-child::before {
  display: none;
}
.journey > li::after {
  top: 0.45rem;
  width: 0.75rem;
  height: 0.75rem;
  margin-left: -0.375rem;
  border: 2px solid rgb(var(--slate-500));
  border-radius: 50%;
  background: rgb(var(--slate-950));
}
.journey > .job::after {
  border-color: rgb(var(--accent));
  background: rgb(var(--accent));
}
.journey > .school::after {
  border-color: rgb(var(--accent));
}
.when {
  color: rgb(var(--slate-300));
  line-height: 1.7;
}
h3 {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.1rem 0.8rem;
  font-size: 1.125rem;
  line-height: 1.5;
  letter-spacing: -0.01em;
  color: rgb(var(--slate-200));
}
.job h3,
.school h3 {
  font-size: 1.5rem;
  line-height: 1.2;
  letter-spacing: -0.025em;
  color: rgb(var(--slate-50));
}
h3 a {
  text-decoration: underline;
  text-decoration-color: rgb(var(--accent) / 0.5);
  text-underline-offset: 5px;
  transition: color 200ms;
}
h3 a:hover {
  color: rgb(var(--accent-hi));
}
.kind {
  font-size: 0.875rem;
  font-weight: 400;
  letter-spacing: 0;
  color: rgb(var(--slate-400));
}
.role {
  margin-top: 0.15rem;
  color: rgb(var(--slate-300));
}
.what ul {
  margin-top: 0.9rem;
  max-width: 66ch;
  display: grid;
  gap: 0.5rem;
  list-style: disc;
  padding-left: 1.1rem;
  line-height: 1.6;
  color: rgb(var(--slate-300));
}
.what li::marker {
  color: rgb(var(--accent));
}
.tech {
  margin-top: 0.9rem;
  font-size: 0.875rem;
  color: rgb(var(--slate-400));
}

@media (max-width: 767px) {
  .journey > li {
    grid-template-columns: 1fr;
    padding-left: 1.75rem;
  }
  .journey > li::before,
  .journey > li::after {
    left: 0.375rem;
  }
  .when {
    font-size: 0.875rem;
  }
}
</style>
