<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { router } from '../../router'
import { userRegister } from "../../api/user"
import { getAllStores } from "../../api/store"
import { ElMessage } from 'element-plus'

// 响应式数据
const formData = ref({
  name: '',
  identity: '',
  tel: '',
  address: '',
  password: '',
  confirmPassword: '',
  storeId: undefined as number | undefined
})

const state = ref({
  stores: [] as { id: number; name: string }[],
  loading: false,
  submitLoading: false
})

// 数据获取
onMounted(async () => {
  try {
    state.value.loading = true
    const res = await getAllStores()
    state.value.stores = res.data
  } catch (error) {
    ElMessage.error('商店列表加载失败')
    console.error('Store load error:', error)
  } finally {
    state.value.loading = false
  }
})

// 验证逻辑
const validations = computed(() => ({
  telValid: /^1[3-9]\d{9}$/.test(formData.value.tel),
  passwordMatch: formData.value.password === formData.value.confirmPassword,
  passwordRequest: formData.value.password.length > 5,
  hasRequiredFields: {
    name: !!formData.value.name.trim(),
    tel: !!formData.value.tel,
    address: !!formData.value.address.trim(),
    identity: !!formData.value.identity,
    store: formData.value.identity === 'STAFF' ? !!formData.value.storeId : true
  }
}))

// 提交状态
const canSubmit = computed(() =>
    Object.values(validations.value.hasRequiredFields).every(Boolean) &&
    validations.value.telValid &&
    validations.value.passwordMatch
)

// 注册处理
const handleRegister = async () => {
  try {
    state.value.submitLoading = true
    const res = await userRegister({
      role: formData.value.identity,
      name: formData.value.name.trim(),
      phone: formData.value.tel,
      password: formData.value.password,
      address: formData.value.address.trim(),
      storeId: formData.value.storeId
    })

    if (res.data.code === '000') {
      ElMessage.success('注册成功，请登录')
      router.push('/login')
    } else {
      ElMessage.warning(res.data.msg || '注册请求异常')
    }
  } catch (error) {
    ElMessage.error('注册请求失败')
    console.error('Registration error:', error)
  } finally {
    state.value.submitLoading = false
  }
}
</script>

<template>
  <div class="auth-container">
    <div class="decorative-panel">
      <div class="branding">
        <h1>加入番茄商城</h1>
        <p>开启您的智慧零售之旅</p>
      </div>
      <img src="../../assets/notebook.svg" alt="注册插图" class="illustration">
    </div>

    <el-card class="registration-card">
      <h2 class="form-title">创建新账户</h2>

      <el-form label-position="top" @submit.prevent="handleRegister">
        <div class="form-grid">
          <!-- 基本信息列 -->
          <div class="form-column">
            <el-form-item label="显示名称" required>
              <el-input
                  v-model="formData.name"
                  placeholder="请输入您的昵称"
                  clearable
                  :class="{ 'input-error': formData.name && !validations.hasRequiredFields.name }"
              />
              <div v-if="formData.name && !validations.hasRequiredFields.name" class="error-hint">
                昵称不能仅为空格
              </div>
            </el-form-item>

            <el-form-item label="手机号码" required>
              <el-input
                  v-model="formData.tel"
                  placeholder="11位中国大陆手机号"
                  maxlength="11"
                  :class="{ 'input-error': formData.tel && !validations.telValid }"
              />
              <div v-if="formData.tel && !validations.telValid" class="error-hint">
                请输入有效的手机号码
              </div>
            </el-form-item>

            <el-form-item label="用户身份" required>
              <el-select
                  v-model="formData.identity"
                  placeholder="请选择您的身份"
                  class="full-width"
              >
                <el-option value="CUSTOMER" label="普通消费者" />
                <el-option value="STAFF" label="门店员工" />
                <el-option value="MANAGER" label="门店管理员" />
              </el-select>
            </el-form-item>
          </div>

          <!-- 附加信息列 -->
          <div class="form-column">
            <el-form-item label="联系地址" required>
              <el-input
                  v-model="formData.address"
                  placeholder="请输入详细地址"
                  :class="{ 'input-error': formData.address && !validations.hasRequiredFields.address }"
              />
              <div v-if="formData.address && !validations.hasRequiredFields.address" class="error-hint">
                地址不能仅为空格
              </div>
            </el-form-item>

            <el-form-item v-if="formData.identity === 'STAFF'" label="所属门店" required>
              <el-select
                  v-model="formData.storeId"
                  placeholder="选择关联门店"
                  :loading="state.loading"
                  filterable
                  class="full-width"
              >
                <el-option
                    v-for="store in state.stores"
                    :key="store.id"
                    :value="store.id"
                >
                  <div class="store-option">
                    <span class="store-name">{{ store.name }}</span>
                    <el-tag size="mini" effect="plain">#{{ store.id }}</el-tag>
                  </div>
                </el-option>
              </el-select>
            </el-form-item>

            <el-form-item label="登录密码" required>
              <el-input
                  v-model="formData.password"
                  type="password"
                  placeholder="至少6位密码"
                  show-password
              />
              <div v-if="formData.password && !validations.passwordRequest" class="error-hint">
                密码不足六位
              </div>
            </el-form-item>

            <el-form-item label="确认密码" required>
              <el-input
                  v-model="formData.confirmPassword"
                  type="password"
                  placeholder="再次输入密码"
                  :class="{ 'input-error': formData.confirmPassword && !validations.passwordMatch }"
              />
              <div v-if="formData.confirmPassword && !validations.passwordMatch" class="error-hint">
                两次输入的密码不一致
              </div>
            </el-form-item>
          </div>
        </div>

        <div class="form-actions">
          <el-button
              native-type="submit"
              type="primary"
              :loading="state.submitLoading"
              :disabled="!canSubmit"
              class="submit-btn"
          >
            立即注册
          </el-button>

          <router-link to="/login" class="auth-link">
            已有账户？立即登录
          </router-link>
        </div>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.auth-container {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  min-height: 100vh;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
}

.decorative-panel {
  padding: 4rem;
  background: linear-gradient(135deg, #3f87a6 0%, #2c3e50 100%);
  color: white;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.branding {
  margin-bottom: 3rem;
}

.branding h1 {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.branding p {
  opacity: 0.9;
  font-size: 1.1rem;
}

.illustration {
  max-width: 80%;
  margin: 2rem auto;
}

.registration-card {
  margin: 2rem;
  padding: 2rem 3rem;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
}

.form-title {
  text-align: center;
  margin-bottom: 2rem;
  color: #2c3e50;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  margin-bottom: 1.5rem;
}

.form-column {
  min-width: 300px;
}

.full-width {
  width: 100%;
}

.store-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.store-name {
  margin-right: 1rem;
}

.input-error :deep(.el-input__inner) {
  border-color: #ff4d4f;
}

.error-hint {
  color: #ff4d4f;
  font-size: 0.85rem;
  margin-top: 0.5rem;
}

.form-actions {
  text-align: center;
  margin-top: 2rem;
}

.submit-btn {
  width: 100%;
  height: 45px;
  font-size: 1.1rem;
  margin-bottom: 1.5rem;
}

.auth-link {
  color: #3f87a6;
  text-decoration: none;
  font-weight: 500;
}

.auth-link:hover {
  text-decoration: underline;
}

@media (max-width: 1200px) {
  .auth-container {
    grid-template-columns: 1fr;
  }

  .decorative-panel {
    display: none;
  }

  .registration-card {
    margin: 1rem;
    padding: 1.5rem;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
