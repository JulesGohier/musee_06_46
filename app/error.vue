<script setup lang="ts">
import type { NuxtError } from '#app'
import { useMascot } from '~/composables/useMascot'

const props = defineProps<{ error: NuxtError }>()
const mascot = useMascot()
const notFound = computed(() => props.error.statusCode === 404)

useHead({
  title: notFound.value ? 'Salle introuvable · Musée 06–46' : 'Erreur · Musée 06–46',
  link: [{ rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Oxanium:wght@400;600;700&display=swap' }],
})

onMounted(() => {
  mascot.say('error', notFound.value
    ? 'Oups ! Cette salle n’existe pas dans le musée. Clique sur « Retour aux portes » et je te ramène.'
    : 'Oups, quelque chose s’est mal passé. Clique sur « Retour aux portes » et on reprend la visite.')
})
</script>

<template>
  <main class="lost">
    <p class="code">{{ error.statusCode }}</p>
    <h1>{{ notFound ? 'Salle introuvable' : 'Une erreur est survenue' }}</h1>
    <p>{{ notFound ? 'Cette salle n’existe pas. Le musée couvre 2006–2046, en cinq salles.' : 'La visite a rencontré un problème.' }}</p>
    <button type="button" @click="clearError({ redirect: '/experience' })">Retour aux portes</button>
  </main>
  <MascotGuide />
</template>

<style scoped>
:global(body) { margin: 0; background: #020b1d; }
.lost {
  min-height: 100vh;
  display: grid;
  place-content: center;
  gap: 12px;
  padding: 16px;
  text-align: center;
  font-family: Oxanium, system-ui, sans-serif;
  color: #e2f3ff;
}
.code { margin: 0; font-size: 64px; font-weight: 700; color: #2fd0ff; }
h1 { margin: 0; }
p { margin: 0; color: #a9cfe0; }
button {
  justify-self: center;
  margin-top: 8px;
  border: 1px solid #2fd0ff;
  border-radius: 8px;
  background: #0b2440;
  color: #e2f3ff;
  font: inherit;
  padding: 8px 16px;
  cursor: pointer;
}
button:hover, button:focus-visible { background: #12365e; outline: 2px solid #2fd0ff; outline-offset: 2px; }
</style>
