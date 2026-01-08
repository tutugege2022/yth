<template>
  <div class="com-wrap-container">
    <!-- 页面标题 -->
    <PageHeader :title="t('menu.networkTopo')" />

    <!-- Tab页切换 -->
    <div class="tab-container">
      <a-tabs v-model:activeKey="activeTab" class="topo-tabs" :destroyInactiveTabPane="true">
        <a-tab-pane key="server">
          <template #tab>
            <span class="iconfont icon-fuwuqi"></span>
            <span>{{ t('menu.topoServer') }}</span>
          </template>
          <TopoTabContent
            :type="'server'"
            :title="t('menu.topoServer')"
            :total-label="t('topo.serverTotal')"
            @refresh="refreshData"
          />
        </a-tab-pane>
        <a-tab-pane key="network">
          <template #tab>
            <span class="iconfont icon-erji-wangluotuopu"></span>
            <span>{{ t('menu.topoNetwork') }}</span>
          </template>
          <TopoTabContent
            :type="'network'"
            :title="t('menu.topoNetwork')"
            :total-label="t('topo.networkTotal')"
            @refresh="refreshData"
          />
        </a-tab-pane>
        <a-tab-pane key="port">
          <template #tab>
            <span class="iconfont icon-wangluoduankou-network-port-line"></span>
            <span>{{ t('menu.topoPort') }}</span>
          </template>
          <TopoTabContent
            :type="'port'"
            :title="t('menu.topoPort')"
            :total-label="t('topo.portTotal')"
            @refresh="refreshData"
          />
        </a-tab-pane>
      </a-tabs>
    </div>
  </div>
</template>
<script setup lang="ts">
import { PageHeader } from '@/components';
import { ref, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import TopoTabContent from './components/TopoTabContent.vue';
import { useTopoNetwork } from './composables/useTopoNetwork';

const { t } = useI18n();
const { refreshData } = useTopoNetwork();

const activeTab = ref('server');

onMounted(() => {
  refreshData();
});
</script>

<style scoped lang="less">
.com-wrap-container {
  .tab-container {
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);

    .topo-tabs {
      :deep(.ant-tabs-nav-wrap) {
        padding-left: 24px;
      }

      :deep(.ant-tabs-content-holder) {
        padding: 0;
      }

      :deep(.ant-tabs-tabpane) {
        padding: 0;
      }

      // 为 tab 图标添加样式
      :deep(.ant-tabs-tab) {
        .iconfont {
          margin-right: 8px;
          font-size: 16px;
          color: #8c8c8c;
        }

        &.ant-tabs-tab-active .iconfont {
          color: #1677ff;
        }
      }
    }
  }
}
</style>
