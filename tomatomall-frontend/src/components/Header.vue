<script setup lang="ts">
import { router } from '../router'
import { parseRole } from "../utils"
import { User, SwitchButton } from "@element-plus/icons-vue"

const role = sessionStorage.getItem('role')

function logout() {
  ElMessageBox.confirm(
      '即将退出登录，是否继续？',
      '操作确认',
      {
        confirmButtonText: '确认退出',
        cancelButtonText: '取消',
        type: "warning",
        center: true,
        customClass: 'confirm-dialog',
        buttonSize: 'large'
      }
  ).then(() => {
    sessionStorage.clear()
    router.push({ path: "/login" })
    ElMessage.success('已安全退出账户')
  })
}
</script>

<template>
  <el-header class="app-header">
    <div class="header-container">
      <div class="brand-section">
        <router-link to="/dashboard" class="brand-link">
          <h1 class="brand-title">
            <span class="logo-text">🛍️</span>
            番茄商城
          </h1>
        </router-link>
        <el-tag class="role-tag" effect="dark" round>
          {{ parseRole(role) }}模式
        </el-tag>
      </div>

      <nav class="navigation-section">
        <router-link to="/all-stores" custom v-slot="{ navigate }">
          <el-button
              class="nav-button"
              type="text"
              @click="navigate"
          >
            商店导航
          </el-button>
        </router-link>
        <router-link to="/advertisement" custom v-slot="{ navigate }">
          <el-button
              class="nav-button"
              type="text"
              @click="navigate"
          >
            广告
          </el-button>
        </router-link>
      </nav>

      <div class="user-section">
        <el-tooltip content="个人中心" placement="bottom">
          <router-link to="/dashboard">
            <el-icon class="user-icon"><User /></el-icon>
          </router-link>
        </el-tooltip>

        <el-tooltip content="退出登录" placement="bottom">
          <el-icon class="logout-icon" @click="logout">
            <SwitchButton />
          </el-icon>
        </el-tooltip>
      </div>
    </div>
  </el-header>
</template>

<style scoped>
.app-header {
  height: 64px;
  background: linear-gradient(135deg, #409eff 0%, #3375b9 100%);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.header-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  max-width: 2000px;
  margin: 0 auto;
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
  color: #fff;
  font-size: 1.5rem;
  font-weight: 600;
  letter-spacing: 0.5px;
  transition: opacity 0.3s;
}

.brand-title:hover {
  opacity: 0.9;
}

.logo-text {
  margin-right: 8px;
}

.role-tag {
  font-size: 0.85rem;
  padding: 4px 12px;
  border: 1px solid rgba(255,255,255,0.3);
}

.navigation-section {
  flex: 1;
  margin-left: 40px;
}

.nav-button {
  color: #fff !important;
  font-size: 1rem;
  padding: 0 16px;
  height: 64px;
  transition: all 0.3s;
}

.nav-button:hover {
  background: rgba(255,255,255,0.1);
  transform: translateY(-2px);
}

.user-section {
  display: flex;
  align-items: center;
  gap: 20px;
}

.user-icon,
.logout-icon {
  color: #fff;
  font-size: 24px;
  cursor: pointer;
  transition: all 0.3s;
}

.user-icon:hover {
  color: #c9e3ff;
  transform: scale(1.1);
}

.logout-icon:hover {
  color: #ff4d4f;
  transform: rotate(15deg);
}

.confirm-dialog {
  border-radius: 12px;

  .el-message-box__content {
    padding: 20px;
  }

  .el-message-box__btns {
    justify-content: center;
    padding: 16px;
  }
}

@media (max-width: 768px) {
  .header-container {
    padding: 0 12px;
  }

  .brand-title {
    font-size: 1.2rem;
  }

  .nav-button {
    padding: 0 8px;
    font-size: 0.9rem;
  }

  .user-section {
    gap: 12px;
  }
}
</style>
