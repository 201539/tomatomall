<template>
  <div class="product-detail-container">
    <!-- 商品详情卡片 -->
    <el-card v-if="product" class="product-card">
      <template #header>
        <div class="card-header">
          <h2>{{ product.name }}</h2>
          <el-tag >商品价格：{{product.price}}</el-tag>
          <el-tag >商品库存：{{product.stock}}</el-tag>
          <el-tag v-if="product.stock <= 0" type="danger">已售罄</el-tag>
          <el-tag v-else type="success">有货</el-tag>
        </div>
      </template>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-image
              :src="product.cover"
              :zoom-rate="1.2"
              :preview-src-list="product.cover"
              fit="contain"
              class="product-image"
          >
            <template #error>
              <div class="image-error">
                <el-icon><Picture /></el-icon>
                <span>图片加载失败</span>
              </div>
            </template>
          </el-image>
        </el-col>

        <!--选择件数-->
        <el-col :span="12">
          <div class="action-area">
              <el-input-number
                  v-model="quantity"
                  :min="1"
                  :max="product.stock"
                  :disabled="product.stock <= 0"
              />
            <span>总计：{{total}}</span>
          </div>
        </el-col>
        <div class="update-link">
          <el-button
              v-if="userRole === 'STAFF' || userStoreId === storeId"
              type="primary"
              @click = "updateProduct(product.id)"
          >
          修改商品信息
          </el-button>
        </div>
      </el-row>

      <!-- 商品描述 -->
      <el-tabs v-model="activeTab" class="product-desc">
        <el-tab-pane label="商品详情" name="detail">
          <div v-html="product.detail" class="detail-content"></div>
        </el-tab-pane>
        <el-tab-pane label="商品评分" name="review">
          <div v-html="product.rate" class="detail-content"></div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 加载状态 -->
    <el-skeleton v-else :rows="6" animated />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Picture } from '@element-plus/icons-vue'
import {getProductById, getStoreInfo} from "../../api/product.ts";

const route = useRoute()
const router = useRouter()

const userStoreId = Number(sessionStorage.getItem('storeId'))
const userRole = sessionStorage.getItem('role')


// 获取路由参数
const storeId = computed(() => Number(route.params.storeId))
const productId = computed(() => Number(route.params.productId))

// 商品数据状态
const product = ref({
  id: 1,
  name: '商品1',
  price:  100,
  stock: 50,
  storeId: 1,
  detail: '适用敏感肌',
  rate: 1,
  cover: 'https://img2.huashi6.com/images/resource/thumbnail/2024/10/12/23243_64372552420.jpg?imageMogr2/quality/75/interlace/1/thumbnail/!224x190r/gravity/North/crop/224x190/format/webp'
})
const storeInfo = ref({
  id: storeId.value,
  name: ''
})
const loading = ref(false)

const total = computed(() => {
  return quantity.value * product.value.price;
})
// UI状态
const activeTab = ref('detail')
const quantity = ref(1)

// 获取商品详情
const fetchProductDetail = async () => {
  try {
    loading.value = true
    // 这里替换为实际的API调用
    const response = await getProductById(productId.value)
    product.value = response.data

    // 获取店铺信息
    const storeResponse = await getStoreInfo(storeId.value)
    storeInfo.value = storeResponse.data
  } catch (error) {
    ElMessage.error('获取商品详情失败')
    router.push('/404')
  } finally {
    loading.value = false
  }
}

function updateProduct(id: number) {
  router.push({
    name: 'UpdateProductInfo',
    params: {
      id
    }
  })
}


//初始化数据
// onMounted(() => {
//   fetchProductDetail()
// })
</script>

<style scoped>
.product-detail-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.breadcrumb {
  margin-bottom: 20px;
}

.product-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.product-image {
  width: 100%;
  height: 400px;
  border: 1px solid #eee;
  margin-bottom: 10px;
}

.thumbnail-list {
  display: flex;
  gap: 10px;
}

.thumbnail {
  width: 60px;
  height: 60px;
  border: 1px solid #ddd;
  cursor: pointer;
}

.thumbnail.active {
  border-color: var(--el-color-primary);
}

.price {
  font-size: 24px;
  color: #f56c6c;
}

.current-price {
  font-weight: bold;
}

.original-price {
  font-size: 16px;
  color: #999;
  text-decoration: line-through;
  margin-left: 10px;
}

.specs {
  margin: 20px 0;
}

.action-area {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-top: 30px;
}

.detail-content {
  line-height: 1.8;
}

.detail-content img {
  max-width: 100%;
}

.image-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #999;
}
</style>