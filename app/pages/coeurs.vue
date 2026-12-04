<script setup lang="ts">
// Les coups de cœur du public : le même compteur que la version terminal (curl).
type Item = { key: string, room: string, number: number, year: number, title: string, count: number }

useHead({
  title: 'Coups de cœur · Musée 06–46',
  link: [{ rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Oxanium:wght@400;600;700&display=swap' }],
})

const origin = useRequestURL().origin
const { data, refresh } = await useFetch<{ total: number, items: Item[] }>('/api/coeurs')
const items = computed(() => data.value?.items ?? [])
const max = computed(() => Math.max(1, ...items.value.map(item => item.count)))
const sending = ref<string>()

async function like(item: Item) {
  sending.value = item.key
  try {
    await $fetch('/api/coeurs', { method: 'POST', body: { key: item.key } })
    await refresh()
  } finally {
    sending.value = undefined
  }
}
</script>

<template>
  <main class="hearts">
    <header>
      <NuxtLink to="/experience" class="back">← Retour aux portes</NuxtLink>
      <h1>♥ Coups de cœur du public</h1>
      <p>
        {{ data?.total ?? 0 }} coup{{ (data?.total ?? 0) > 1 ? 's' : '' }} de cœur donné{{ (data?.total ?? 0) > 1 ? 's' : '' }},
        sur le site et dans le terminal.
      </p>
    </header>

    <ol>
      <li v-for="item in items" :key="item.key">
        <span class="year">{{ item.year }}</span>
        <span class="title">{{ item.title }}</span>
        <span class="room">{{ item.room.toUpperCase() }}</span>
        <span class="bar" aria-hidden="true"><span :style="{ width: `${item.count / max * 100}%` }" /></span>
        <span class="count">{{ item.count }}</span>
        <button type="button" :disabled="sending === item.key" :aria-label="`Coup de cœur pour ${item.title}`" @click="like(item)">♥</button>
      </li>
    </ol>

    <p class="terminal">
      Aussi dans un terminal :
      <code>curl -sL -d "coeur=1" {{ origin }}/p1/1</code>
    </p>
  </main>
</template>

<style scoped>
:global(body:has(.hearts)) { margin: 0; background: #020b1d; }
.hearts {
  box-sizing: border-box;
  width: min(100%, 880px);
  margin: 0 auto;
  padding: clamp(16px, 4vw, 40px) 16px 120px;
  color: #e8fbff;
  font-family: Oxanium, system-ui, sans-serif;
}
.back { color: #8feeff; text-decoration: none; }
.back:hover, .back:focus-visible { text-decoration: underline; }
h1 { margin: 16px 0 4px; color: #fecdd3; font-size: clamp(1.4rem, 5vw, 2.2rem); }
header p { margin: 0 0 20px; color: #a9cfe0; }
ol { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
li {
  display: grid;
  grid-template-columns: 3.2em minmax(0, 1fr) 2.6em minmax(60px, 140px) 2.4em auto;
  align-items: center;
  gap: 10px;
  padding: 6px 10px;
  border: 1px solid #2fd0ff33;
  border-radius: 8px;
  background: #041226;
}
.year { color: #fde047; font-weight: 700; }
.title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.room { color: #8fb8cc; font-size: .85em; }
.bar { height: 8px; border-radius: 4px; background: #1e293b; overflow: hidden; }
.bar span { display: block; height: 100%; background: #fb7185; }
.count { text-align: right; font-weight: 700; }
button {
  border: 1px solid #fb7185;
  border-radius: 6px;
  background: #2a0f18;
  color: #fecdd3;
  font: inherit;
  padding: 2px 10px;
  cursor: pointer;
}
button:hover, button:focus-visible { background: #4c1d2b; outline: 2px solid #fb7185; outline-offset: 1px; }
button:disabled { opacity: .5; cursor: wait; }
.terminal { margin-top: 24px; color: #a9cfe0; }
code { color: #8feeff; word-break: break-all; }
@media (max-width: 560px) {
  li { grid-template-columns: 3em minmax(0, 1fr) 2.2em auto; }
  .room, .bar { display: none; }
}
</style>
