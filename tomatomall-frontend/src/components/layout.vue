<template>
  <el-container style="min-height: 100vh">
    <el-header style="position: fixed; z-index: 1000; width: 100%; background: #fff; box-shadow: 0 2px 4px rgba(0,0,0,0.12)">
      <div style="display: flex; justify-content: space-between; align-items: center; height: 100%">
        <el-menu
            :default-active="activeIndex"
            mode="horizontal"
            :router="true"
            style="flex: 1; border-bottom: none"
        >
          <el-menu-item index="/" :route="{ path: '/' }">
            <template #title>
              <el-icon><HomeFilled /></el-icon>
              <span>首页</span>
            </template>
          </el-menu-item>
          <el-menu-item index="/cart" :route="{ path: '/cart' }">
            <template #title>
              <el-badge :value="cartItemCount" :max="99" class="badge-item">
                <el-icon><ShoppingCart /></el-icon>
                <span>购物车</span>
              </el-badge>
            </template>
          </el-menu-item>
        </el-menu>

        <div>
          <el-button type="text">
            <el-icon><User /></el-icon>
            <span>登录</span>
          </el-button>
        </div>
      </div>
    </el-header>

    <el-main style="padding: 88px 24px 24px; background: #f0f2f5">
      <div style="background: #fff; padding: 24px; min-height: calc(100vh - 112px)">
        <slot></slot>
      </div>
    </el-main>
  </el-container>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { HomeFilled, ShoppingCart, User } from '@element-plus/icons-vue'
import { getCart } from '../api/cart'

const route = useRoute()
const cart = ref(null)
const activeIndex = ref(route.path)

const fetchCart = async () => {
  try {
    const response = await getCart()
    cart.value = response.data
  } catch (error) {
    console.error('获取购物车失败')
  }
}

// Watch route changes to update active menu item
watch(() => route.path, (newPath) => {
  activeIndex.value = newPath
  fetchCart()
}, { immediate: true })

const cartItemCount = computed(() => {
  return cart.value?.items.reduce((total, item) => total + item.quantity, 0) || 0
})
</script>

<style scoped>
.badge-item :deep(.el-badge__content) {
  top: 12px;
  right: 20px;
}
</style>