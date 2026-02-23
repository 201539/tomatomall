<template>
  <div>
    <el-button
        type="text"
        :icon="ArrowLeft"
        @click="router.go(-1)"
        style="margin-bottom: 16px"
    >
      返回
    </el-button>

    <el-card v-loading="loading">
      <el-row :gutter="32">
        <el-col :xs="24" :md="12">
          <el-image
              :src="product?.image"
              :alt="product?.name"
              style="width: 100%; max-height: 400px; object-fit: cover"
              fit="cover"
          />
        </el-col>
        <el-col :xs="24" :md="12">
          <h2 style="margin-top: 0">{{ product?.name }}</h2>
          <p style="font-size: 24px; color: #ff4d4f; margin-bottom: 16px">
            ¥{{ product?.price.toFixed(2) }}
          </p>
          <p style="color: #999; margin-bottom: 16px">
            库存: {{ product?.stock }}
          </p>
          <p>{{ product?.description }}</p>
          <el-space style="margin-top: 24px">
            <el-input-number
                v-model="quantity"
                :min="1"
                :max="product?.stock"
            />
            <el-button
                type="primary"
                :icon="ShoppingCart"
                @click="handleAddToCart"
            >
              加入购物车
            </el-button>
          </el-space>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ArrowLeft, ShoppingCart } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { getProductDetail } from '../api/product'
import { addToCart } from '../api/cart'

const product = ref(null)
const loading = ref(false)
const quantity = ref(1)
const router = useRouter()
const route = useRoute()

const fetchProduct = async () => {
  if (!route.params.id) return

  try {
    loading.value = true
    const response = await getProductDetail(route.params.id)
    product.value = response.data
  } catch (error) {
    ElMessage.error('获取商品详情失败')
    router.push('/')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchProduct()
})

const handleAddToCart = async () => {
  if (!product.value) return

  try {
    await addToCart(product.value.id, quantity.value)
    ElMessage.success('添加购物车成功')
  } catch (error) {
    ElMessage.error('添加购物车失败')
  }
}
</script>