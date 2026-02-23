<template>
  <el-main class="create-store-container">
    <el-card>
      <h1>创建新商店</h1>
      <el-form :model="form">
        <el-form-item label="商店名称" required>
          <el-input v-model="form.name" placeholder="请输入商店名称" />
        </el-form-item>
        <el-form-item label="商店描述" required>
          <el-input v-model="form.description" placeholder="请输入商店描述" />
        </el-form-item>
        <el-form-item label="商店Logo" required>
          <el-upload>

          <el-button>上传商店Logo</el-button>
          </el-upload>
          <el-image v-if="form.logoUrl" :src="form.logoUrl" class="logo-preview" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleCreateStore">立即创建</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </el-main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { router } from '../../router'
import { ElMessage } from 'element-plus'

const form = ref({
  name: '',
  description: '',
  logoUrl: ''
})

const handleUploadSuccess = (response: any) => {
  form.value.logoUrl = response.url  // 假设返回的 response 有一个 url 字段
}

const handleCreateStore = async () => {
  try {
    const result = await createStoreAPI(form.value)
    if (result.code === '000') {
      ElMessage.success('商店创建成功！')
      router.push('/all-stores')
    } else {
      ElMessage.error(result.msg)
    }
  } catch (error) {
    ElMessage.error('创建商店失败，请稍后重试')
  }
}
</script>

<style scoped>
.create-store-container {
  max-width: 600px;
  margin: 30px auto;
  padding: 20px;
}

.logo-preview {
  margin-top: 20px;
  width: 100px;
  height: 100px;
  border-radius: 8px;
  object-fit: cover;
}
</style>
