<script setup lang="ts">
const y2k38Overflow = defineModel<boolean>({ default: false })
</script>

<template>
  <div class="y2k-box">
    <div class="y2k-title">Simulateur d’horloge système 32-bits</div>
    <div class="y2k-row">
      <span>Timestamp Unix (int32) :</span>
      <code>{{ y2k38Overflow ? '-2 147 483 648' : '2 147 483 647' }}</code>
    </div>
    <div class="y2k-row">
      <span>Date lue par la machine :</span>
      <code :class="{ 'err-text': y2k38Overflow }">
        {{ y2k38Overflow ? '13 déc. 1901 · 20:45:52 UTC' : '19 janv. 2038 · 03:14:07 UTC' }}
      </code>
    </div>
    <button type="button" class="y2k-btn" @click="y2k38Overflow = !y2k38Overflow">
      {{ y2k38Overflow ? '↺ Revenir à 03:14:07 UTC' : '⚡ Ajouter +1 seconde (Simuler le bug)' }}
    </button>
  </div>
</template>

<style scoped>
.y2k-box {
  margin: 14px 0;
  padding: 12px 14px;
  background: #030a17;
  border: 1px solid rgba(251, 113, 133, 0.55);
}

.y2k-title {
  font-size: 0.76rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #fda4af;
  margin-bottom: 8px;
  font-weight: 700;
}

.y2k-row {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 0.84rem;
  margin-bottom: 6px;
  color: #cbd5e1;
}

.y2k-row code {
  color: #6ee7b7;
  font-family: monospace;
  font-size: 0.88rem;
}

.y2k-row code.err-text {
  color: #fb7185;
  font-weight: 700;
}

.y2k-btn {
  width: 100%;
  margin-top: 6px;
  font-size: 0.84rem;
  border: 1px solid #fb7185;
  padding: 8px;
  color: #ffe4eb;
  cursor: pointer;
  background: #4c1124;
}

.y2k-btn:hover {
  background: #701a35;
}

</style>
