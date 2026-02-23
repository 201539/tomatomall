<template>
  <div class="order-container">
    <!-- 订单列表 -->
    <el-card shadow="never" class="order-card">
      <div class="table-header">
        <h3>我的订单</h3>
        <el-button type="primary" @click="showCreateDialog" v-if="isBuyerView">
          <el-icon>
            <Plus />
          </el-icon>
          创建订单
        </el-button>
      </div>

      <el-table :data="orders" v-loading="loading" border stripe style="width: 100%">
        <el-table-column prop="id" label="订单号" width="120">
          <template #default="{ row }">
            <div class="book-info">
              <div class="book-title">{{ row.orderId }}</div>
              <!-- 这里可以添加更多书籍信息 -->
            </div>
          </template>
        </el-table-column>

        <el-table-column label="商品信息" min-width="200">
          <template #default="{ row }">
            <div class="book-info">
              <div class="book-title">二手书ID: {{ row.orderId }}</div>
              <!-- 这里可以添加更多书籍信息 -->
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="orderPrice" label="订单金额" width="120">
          <template #default="{ row }">
            <span class="price">¥{{ row.totalAmount }}</span>
          </template>
        </el-table-column>

        <el-table-column prop="status" label="订单状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ formatStatus(row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="orderDate" label="下单时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.orderDate) }}
          </template>
        </el-table-column>

        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="danger" @click="handleCancelOrder(row)"
              v-if="row.status === 'PENDING' && isBuyerView">
              取消订单
            </el-button>
            <span v-else>-</span>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination v-model:current-page="currentPage" v-model:page-size="pageSize" :total="total"
          :page-sizes="[10, 20, 50, 100]" layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange" @current-change="handlePageChange" />
      </div>
    </el-card>

    <!-- 创建订单对话框 -->
    <el-dialog v-model="createDialogVisible" title="创建订单" width="50%" @closed="resetForm">
      <el-form ref="orderForm" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="卖家ID" prop="sellerId">
          <el-input-number v-model="formData.sellerId" :min="1" controls-position="right" />
        </el-form-item>

        <el-form-item label="二手书ID" prop="usedBookId">
          <el-input-number v-model="formData.usedBookId" :min="1" controls-position="right" />
        </el-form-item>

        <el-form-item label="订单金额" prop="totalAmount">
          <el-input-number v-model="formData.totalAmount" :min="0.01" :precision="2" controls-position="right" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">创建</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getOrdersByBuyer,
  createOrder,
  cancelOrder
} from "../../api/tradeorder.ts"
import {
  userInfo
} from "../../api/user.ts"

interface TradeOrder {
  id: number
  buyerId: number
  sellerId: number
  usedBookId: number
  orderPrice: number
  orderDate: string
  status: string
}

interface OrderForm {
  userId: number
  sellerId: number
  usedBookId: number
  totalAmount: number
}

// 数据状态
const loading = ref(false)
const orders = ref<TradeOrder[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const createDialogVisible = ref(false)

// 表单数据
const formData = ref<OrderForm>({
  userId: 0,
  sellerId: 0,
  usedBookId: 0,
  totalAmount: 0
})

const orderForm = ref<FormInstance>()

const formRules: FormRules = {
  sellerId: [
    { required: true, message: '请输入卖家ID', trigger: 'blur' },
    { type: 'number', min: 1, message: '必须大于0', trigger: 'blur' }
  ],
  usedBookId: [
    { required: true, message: '请输入二手书ID', trigger: 'blur' },
    { type: 'number', min: 1, message: '必须大于0', trigger: 'blur' }
  ],
  orderPrice: [
    { required: true, message: '请输入订单金额', trigger: 'blur' },
    { type: 'number', min: 0.01, message: '必须大于0', trigger: 'blur' }
  ]
}

// 计算属性
const isBuyerView = computed(() => {
  // 根据实际业务逻辑判断是否是买家视图
  return true // 这里假设总是买家视图
})

// 生命周期钩子
onMounted(() => {
  fetchOrders()
})

// 获取订单列表
const fetchOrders = async () => {
  try {
    // 获取用户信息并提取 id
    const userRes = await userInfo()
    const buyerId = userRes.data?.data?.id // 正确获取 id

    if (!buyerId) {
      ElMessage.error('无法获取当前用户ID')
      return
    }

    const data = await getOrdersByBuyer(buyerId)

    console.log("data:", data.data.length);
    
    if (data.code == 200) {
      orders.value = data.data
      total.value = data.data.length
      ElMessage.success('获取订单列表成功')
    } else {
      ElMessage.error('获取订单列表失败')
    }
  } catch (error) {
    ElMessage.error('获取订单列表失败')
  } finally {
  }
}

// 显示创建对话框
const showCreateDialog = () => {
  createDialogVisible.value = true
}

// 重置表单
const resetForm = () => {
  formData.value = {
    userId: 0,
    sellerId: 0,
    usedBookId: 0,
    totalAmount: 0
  }
  orderForm.value?.resetFields()
}

// 提交表单
const submitForm = async () => {
  if (!orderForm.value) return

  try {
    await orderForm.value.validate()

    // 设置买家ID (当前用户)
    formData.value.userId = 1 // 这里应该是当前登录用户的ID

    const res = await createOrder(formData.value)
    console.log("res:", res.data);
    if (res.code != 200) {
      ElMessage.error('订单创建失败')
      return
    }
    ElMessage.success('订单创建成功')
    createDialogVisible.value = false
    fetchOrders()
  } catch (error) {
    console.error('创建订单失败:', error)
  }
}

// 取消订单
const handleCancelOrder = async (order: TradeOrder) => {
  try {
    await ElMessageBox.confirm('确定要取消此订单吗?', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await cancelOrder(order.id)
    ElMessage.success('订单已取消')
    fetchOrders()
  } catch (error) {
    // 用户取消操作
  }
}

// 分页处理
const handleSizeChange = (val: number) => {
  pageSize.value = val
  fetchOrders()
}

const handlePageChange = (val: number) => {
  currentPage.value = val
  fetchOrders()
}

// 格式化函数
const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleString()
}

const formatStatus = (status: string) => {
  const statusMap: Record<string, string> = {
    'PENDING': '待处理',
    'PAID': '已支付',
    'SHIPPED': '已发货',
    'COMPLETED': '已完成',
    'CANCELLED': '已取消'
  }
  return statusMap[status] || status
}

const getStatusTagType = (status: string) => {
  const typeMap: Record<string, string> = {
    'PENDING': 'warning',
    'PAID': '',
    'SHIPPED': 'info',
    'COMPLETED': 'success',
    'CANCELLED': 'danger'
  }
  return typeMap[status] || ''
}
</script>

<style scoped>
.order-container {
  padding: 20px;
}

.order-card {
  margin-bottom: 20px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.price {
  color: #F56C6C;
  font-weight: bold;
}

.book-info {
  line-height: 1.6;
}

.book-title {
  font-weight: bold;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>