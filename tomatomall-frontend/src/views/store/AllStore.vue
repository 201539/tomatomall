<template>
  <el-main class="store-container">
    <div class="header-section">
      <h1 class="page-title">商店列表</h1>
      <el-button
          v-if="userRole === 'MANAGER'"
          type="primary"
          @click="createStore()"
          class="create-btn"
      >
        <el-icon><Plus /></el-icon>新建商店
      </el-button>
    </div>

    <el-table :data="stores" style="width: 100%" class="store-table">
      <el-table-column prop="name" label="商店名称" width="100">
        <template #header>
          <span class="table-header">商店名称</span>
        </template>
      </el-table-column>
      <el-table-column prop="logoUrl" label="logo" width="300">
          <template #default="{ row }">
            <el-image
                style="width: 100px; height: 100px"
                :src="row.logoUrl"
                fit="contain"
                :preview-src-list="[row.logoUrl]"
            >
              <template #error>
                <div class="image-error">
                  <el-icon><Picture /></el-icon>
                  <span>图片加载失败</span>
                </div>
              </template>
            </el-image>
        </template>
      </el-table-column>
      <el-table-column prop="description" label="商店描述">
        <template #header>
          <span class="table-header">商店描述</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150">
        <template #default="{ row }">
          <el-button
              type="primary"
              size="small"
              @click="viewStoreDetail(row.id)"
              class="detail-btn"
          >
            查看详情
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Plus } from '@element-plus/icons-vue'
import {getAllStores} from "../../api/store.ts";

const router = useRouter()
const userRole = sessionStorage.getItem('role')

// 临时测试数据
const stores = ref([
  {
    id: 1,
    name: '示例商店1',
    description: '优质商品，物美价廉',
    logoUrl: 'https://example.com/logo1.jpg'
  },
  {
    id: 2,
    name: '示例商店2',
    description: '进口商品，品质保证',
    logoUrl: 'https://img2.huashi6.com/images/resource/thumbnail/2024/12/30/4648_80832667472.jpg?imageMogr2/quality/75/interlace/1/thumbnail/!224x190r/gravity/North/crop/224x190/format/webp'
  }
])
 let store = getAllStores()

const createStore = () => {
  router.push('/stores/create')
  store = getAllStores()
}

const viewStoreDetail = (storeId: number) => {
  router.push('/stores/:storeId')
}
</script>

<style scoped>
.store-container {
  padding: 24px;
  max-width: 2000px;
  margin: 0 auto;
}

.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-title {
  color: #303133;
  font-size: 24px;
  margin: 0;
}

.create-btn {
  height: 40px;
  padding: 0 20px;
}

.store-table {
  max-width: 2000px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.08);
}

.table-header {
  font-weight: 600;
  color: #303133;
}

.detail-btn {
  background-color: #409EFF;
  color: white;
  transition: all 0.3s ease;

  &:hover {
    background-color: #66b1ff;
    transform: translateY(-1px);
  }
}
</style>
