<script setup lang="ts">
import { router } from '../../router'
import {parseRole, parseTime} from "../../utils"
import {UserFilled, Hide, View} from "@element-plus/icons-vue"
import {computed, ref} from 'vue'
import {userInfo, userInfoUpdate} from "../../api/user.ts";

const role = sessionStorage.getItem('role')
const displayInfoCard = ref(false)
const changeDisable = computed(() => {
  return !(hasConfirmPasswordInput.value && isPasswordIdentical.value)
})
const passwordInputVali = computed(() => {
  return(updateFormData.value.password.length > 5 && updateFormData.value.password != '')
})
const hasConfirmPasswordInput = computed(() => updateFormData.value.confirmPassword != '')
const showPassword = ref(false)
const isPasswordIdentical = computed(() => updateFormData.value.confirmPassword == updateFormData.value.password)

const userInfomation = ref({
  name: '',
  identity: sessionStorage.getItem('identity'),
  tel: '',
  address: '',
  regTime: '',
  password: '',
  storeId: undefined as number | undefined
})
const updateFormData = ref({
  name: '',
  address: '',
  password: '',
  confirmPassword: '',
})

getUserInfo()

function getUserInfo() {
  userInfo().then(res => {
    userInfomation.value.name = res.data.result.name
    userInfomation.value.tel = res.data.result.phone
    userInfomation.value.storeId = res.data.result.storeId
    userInfomation.value.address = res.data.result.address
    userInfomation.value.regTime = parseTime(res.data.result.createTime)
    userInfomation.value.password = res.data.result.password

  })
}

function updateInfo() {
  userInfoUpdate({
    name: updateFormData.value.name,
    password: undefined,
    confirmPassword: undefined,
    address: updateFormData.value.address,
  }).then(res => {
    if (res.data.code === '000') {
      ElMessage({
        customClass: 'customMessage',
        type: 'success',
        message: '更新成功！',
      })
    } else if (res.data.code === '400') {
      ElMessage({
        customClass: 'customMessage',
        type: 'error',
        message: res.data.msg,
      })
    }
  })
}

function updatePassword() {
  userInfoUpdate({
    name: undefined,
    password: updateFormData.value.password,
    confirmPassword: updateFormData.value.password,
    address: undefined
  }).then(res => {
    if (res.data.code === '000') {
      updateFormData.value.password = ''
      updateFormData.value.confirmPassword = ''
      ElMessageBox.alert(
          `请重新登录`,
          '修改成功',
          {
            customClass: "customDialog",
            confirmButtonText: '跳转到登录',
            type: "success",
            showClose: false,
            roundButton: true,
            center: true
          }).then(() => router.push({path: "/login"}))
    } else if (res.data.code === '400') {
      ElMessage({
        customClass: 'customMessage',
        type: 'error',
        message: res.data.msg,
      })
      updateFormData.value.password = ''
      updateFormData.value.confirmPassword = ''
    }
  })
}
</script>

