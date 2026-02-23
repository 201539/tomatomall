<template>
  <el-main class="create-product-container">
    <el-card>
      <h1>创建新商品</h1>
      <el-form :model="form">
        <el-form-item label="商品名称" required>
          <el-input v-model="form.name" placeholder="请输入商品名称" />
        </el-form-item>
        <el-form-item label="商品价格" required>
          <el-input-number v-model="form.price" :min="0" placeholder="请输入商品价格" />
        </el-form-item>
        <el-form-item label="商品库存" required>
          <el-input-number v-model="form.stock" :min="0" placeholder="请输入商品库存" />
        </el-form-item>
        <el-form-item label="商品图片" required>
          <el-upload
              action=""
              list-type="picture"
              :on-success="handleUploadSuccess"
              :show-file-list="false"
              :before-upload="beforeUpload"
          >
            <el-button>上传商品图片</el-button>
          </el-upload>
          <el-image v-if="form.logoUrl" :src="form.logoUrl" class="logo-preview" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleCreateProduct">立即创建</el-button>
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
  price: 0,
  stock: 0,
  logoUrl: ''
})

const handleUploadSuccess = (response: any) => {
  form.value.logoUrl = response.url // 假设返回的 response 有一个 url 字段
}

const beforeUpload = (file: File) => {
  const isImage = file.type.startsWith('image/'); // 只允许图片格式
  if (!isImage) {
    ElMessage.error('上传图片只支持 JPG/PNG 格式!');
  }
  return isImage;
}

const handleCreateProduct = async () => {
  try {
    const result = await createProductAPI(form.value)
    if (result.code === '000') {
      ElMessage.success('商品创建成功！')
      router.push(`/stores/${form.value.storeId}`)
    } else {
      ElMessage.error(result.msg)
    }
  } catch (error) {
    ElMessage.error('创建商品失败，请稍后重试')
  }
}
</script>

<style scoped>
.create-product-container {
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

.el-card {
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.el-form-item {
  margin-bottom: 15px;
}
</style>
