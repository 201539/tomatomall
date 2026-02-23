<script setup lang="ts">
import { ElForm, ElFormItem, ElMessage, ElLoading } from "element-plus"
import { ref, computed } from 'vue'
import { router } from '../../router'
import { userInfo, userLogin } from "../../api/user.ts"
import { validateMobile } from '../../utils/validators'
import {Hide, View} from "@element-plus/icons-vue";

const loginForm = ref({
  tel: '',
  password: ''
})

const loading = ref(false)
const showPassword = ref(false)
const rememberMe = ref(false)

const rules = {
  tel: [
    { required: true, message: '请输入手机号码', trigger: 'blur' },
    { validator: validateMobile, trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少6位', trigger: 'blur' }
  ]
}

const handleLogin = async () => {
  const loadingInstance = ElLoading.service({
    lock: true,
    text: '登录中...',
    background: 'rgba(0, 0, 0, 0.7)'
  })

  try {
    const res = await userLogin({
      phone: loginForm.value.tel,
      password: loginForm.value.password
    })

    if (res.data.code === '000') {
      ElMessage.success({ message: '欢迎回来！', showClose: true })
      sessionStorage.setItem('token', res.data.result)

      const userRes = await userInfo()
      sessionStorage.setItem('name', userRes.data.result.name)
      sessionStorage.setItem('role', userRes.data.result.role)

      router.push({ path: "/dashboard" })
    } else {
      ElMessage.error(res.data.msg || '登录失败')
    }
  } catch (error) {
    ElMessage.error('网络请求异常')
  } finally {
    loadingInstance.close()
  }
}
</script>

<template>
  <div class="auth-container">
    <transition name="slide-fade" mode="out-in">
      <el-card class="login-card">
        <div class="card-header">
          <h1 class="brand-title">番茄商城</h1>
          <p class="welcome-text">欢迎回来，请登录您的账户</p>
        </div>

        <el-form
            :model="loginForm"
            :rules="rules"
            @submit.prevent="handleLogin"
            class="login-form"
        >
          <el-form-item prop="tel">
            <el-input
                v-model="loginForm.tel"
                placeholder="手机号码"
                prefix-icon="el-icon-user"
                clearable
            />
          </el-form-item>

          <el-form-item prop="password">
            <el-input
                v-model="loginForm.password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="登录密码"
                prefix-icon="el-icon-lock"
                clearable
            >
              <template #suffix>
                <el-icon
                    class="password-toggle"
                    @click="showPassword = !showPassword"
                ><component :is="showPassword ? Hide : View" /></el-icon>
              </template>
            </el-input>
          </el-form-item>

          <div class="form-options">
            <el-checkbox v-model="rememberMe">记住我</el-checkbox>
            <router-link to="/forgot-password" class="forgot-link">
              忘记密码?
            </router-link>
          </div>

          <el-button
              native-type="submit"
              type="primary"
              class="login-btn"
              :loading="loading"
          >
            立即登录
          </el-button>

          <div class="register-link">
            新用户?
            <router-link to="/register" class="link-highlight">
              立即注册
            </router-link>
          </div>
        </el-form>
      </el-card>
    </transition>
  </div>
</template>

<style scoped>
.auth-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.login-card {
  width: 100%;
  max-width: 440px;
  border-radius: 12px;
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
}

.card-header {
  text-align: center;
  padding: 2rem 0;
}

.brand-title {
  font-size: 2.2rem;
  color: #2d3748;
  margin-bottom: 0.5rem;
  font-weight: 600;
}

.welcome-text {
  color: #718096;
  margin-bottom: 2rem;
}

.login-form {
  padding: 0 2rem 2rem;
}

.password-toggle {
  color: #cbd5e0;
  cursor: pointer;
  transition: color 0.3s ease;

  &:hover {
    color: #667eea;
  }
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 1.5rem 0;
}

.forgot-link {
  color: #718096;
  transition: color 0.3s ease;

  &:hover {
    color: #667eea;
  }
}

.login-btn {
  width: 100%;
  height: 48px;
  font-size: 1rem;
  letter-spacing: 1px;
  margin-bottom: 1.5rem;
}

.register-link {
  text-align: center;
  color: #718096;
}

.link-highlight {
  color: #667eea;
  font-weight: 500;
  transition: color 0.3s ease;

  &:hover {
    color: #764ba2;
  }
}

.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}

.slide-fade-leave-active {
  transition: all 0.3s cubic-bezier(1, 0.5, 0.8, 1);
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateY(20px);
  opacity: 0;
}

:deep(.el-input__inner) {
  height: 48px;
  border-radius: 8px;
}

:deep(.el-checkbox__label) {
  color: #718096;
}
</style>
