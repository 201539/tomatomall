<template>
  <el-main class="store-detail">
    <!-- 商店头信息 -->
    <div class="store-header">
      <el-image
          :src="store.logoUrl"
          class="store-logo"
          :preview-src-list="[store.logoUrl]"
      />
      <div class="store-info">
        <h1 class="store-name">{{ store.name }}</h1>
        <p class="store-description">{{ store.description }}</p>
        <el-button
            v-if="userRole === 'STAFF' || userStoreId === store.id"
            type="primary"
            @click="createProduct()"
            class="create-btn"
        >
          <el-icon><Plus /></el-icon>新增商品
        </el-button>
      </div>
    </div>

    <!-- 商品表格 -->
    <div class="product-section">
      <h2 class="section-title">商品列表</h2>
      <el-table :data="products" class="product-table">
        <el-table-column prop="name" label="商品名称" width="220">
          <template #header>
            <span class="table-header">商品名称</span>
          </template>
        </el-table-column>
        <el-table-column prop="price" label="价格" width="150">
          <template #header>
            <span class="table-header">价格</span>
          </template>
          <template #default="scope">
            ￥{{ scope.row.price.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="stock" label="库存" width="150">
          <template #header>
            <span class="table-header">库存</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="scope">
            <el-button
                type="text"
                @click="viewProductDetail(scope.row.id)"
                class="detail-link"
            >
              查看详情
            </el-button>
          </template>
        </el-table-column>
        <el-table-column
            v-if="userRole === 'STAFF' || userStoreId === store.id"
            label="操作"
            width="120">
          <template #default="scope">
            <el-button
                type="text"
                @click="confirmDelete(scope.row.id, scope.row.name)"
                class="detail-link"
            >
              删除该商品
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </el-main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Plus } from '@element-plus/icons-vue'
import {deleteProductById, getProductsByStoreId} from "../../api/product.ts";

const route = useRoute()
const router = useRouter()

// 商店详情数据
const store = ref({
  id: Number(route.params.storeId),
  name: '示例商店',
  description: '优质商品，物美价廉',
  logoUrl: 'https://img2.huashi6.com/images/resource/thumbnail/2024/10/12/23243_64372552420.jpg?imageMogr2/quality/75/interlace/1/thumbnail/!224x190r/gravity/North/crop/224x190/format/webp'
})

// 商品列表数据
const products = ref([
  { id: 1, name: '商品1', price: 199.9, stock: 50 },
  { id: 2, name: '商品2', price: 299.9, stock: 30 }
])

let product = getProductsByStoreId(store.value.id)

// 权限判断
const userStoreId = Number(sessionStorage.getItem('storeId'))
const userRole = sessionStorage.getItem('role')

const createProduct = () => {
  router.push('/stores/:storeId/products/create')
}

const viewProductDetail = (productId: number) => {
  router.push({
    name: 'ProductDetail',
    params: {
      storeId: store.value.id,
      productId
    }
  })
}

async function deleteProduct(id: number) {
  try {
    // 1. 调用API删除
    await deleteProductById(id)

    // 2. 更新本地状态
    product = getProductsByStoreId(store.value.id)

    // 3. 提示用户
    ElMessage.success('商品删除成功')

    // 4. 可选：刷新列表或跳转到其他页面
    router.push({ name: 'ProductList' })
  } catch (error) {
    ElMessage.error(`删除失败`)
  }
}

const confirmDelete = (id: number, name: String) => {
  ElMessageBox.confirm(
      `确定要删除商品【${name}】吗？此操作不可撤销！`,
      '删除确认',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning',
        dangerouslyUseHTMLString: true,
      }
  )
      .then(() => {
        deleteProduct(id)
        ElMessage.success('删除成功')
      })
      .catch(() => {
        ElMessage.info('已取消删除')
      })
}
</script>

<style scoped>
.store-detail {
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
}

.store-header {
  display: flex;
  align-items: center;
  padding: 24px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0,0,0,0.08);
  margin-bottom: 32px;
}

.store-logo {
  width: 180px;
  height: 180px;
  border-radius: 12px;
  margin-right: 40px;
  object-fit: cover;
}

.store-info {
  flex: 1;
}

.store-name {
  font-size: 28px;
  color: #303133;
  margin: 0 0 16px 0;
}

.store-description {
  color: #606266;
  font-size: 16px;
  line-height: 1.6;
  margin-bottom: 24px;
}

.product-section {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 16px rgba(0,0,0,0.08);
}

.section-title {
  color: #303133;
  font-size: 20px;
  margin: 0 0 24px 0;
}

.product-table {
  margin-top: 16px;
}

.table-header {
  font-weight: 600;
  color: #303133;
}

.detail-link {
  color: #409EFF;
  font-weight: 500;

  &:hover {
    color: #66b1ff;
    transform: scale(1.05);
  }
}

.create-product-btn {
  padding: 12px 24px;
  font-size: 14px;
}
</style>