<template>
  <el-card class="aside-card">
    <div class="avatar-area">
      <el-avatar :icon="UserFilled" :size="80">
      </el-avatar>
      <span class="avatar-text"> 欢迎您，{{ userInfomation.name }}</span>
    </div>

    <el-divider></el-divider>

    <el-descriptions
        :column="1"
        border
        title="个人信息"
    >
      <template #extra>
        <el-button type="primary"
                   @click="displayInfoCard = displayInfoCard === false;">
          <span v-if="displayInfoCard">修改密码</span>
          <span v-else>修改个人信息</span>
        </el-button>
      </template>

      <el-descriptions-item label="身份">
        <el-tag>{{ parseRole(role) }}</el-tag>
      </el-descriptions-item>

      <el-descriptions-item label="所属商店" v-if="role === 'STAFF'">
        {{ userInfomation.storeId }}
      </el-descriptions-item>

      <el-descriptions-item label="联系电话">
        {{ userInfomation.tel }}
      </el-descriptions-item>

      <el-descriptions-item label="地址" v-if="role === 'CUSTOMER' || role === 'STAFF'">
        {{ userInfomation.address }}
      </el-descriptions-item>

      <el-descriptions-item label="注册时间">
        {{ userInfomation.regTime }}
      </el-descriptions-item>
    </el-descriptions>

  </el-card>

  <el-card v-if="displayInfoCard" class="change-card">
    <template #header>
      <div class="card-header">
        <span>个人信息</span>
        <el-button @click="updateInfo">更新</el-button>
      </div>
    </template>

    <el-form>
      <el-form-item>
        <label for="name">昵称</label>
        <el-input type="text" id="name" v-model="updateFormData.name"/>
      </el-form-item>

      <el-form-item>
        <label for="phone">手机号</label>
        <el-input id="phone" v-model="userInfomation.tel" disabled/>
      </el-form-item>

      <el-form-item v-if="role === 'CUSTOMER' || role === 'STAFF'">
        <label for="address">收货地址</label>
        <el-input id="address" type="textarea"
                  rows="4"
                  v-model="updateFormData.address" placeholder="中华门"></el-input>
      </el-form-item>
    </el-form>
  </el-card>

  <el-card v-if="!displayInfoCard" class="change-card">
    <template #header>
      <div class="card-header">
        <span>修改密码</span>
        <el-button @click="updatePassword" :disabled="changeDisable">
          修改
        </el-button>
      </div>
    </template>

    <el-form>
      <el-form-item>
        <label v-if="updateFormData.password == ''" for="password" >密码</label>
        <label v-else-if="!passwordInputVali" for="password" class="error-warn">密码不足六位</label>
        <label v-else for="password" >密码</label>

        <el-input :type="showPassword ? 'text' : 'password'"
                  id="password" v-model="updateFormData.password"
                  :class="{'error-warn-input' :(!passwordInputVali && updateFormData.password != '')}"
                  placeholder="至少六位密码" required>
        <template #suffix>
          <el-icon
              class="password-toggle"
              @click="showPassword = !showPassword"
          ><component :is="showPassword ? Hide : View" /></el-icon>
        </template>
        </el-input>
      </el-form-item>
      <el-form-item>
        <label v-if="!hasConfirmPasswordInput" for="confirm_password">确认密码</label>
        <label v-else-if="!isPasswordIdentical" for="confirm_password" class="error-warn">密码不一致</label>
        <label v-else for="confirm_password">确认密码</label>

        <el-input :type="showPassword ? 'text' : 'password'"
                  id="confirm_password" v-model="updateFormData.confirmPassword"
                  :class="{'error-warn-input' :(hasConfirmPasswordInput && !isPasswordIdentical)}"
                  placeholder="•••••••••" required/>
      </el-form-item>
    </el-form>

  </el-card>
</template>

<style scoped>
.app-header {
  height: 64px;
  background: linear-gradient(135deg, #409eff 0%, #3375b9 100%);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.error-warn {
  color: red;
}

.error-warn-input {
  --el-input-focus-border-color: red;
}

.header-container {
  max-width: 1280px;
  height: 100%;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
}

.brand-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

.brand-link {
  text-decoration: none;
}

.brand-title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  letter-spacing: 1px;
  color: #fff;
  transition: all 0.3s ease;
}

.brand-accent {
  color: #ffec3d;
}

.role-tag {
  font-size: 12px;
  padding: 6px 12px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(4px);
}

.navigation-section {
  flex: 1;
  margin-left: 40px;
}

.change-card {

}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.nav-link {
  margin-right: 24px;
  text-decoration: none;
}

.nav-button {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.9) !important;
  padding: 8px 16px;
  transition: all 0.3s ease;
}

.nav-button:hover {
  color: #fff !important;
  transform: translateY(-2px);
}

.nav-active .nav-button {
  color: #fff !important;
  font-weight: 500;
  border-bottom: 2px solid #fff;
}

.user-section {
  display: flex;
  align-items: center;
  gap: 20px;
}

.user-icon,
.logout-icon {
  color: rgba(255, 255, 255, 0.9);
  cursor: pointer;
  transition: all 0.3s ease;
}

.icon-link {
  display: flex;
  align-items: center;
}

.icon-hover {
  color: #fff !important;
  transform: scale(1.1);
}

.password-toggle {
  color: #cbd5e0;
  cursor: pointer;
  transition: color 0.3s ease;

  &:hover {
    color: #667eea;
  }
}

.logout-icon:hover {
  color: #ff4d4f !important;
}

@media (max-width: 768px) {
  .header-container {
    padding: 0 16px;
  }

  .brand-title {
    font-size: 20px;
  }

  .navigation-section {
    margin-left: 20px;
  }

  .nav-link {
    margin-right: 12px;
  }

  .nav-button {
    font-size: 14px;
    padding: 6px 12px;
  }

  .user-section {
    gap: 12px;
  }
}
</style>
