<template>
  <div
    class="w-full h-full flex flex-col bg-bp-base blueprint-bg"
    role="application"
    aria-label="Workbench DevTools"
  >
    <div
      class="blueprint-vignette"
      aria-hidden="true"
    />
    <div class="relative z-2 flex w-full h-full overflow-hidden">
      <WorkbenchSidebar />
      <WorkbenchToolPanel />
    </div>
  </div>
</template>

<script setup lang="ts">
  import WorkbenchSidebar from './layout/WorkbenchSidebar.vue'
  import WorkbenchToolPanel from './layout/WorkbenchToolPanel.vue'
</script>
