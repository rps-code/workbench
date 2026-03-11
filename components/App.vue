<template>
  <div
    class="workbench blueprint-bg"
    role="application"
    aria-label="Workbench DevTools"
  >
    <!-- Blueprint vignette overlay -->
    <div
      class="blueprint-vignette"
      aria-hidden="true"
    />

    <!-- Layout -->
    <div class="workbench__inner">
      <WorkbenchSidebar />
      <WorkbenchToolPanel />
    </div>
  </div>
</template>

<script setup lang="ts">
  import WorkbenchSidebar from './layout/WorkbenchSidebar.vue'
  import WorkbenchToolPanel from './layout/WorkbenchToolPanel.vue'
</script>

<style scoped>
  .workbench {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    background-color: var(--color-bp-base);
  }

  .workbench__inner {
    position: relative;
    z-index: 2;
    display: flex;
    width: 100%;
    height: 100%;
    overflow: hidden;
  }
</style>
