<template>
  <div>
    <div style="margin-bottom: 24px; width: 100%; display: flex; align-items: center;">
      <el-button
          type="text"
          :icon="ArrowLeft"
          @click="navigate('/cart')"
      >
        返回购物车
      </el-button>
    </div>

    <el-steps
        :active="currentStep"
        style="margin-bottom: 24px"
    >
      <el-step
          title="确认订单"
          :icon="ShoppingCart"
      />
      <el-step
          title="支付"
          :icon="ShoppingCart"
      />
      <el-step
          title="完成"
          :icon="ShoppingCart"
      />
    </el-steps>

    <el-card v-loading="loading">
      <template v-if="currentStep === 0">
        <h4>订单信息</h4>
        <el-row :gutter="16">
          <el-col
              v-for="item in cart?.items"
              :key="item.id"
              :span="24"
          >
            <el-card size="small">
              <el-space>
                <el-image
                    :src="item.product.image"
                    :alt="item.product.name"
                    style="width: 64px; height: 64px; object-fit: cover"
                />
                <div>
                  <div>{{ item.product.name }}</div>
                  <div>
                    <el-text type="info">
                      单价: ¥{{ item.product.price.toFixed(2) }}
                    </el-text>
                  </div>
                  <div>
                    <el-text type="info">
                      数量: {{ item.quantity }}
                    </el-text>
                  </div>
                </div>
              </el-space>
            </el-card>
          </el-col>
        </el-row>
        <div style="margin-top: 24px; text-align: right">
          <el-text strong style="font-size: 16px">
            商品总数: {{ cart?.items.length }}
          </el-text>
          <br />
          <el-text strong style="font-size: 20px; color: #ff4d4f">
            总金额: ¥{{ cart?.totalPrice.toFixed(2) }}
          </el-text>
        </div>
        <div style="margin-top: 24px; text-align: right">
          <el-button @click="navigate('/cart')">返回购物车</el-button>
          <el-button
              type="primary"
              @click="handleCreateOrder"
              style="margin-left: 16px"
          >
            提交订单
          </el-button>
        </div>
      </template>

      <template v-if="currentStep === 1">
        <div>
          <h4>支付</h4>
          <div style="margin-bottom: 24px">
            <el-text strong>订单号: {{ orderId }}</el-text>
            <br />
            <el-text strong style="font-size: 20px; color: #ff4d4f">
              支付金额: ¥{{ cart?.totalPrice.toFixed(2) }}
            </el-text>
          </div>
          <div style="text-align: right">
            <el-button @click="currentStep = 0">返回</el-button>
            <el-button
                type="primary"
                @click="handlePay"
                style="margin-left: 16px"
            >
              去支付
            </el-button>
          </div>
        </div>
      </template>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, ShoppingCart } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { getCart } from '../api/cart'
import { createOrder, payOrder } from '../api/order'

const cart = ref(null)
const loading = ref(false)
const currentStep = ref(0)
const orderId = ref(null)
const router = useRouter()

const fetchCart = async () => {
  try {
    loading.value = true
    const response = await getCart()
    cart.value = response.data
  } catch (error) {
    ElMessage.error('获取购物车失败')
    navigate('/cart')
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

const handleCreateOrder = async () => {
  if (!cart.value) return

  try {
    loading.value = true
    const response = await createOrder(cart.value.id)
    orderId.value = response.data.orderId
    currentStep.value = 1
    ElMessage.success('订单创建成功')
  } catch (error) {
    ElMessage.error('订单创建失败')
  } finally {
    loading.value = false
  }
}

const handlePay = async () => {
  if (!orderId.value) return

  try {
    loading.value = true
    const response = await payOrder(orderId.value, 'alipay')
    // 跳转到支付宝支付页面
    window.location.href = response.data.paymentUrl
  } catch (error) {
    ElMessage.error('支付失败')
  } finally {
    loading.value = false
  }
}
</script>