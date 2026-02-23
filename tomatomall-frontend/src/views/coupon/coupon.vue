<template>
  <div class="coupon-container">
    <!-- 优惠券列表 -->
    <el-card shadow="never" class="coupon-card">
      <div class="table-header">
        <h3>我的优惠券</h3>
        <el-button
            type="primary"
            @click="showCreateDialog"
            v-if="isAdminView"
        >
          <el-icon><Plus /></el-icon>
          创建优惠券
        </el-button>
      </div>

      <el-tabs v-model="activeTab" class="coupon-tabs">
        <el-tab-pane label="可用优惠券" name="available">
          <el-table
              :data="availableCoupons"
              v-loading="loading"
              border
              stripe
              style="width: 100%"
              empty-text="暂无可用优惠券"
          >
            <el-table-column prop="code" label="优惠券码" width="180" />

            <el-table-column label="优惠金额" width="120">
              <template #default="{ row }">
                <span class="discount-amount">¥{{ row.discountAmount.toFixed(2) }}</span>
              </template>
            </el-table-column>

            <el-table-column label="使用门槛" width="150">
              <template #default="{ row }">
                {{ row.minPurchaseAmount ? `满${row.minPurchaseAmount}元` : '无门槛' }}
              </template>
            </el-table-column>

            <el-table-column label="有效期" width="220">
              <template #default="{ row }">
                <div v-if="row.validFrom && row.validTo">
                  {{ formatDate(row.validFrom) }} 至 {{ formatDate(row.validTo) }}
                </div>
                <div v-else>长期有效</div>
              </template>
            </el-table-column>

            <el-table-column label="操作" width="120">
              <template #default="{ row }">
                <el-button
                    size="small"
                    @click="validateCoupon(row)"
                    :disabled="!isCouponValid(row)"
                >
                  验证
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="已使用/过期" name="inactive">
          <el-table
              :data="inactiveCoupons"
              v-loading="loading"
              border
              stripe
              style="width: 100%"
              empty-text="无已使用或过期优惠券"
          >
            <el-table-column prop="code" label="优惠券码" width="180" />

            <el-table-column label="优惠金额" width="120">
              <template #default="{ row }">
                <span class="discount-amount">¥{{ row.discountAmount.toFixed(2) }}</span>
              </template>
            </el-table-column>

            <el-table-column prop="status" label="状态" width="120">
              <template #default="{ row }">
                <el-tag :type="getStatusTagType(row.status)">
                  {{ formatStatus(row.status) }}
                </el-tag>
              </template>
            </el-table-column>

            <el-table-column label="有效期" width="220">
              <template #default="{ row }">
                <div v-if="row.validFrom && row.validTo">
                  {{ formatDate(row.validFrom) }} 至 {{ formatDate(row.validTo) }}
                </div>
                <div v-else>长期有效</div>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 创建优惠券对话框 -->
    <el-dialog
        v-model="createDialogVisible"
        title="创建优惠券"
        width="50%"
        @closed="resetForm"
    >
      <el-form
          ref="couponForm"
          :model="formData"
          :rules="formRules"
          label-width="100px"
      >
        <el-form-item label="优惠券码" prop="code">
          <el-input v-model="formData.code" placeholder="请输入优惠券码" />
        </el-form-item>

        <el-form-item label="优惠金额" prop="discountAmount">
          <el-input-number
              v-model="formData.discountAmount"
              :min="0.01"
              :precision="2"
              controls-position="right"
          />
        </el-form-item>

        <el-form-item label="使用门槛">
          <el-input-number
              v-model="formData.minPurchaseAmount"
              :min="0"
              :precision="2"
              controls-position="right"
              placeholder="不填表示无门槛"
          />
        </el-form-item>

        <el-form-item label="有效期">
          <el-date-picker
              v-model="validDateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item label="指定用户">
          <el-input-number
              v-model="formData.userId"
              :min="1"
              controls-position="right"
              placeholder="不填表示通用优惠券"
          />
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <el-select v-model="formData.status" placeholder="请选择状态">
            <el-option label="可用" value="ACTIVE" />
            <el-option label="不可用" value="INACTIVE" />
          </el-select>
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
import { ref, computed, onMounted } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getAvailableCoupons,
  createCoupon,
  validateCoupon
} from "../../api/coupon"

interface Coupon {
  id: number
  code: string
  discountAmount: number
  minPurchaseAmount?: number
  validFrom?: string
  validTo?: string
  userId?: number
  status: string
}

