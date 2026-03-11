<template>
  <div class="flex items-center gap-3">
    <button
      class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-tool text-xs font-semibold border cursor-pointer transition-all whitespace-nowrap"
      :class="
        active
          ? 'bg-red-900/60 border-red-500/40 text-red-300 hover:bg-red-800/80 hover:border-red-500/60'
          : 'bg-blue-600/85 border-sky-400/50 text-sky-100 shadow-[0_0_10px_rgba(56,189,248,0.15)] hover:bg-blue-600 hover:border-sky-400/80 hover:shadow-[0_0_16px_rgba(56,189,248,0.25)]'
      "
      @click="$emit('toggle')"
    >
      {{ active ? disableLabel : enableLabel }}
    </button>
    <div
      class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide border"
      :class="active ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-400' : 'bg-slate-500/10 border-slate-500/25 text-bp-muted'"
    >
      <span class="w-1.5 h-1.5 rounded-full bg-current" :class="{ 'animate-pulse': active }" />
      <span>{{ active ? activeLabel : 'Inactive' }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
  withDefaults(
    defineProps<{
      active: boolean
      enableLabel?: string
      disableLabel?: string
      activeLabel?: string
    }>(),
    {
      enableLabel: 'Enable',
      disableLabel: 'Disable',
      activeLabel: 'Active'
    }
  )

  defineEmits<{ toggle: [] }>()
</script>
