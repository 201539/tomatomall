<template>
  <div class="advertisement-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>广告管理</span>
          <el-button type="primary" @click="showCreateDialog">新增广告</el-button>
        </div>
      </template>

      <!-- 广告列表 -->
      <el-table :data="advertisements" v-loading="loading">
        <el-table-column prop="title" label="广告标题" width="200" />
        <el-table-column prop="content" label="广告内容" />
        <el-table-column label="广告图片" width="180">
          <template #default="{ row }">
            <el-image
                style="width: 150px; height: 80px"
                :src="row.imgUrl"
                :preview-src-list="[row.imgUrl]"
                fit="cover"
                hide-on-click-modal
            />
          </template>
        </el-table-column>
        <el-table-column prop="productId" label="关联商品ID" width="120" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="navigateToProduct(row.productId)">查看商品</el-button>
            <el-button
                size="small"
                type="danger"
                @click="handleDelete(row.id)"
            >删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 创建/编辑广告对话框 -->
    <el-dialog
        v-model="dialogVisible"
        :title="isEditMode ? '编辑广告' : '新增广告'"
        width="50%"
    >
      <el-form :model="form" label-width="100px">
        <el-form-item label="广告标题" required>
          <el-input v-model="form.title" placeholder="请输入广告标题" />
        </el-form-item>
        <el-form-item label="广告内容" required>
          <el-input
              v-model="form.content"
              type="textarea"
              :rows="3"
              placeholder="请输入广告内容"
          />
        </el-form-item>
        <el-form-item label="图片URL" required>
          <el-input v-model="form.imgUrl" placeholder="请输入图片URL" />
        </el-form-item>
        <el-form-item label="关联商品ID" required>
          <el-input
              v-model="form.productId"
              placeholder="请输入商品ID"
              type="number"
              min="1"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const loading = ref(false)
const advertisements = ref([])
const dialogVisible = ref(false)
const isEditMode = ref(false)
const currentAdId = ref(null)

const form = ref({
  title: '',
  content: '',
  imgUrl: '',
  productId: ''
})

// 获取广告列表
const fetchAdvertisements = async () => {
  try {
    loading.value = true
    const response = await fetch('/api/advertisements')
    const data = await response.json()
    if (data.code === 200) {
      advertisements.value = data.data
    } else {
      ElMessage.error(data.msg || '获取广告列表失败')
    }
  } catch (error) {
    ElMessage.error('网络请求失败')
  } finally {
    loading.value = false
  }
}

// 跳转到商品详情
const navigateToProduct = (productId) => {
  router.push(`/product/${productId}`)
}

// 显示创建对话框
const showCreateDialog = () => {
  resetForm()
  isEditMode.value = false
  dialogVisible.value = true
}

// 提交表单
const submitForm = async () => {
  if (!form.value.title || !form.value.content || !form.value.imgUrl || !form.value.productId) {
    ElMessage.warning('请填写完整信息')
    return
  }

  try {
    const url = isEditMode.value
        ? `/api/advertisements/${currentAdId.value}`
        : '/api/advertisements'
    const method = isEditMode.value ? 'PUT' : 'POST'

    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(form.value)
    })

    const data = await response.json()
    if (data.code === 200) {
      ElMessage.success(isEditMode.value ? '更新成功' : '创建成功')
      dialogVisible.value = false
      fetchAdvertisements()
    } else {
      ElMessage.error(data.msg || '操作失败')
    }
  } catch (error) {
    ElMessage.error('网络请求失败')
  }
}

// 删除广告
const handleDelete = (id) => {
  ElMessageBox.confirm('确定要删除这条广告吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const response = await fetch(`/api/advertisements/${id}`, {
        method: 'DELETE'
      })
      const data = await response.json()
      if (data.code === 200) {
        ElMessage.success('删除成功')
        fetchAdvertisements()
      } else {
        ElMessage.error(data.msg || '删除失败')
      }
    } catch (error) {
      ElMessage.error('网络请求失败')
    }
  }).catch(() => {})
}

// 重置表单
const resetForm = () => {
  form.value = {
    title: '',
    content: '',
    imgUrl: '',
    productId: ''
  }
}

onMounted(() => {
  fetchAdvertisements()
})
</script>

<style scoped>
.advertisement-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.el-table {
  margin-top: 20px;
}

.el-image {
  cursor: pointer;
}
</style>