interface CouponForm {
  code: string
  discountAmount: number
  minPurchaseAmount?: number
  validFrom?: string
  validTo?: string
  userId?: number
  status: string
}
const mockCoupons: Coupon[] = [
  {
    id: 1,
    code: 'COUPON10',
    discountAmount: 10,
    minPurchaseAmount: 50,
    validFrom: '2024-03-01',
    validTo: '2024-06-01',
    status: 'ACTIVE'
  },
  {
    id: 2,
    code: 'COUPON20',
    discountAmount: 20,
    minPurchaseAmount: 100,
    validFrom: '2024-04-01',
    validTo: '2024-07-01',
    status: 'ACTIVE'
  },
  {
    id: 3,
    code: 'EXPIRED10',
    discountAmount: 10,
    minPurchaseAmount: 0,
    validFrom: '2023-01-01',
    validTo: '2023-12-31',
    status: 'EXPIRED'
  },
  {
    id: 4,
    code: 'USED20',
    discountAmount: 20,
    minPurchaseAmount: 50,
    validFrom: '2024-01-01',
    validTo: '2024-12-31',
    status: 'USED'
  }
];

// 数据状态
const loading = ref(false)
const coupons = ref<Coupon[]>([])
const activeTab = ref('available')
const createDialogVisible = ref(false)
const validDateRange = ref<string[]>([])

// 表单数据
const formData = ref<CouponForm>({
  code: '',
  discountAmount: 0,
  status: 'ACTIVE'
})

const couponForm = ref<FormInstance>()

const formRules: FormRules = {
  code: [
    { required: true, message: '请输入优惠券码', trigger: 'blur' },
    { min: 4, max: 20, message: '长度在4到20个字符', trigger: 'blur' }
  ],
  discountAmount: [
    { required: true, message: '请输入优惠金额', trigger: 'blur' },
    { type: 'number', min: 0.01, message: '必须大于0', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' }
  ]
}

// 计算属性
const isAdminView = computed(() => {
  // 根据实际业务逻辑判断是否是管理员视图
  return true // 这里假设是管理员视图
})

const availableCoupons = computed(() => {
  return coupons.value.filter(coupon => coupon.status === 'ACTIVE')
})

const inactiveCoupons = computed(() => {
  return coupons.value.filter(coupon => coupon.status !== 'ACTIVE')
})

// 生命周期钩子
onMounted(() => {
  fetchCoupons()
})

// 获取优惠券列表
const fetchCoupons = async () => {
  try {
    coupons.value = mockCoupons;
  } catch (error) {
    console.error('获取优惠券列表失败:', error)
    ElMessage.error('获取优惠券列表失败')
  } finally {
    loading.value = false
  }
}

// 验证优惠券
const validateCoupon = async (coupon: Coupon) => {
  try {
    const orderAmount = 100 // 这里应该是当前订单金额
    const userId = 1 // 这里应该是当前登录用户的ID

    const isValid = await validateCoupon(coupon.code, userId, orderAmount)

    if (isValid) {
      ElMessage.success('优惠券验证通过，可以使用')
    } else {
      ElMessage.warning('优惠券不满足使用条件')
    }
  } catch (error) {
    console.error('验证优惠券失败:', error)
    ElMessage.error('验证优惠券失败')
  }
}

// 检查优惠券是否有效
const isCouponValid = (coupon: Coupon) => {
  if (coupon.status !== 'ACTIVE') return false

  const now = new Date()
  if (coupon.validFrom && new Date(coupon.validFrom) > now) return false
  if (coupon.validTo && new Date(coupon.validTo) < now) return false

  return true
}

// 显示创建对话框
const showCreateDialog = () => {
  createDialogVisible.value = true
}

// 重置表单
const resetForm = () => {
  formData.value = {
    code: '',
    discountAmount: 0,
    status: 'ACTIVE'
  }
  validDateRange.value = []
  couponForm.value?.resetFields()
}

// 提交表单
const submitForm = async () => {
  if (!couponForm.value) return

  try {
    await couponForm.value.validate()

    // 处理日期范围
    if (validDateRange.value && validDateRange.value.length === 2) {
      formData.value.validFrom = validDateRange.value[0]
      formData.value.validTo = validDateRange.value[1]
    }

    await createCoupon(formData.value)
    ElMessage.success('优惠券创建成功')
    createDialogVisible.value = false
    fetchCoupons()
  } catch (error) {
    console.error('创建优惠券失败:', error)
  }
}

// 格式化函数
const formatDate = (dateStr?: string) => {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString()
}

const formatStatus = (status: string) => {
  const statusMap: Record<string, string> = {
    'ACTIVE': '可用',
    'INACTIVE': '不可用',
    'USED': '已使用',
    'EXPIRED': '已过期'
  }
  return statusMap[status] || status
}

const getStatusTagType = (status: string) => {
  const typeMap: Record<string, string> = {
    'ACTIVE': 'success',
    'INACTIVE': 'info',
    'USED': 'warning',
    'EXPIRED': 'danger'
  }
  return typeMap[status] || ''
}
</script>

<style scoped>
.coupon-container {
  padding: 20px;
}

.coupon-card {
  margin-bottom: 20px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.discount-amount {
  color: #f56c6c;
  font-weight: bold;
}

.coupon-tabs {
  margin-top: 10px;
}

:deep(.el-tabs__content) {
  padding: 15px 0;
}
</style>