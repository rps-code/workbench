<template>
  <div class="converter">
    <div class="converter__inputs">
      <div class="field">
        <label class="field__label">px</label>
        <input
          v-model.number="pxValue"
          type="number"
          class="field__input"
          placeholder="16"
          @input="fromPx"
        />
      </div>
      <span class="converter__sep">↔</span>
      <div class="field">
        <label class="field__label">rem</label>
        <input
          v-model.number="remValue"
          type="number"
          step="0.125"
          class="field__input"
          placeholder="1"
          @input="fromRem"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue'

  const BASE_FONT = 16
  const pxValue = ref<number>(16)
  const remValue = ref<number>(1)

  function fromPx() {
    remValue.value = Math.round((pxValue.value / BASE_FONT) * 1000) / 1000
  }

  function fromRem() {
    pxValue.value = Math.round(remValue.value * BASE_FONT * 1000) / 1000
  }
</script>

<style scoped>
  .converter__inputs {
    display: flex;
    align-items: flex-end;
    gap: 10px;
  }

  .converter__sep {
    font-size: 16px;
    color: var(--color-bp-muted);
    padding-bottom: 6px;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 4px;
    flex: 1;
  }

  .field__label {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--color-bp-muted);
  }

  .field__input {
    width: 100%;
    padding: 7px 10px;
    background: var(--color-bp-surface);
    border: 1px solid var(--color-bp-border);
    border-radius: var(--radius-tool);
    color: var(--color-bp-text);
    font-size: 13px;
    outline: none;
    transition: border-color 0.15s;
  }

  .field__input:focus {
    border-color: var(--color-bp-accent);
  }
</style>
