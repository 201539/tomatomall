<template>
  <el-main class="create-product-container">
    <el-card>
      <h1>修改商品信息</h1>
      <el-form :model="newProductInfo">
        <el-form-item label="商品名称" required>
            <el-input v-model="newProductInfo.name" />
        </el-form-item>
        <el-form-item label="商品价格" required>
          <el-input-number v-model="newProductInfo.price" :min="0" placeholder="请输入商品价格" />
        </el-form-item>
        <el-form-item label="商品库存" required>
          <el-input-number v-model="newProductInfo.stock" :min="0" placeholder="请输入商品库存" />
        </el-form-item>
        <el-form-item label="商品详情" required>
          <el-input v-model="newProductInfo.detail" />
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
          <el-image v-if="newProductInfo.cover" :src="newProductInfo.cover" class="logo-preview" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleUpdateProduct">更新信息</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </el-main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { router } from '../../router'
import { ElMessage } from 'element-plus'
import {productInfoUpdate} from "../../api/product.ts";

const handleUploadSuccess = (response: any) => {
  newProductInfo.value.cover = response.url // 假设返回的 response 有一个 url 字段
}

const beforeUpload = (file: File) => {
  const isImage = file.type.startsWith('image/'); // 只允许图片格式
  if (!isImage) {
    ElMessage.error('上传图片只支持 JPG/PNG 格式!');
  }
  return isImage;
}
const newProductInfo = ref({
  id: 1,
  name: '商品1',
  price:  100,
  stock: 50,
  storeId: 1,
  detail: '适用敏感肌',
  rate: 1,
  description: '',
  cover: 'https://img2.huashi6.com/images/resource/thumbnail/2024/10/12/23243_64372552420.jpg?imageMogr2/quality/75/interlace/1/thumbnail/!224x190r/gravity/North/crop/224x190/format/webp'
})

const handleUpdateProduct = async () => {
  productInfoUpdate({
    name: newProductInfo.value.name,
    price: newProductInfo.value.price,
    stock: newProductInfo.value.stock,
    detail: newProductInfo.value.detail,
    cover: newProductInfo.value.cover,
    rate: newProductInfo.value.rate,
    id: newProductInfo.value.id,
    storeId: newProductInfo.value.storeId,
    description: newProductInfo.value.description,
  }).then(res => {
    if (res.data.code === '000') {
      ElMessage({
        customClass: 'customMessage',
        type: 'success',
        message: '更新成功！',
      })
      router.push({ path: 'AllStore' })
    } else if (res.data.code === '400') {
      ElMessage({
        customClass: 'customMessage',
        type: 'error',
        message: res.data.msg,
      })
      router.push({ path: 'AllStore' })
    }
  })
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
