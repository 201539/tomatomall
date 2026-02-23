<template>
  <div>
    <el-space direction="vertical" size="large" style="margin-bottom: 24px; width: 100%">
      <el-input
          placeholder="搜索商品"
          clearable
          v-model="keywordInput"
          @keyup.enter="handleSearch"
          @clear="handleSearch"
          style="width: 400px"
      >
        <template #append>
          <el-button :icon="Search" @click="handleSearch" />
        </template>
      </el-input>

      <el-select
          placeholder="选择分类"
          clearable
          style="width: 200px"
          v-model="category"
          @change="fetchProducts"
      >
        <el-option label="水果" value="fruit" />
        <el-option label="蔬菜" value="vegetable" />
        <el-option label="肉类" value="meat" />
      </el-select>
    </el-space>

    <el-row :gutter="16">
      <el-col
          v-for="product in products"
          :key="product.id"
          :xs="24"
          :sm="12"
          :md="8"
          :lg="6"
          style="margin-bottom: 16px"
      >
        <el-card
            shadow="hover"
            :body-style="{ padding: '14px' }"
            @click="navigate(`/product/${product.id}`)"
        >
          <el-image
              :src="product.image"
              :alt="product.name"
              style="width: 100%; height: 200px; margin-bottom: 12px"
              fit="cover"
          />

          <div style="margin-bottom: 8px; font-weight: bold">{{ product.name }}</div>

          <div style="color: #ff4d4f; font-size: 18px; margin-bottom: 8px">
            ¥{{ product.price.toFixed(2) }}
          </div>

          <div style="color: #999; margin-bottom: 12px">
            库存: {{ product.stock }}
          </div>

          <el-button
              type="primary"
              :icon="ShoppingCart"
              @click.stop="handleAddToCart(product.id)"
          >
            加入购物车
          </el-button>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Search, ShoppingCart } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { getProductList } from '../api/product'
import { addToCart } from '../api/cart'

const router = useRouter()

const products = ref([])
const loading = ref(false)
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(12)
const category = ref('')
const keyword = ref('')
const keywordInput = ref('')

const fetchProducts = async () => {
  try {
    loading.value = true
    const response = await getProductList({
      page: currentPage.value,
      pageSize: pageSize.value,
      category: category.value,
      keyword: keyword.value
    })
    products.value = response.data.items
    total.value = response.data.total
  } catch (error) {
    ElMessage.error('获取商品列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  keyword.value = keywordInput.value
}

const handleAddToCart = async (productId) => {
  try {
    await addToCart(productId, 1)
    ElMessage.success('添加购物车成功')
  } catch (error) {
    ElMessage.error('添加购物车失败')
  }
}

const navigate = (path) => {
  router.push(path)
}

// Watch for changes in filters
watch([currentPage, pageSize, category, keyword], () => {
  fetchProducts()
}, { immediate: true })
</script>