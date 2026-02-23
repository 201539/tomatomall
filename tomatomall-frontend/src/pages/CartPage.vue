<template>
  <div>
    <template v-if="!cart || cart.items.length === 0">
      <el-empty :image="emptyImage" description="购物车是空的">
        <el-button type="primary" @click="navigate('/')">去购物</el-button>
      </el-empty>
    </template>

    <template v-else>
      <div style="margin-bottom: 24px; width: 100%; display: flex; align-items: center;">
        <el-button type="text" :icon="ArrowLeft" @click="navigate('/')">
          继续购物
        </el-button>
        <el-popconfirm
            title="确定要清空购物车吗？"
            @confirm="handleClearCart"
            confirm-button-text="确定"
            cancel-button-text="取消"
        >
          <template #reference>
            <el-button type="danger" :icon="Delete">清空购物车</el-button>
          </template>
        </el-popconfirm>
      </div>

      <el-card>
        <el-table
            :data="cart.items"
            row-key="id"
            :loading="loading"
            :header-cell-style="{ background: '#f5f7fa' }"
        >
          <el-table-column label="商品名称" prop="product.name">
            <template #default="{ row }">
              <el-space>
                <el-image
                    :src="row.product.image"
                    :alt="row.product.name"
                    style="width: 50px; height: 50px; object-fit: cover"
                />
                <span>{{ row.product.name }}</span>
              </el-space>
            </template>
          </el-table-column>

          <el-table-column label="单价" prop="product.price">
            <template #default="{ row }">
              ¥{{ row.product.price.toFixed(2) }}
            </template>
          </el-table-column>

          <el-table-column label="数量" prop="quantity">
            <template #default="{ row }">
              <el-input-number
                  v-model="row.quantity"
                  :min="1"
                  :max="row.product.stock"
                  @change="(value) => handleUpdateQuantity(row, value)"
              />
            </template>
          </el-table-column>

          <el-table-column label="小计">
            <template #default="{ row }">
              ¥{{ (row.product.price * row.quantity).toFixed(2) }}
            </template>
          </el-table-column>

          <el-table-column label="操作">
            <template #default="{ row }">
              <el-button
                  type="text"
                  style="color: var(--el-color-danger)"
                  :icon="Delete"
                  @click="() => handleRemoveItem(row.id)"
              >
                删除
              </el-button>
            </template>
          </el-table-column>

          <template #append>
            <div style="display: flex; justify-content: flex-end; padding: 16px; background: #f5f7fa">
              <div style="display: flex; align-items: center; gap: 20px">
                <h4 style="margin: 0">总计</h4>
                <h4 style="margin: 0; color: #ff4d4f">
                  ¥{{ cart.totalPrice.toFixed(2) }}
                </h4>
                <el-button type="primary" size="large" @click="handleCheckout">
                  去结算
                </el-button>
              </div>
            </div>
          </template>
        </el-table>
      </el-card>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted, h } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, Delete, ShoppingCart } from '@element-plus/icons-vue'
import { ElMessage, ElEmpty } from 'element-plus'
import { getCart, addToCart, updateCartItem, removeCartItem, clearCart } from '../api/cart'

const cart = ref(null)
const loading = ref(false)
const router = useRouter()

const emptyImage = h(ShoppingCart, { style: { fontSize: '64px', color: 'var(--el-text-color-secondary)' } })

const fetchCart = async () => {
  try {
    loading.value = true
    const response = await getCart()
    cart.value = response.data
  } catch (error) {
    ElMessage.error('获取购物车失败')
  } finally {
    loading.value = false
  }
}

const navigate = (path) => {
  router.push(path)
}

onMounted(() => {
  fetchCart()
})

const handleUpdateQuantity = async (item, quantity) => {
  try {
    await updateCartItem(item.id, quantity)
    ElMessage.success('更新数量成功')
    fetchCart()
  } catch (error) {
    ElMessage.error('更新数量失败')
  }
}

const handleRemoveItem = async (itemId) => {
  try {
    await removeCartItem(itemId)
    ElMessage.success('删除商品成功')
    fetchCart()
  } catch (error) {
    ElMessage.error('删除商品失败')
  }
}

const handleClearCart = async () => {
  try {
    await clearCart()
    ElMessage.success('清空购物车成功')
    fetchCart()
  } catch (error) {
    ElMessage.error('清空购物车失败')
  }
}

const handleCheckout = () => {
  if (!cart.value || cart.value.items.length === 0) {
    ElMessage.warning('购物车为空')
    return
  }
  navigate('/checkout')
}
</script>