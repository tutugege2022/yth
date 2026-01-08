<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { useThemeStore } from '@/store/theme';

const themeStore = useThemeStore();
const { antdTheme } = storeToRefs(themeStore);
</script>

<template>
  <a-config-provider :theme="antdTheme">
    <div id="app">
      <RouterView />
    </div>
  </a-config-provider>
</template>

<style scoped>
#app {
  width: 100%;
  height: 100vh;
}
</style>