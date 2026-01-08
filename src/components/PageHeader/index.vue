<template>
  <div class="page-header">
    <h1 class="page-title">{{ title }}</h1>
    <div v-if="$slots.extra" class="page-extra">
      <slot name="extra" />
    </div>
  </div>
</template>

<script setup lang="ts">
interface PageHeaderProps {
  title: string
}

defineProps<PageHeaderProps>()
</script>

<style scoped>
 
</style>


