<template>
  <div class="home-container">
    <h1>{{ $t('title') }}</h1>
    <div class="lang-test">
      <h2>多语言测试</h2>
      <p>当前语言: {{ currentLang === 'zh-CN' ? '中文' : 'English' }}</p>
      <p>菜单项测试:</p>
      <ul>
        <li>{{ $t('menu.dashboard') }}</li>
        <li>{{ $t('menu.assetManagement') }}</li>
        <li>{{ $t('menu.dhMonitor') }}</li>
        <li>{{ $t('menu.inspectManagement') }}</li>
        <li>{{ $t('menu.networkTopo') }}</li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

const { locale } = useI18n();

const currentLang = computed(() => locale.value);
</script>

<style scoped>
.home-container {
  padding: 20px;
}

.lang-test {
  margin-top: 20px;
  padding: 20px;
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  background: #fafafa;
}

.lang-test h2 {
  color: #1890ff;
  margin-bottom: 16px;
}

.lang-test ul {
  margin-top: 10px;
}

.lang-test li {
  margin: 8px 0;
  padding: 8px;
  background: white;
  border-radius: 4px;
  border-left: 3px solid #1890ff;
}
</style>
