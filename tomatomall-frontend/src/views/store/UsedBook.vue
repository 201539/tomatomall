<template>
  <div class="used-book-container">
    <!-- 搜索栏 -->
    <el-card shadow="never" class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="关键字">
          <el-input
              v-model="searchForm.keyword"
              placeholder="输入书名或描述"
              clearable
          />
        </el-form-item>

        <el-form-item label="成色">
          <el-select
              v-model="searchForm.condition"
              placeholder="选择成色"
              style="width: 100px"
              clearable
          >
            <el-option label="全新" value="NEW" />
            <el-option label="九成新" value="LIKE_NEW" />
            <el-option label="八成新" value="GOOD" />
            <el-option label="七成新" value="FAIR" />
          </el-select>
        </el-form-item>

        <el-form-item label="价格范围">
          <el-input-number
              v-model="searchForm.minPrice"
              :min="0"
              :precision="2"
              placeholder="最低价"
          />
          <span class="price-separator">-</span>
          <el-input-number
              v-model="searchForm.maxPrice"
              :min="0"
              :precision="2"
              placeholder="最高价"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="resetSearch">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 二手书列表 -->
    <el-card shadow="never" class="list-card">
      <div class="table-header">
        <h3>二手书列表</h3>
        <el-button
            type="primary"
            @click="showCreateDialog"
            v-if="isSellerView"
        >
          <el-icon><Plus /></el-icon>
          发布二手书
        </el-button>
      </div>

      <el-table
          :data="usedBooks"
          v-loading="loading"
          border
          stripe
          style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />

        <el-table-column prop="title" label="书名" min-width="150">
          <template #default="{ row }">
            <el-tooltip :content="row.description" placement="top">
              <span class="book-title">{{ row.title }}</span>
            </el-tooltip>
          </template>
        </el-table-column>

        <el-table-column prop="price" label="价格" width="120">
          <template #default="{ row }">
            <span class="price">¥{{ row.price.toFixed(2) }}</span>
          </template>
        </el-table-column>

        <el-table-column prop="condition" label="成色" width="120">
          <template #default="{ row }">
            <el-tag :type="getConditionTagType(row.condition)">
              {{ formatCondition(row.condition) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="status" label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ formatStatus(row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="createTime" label="发布时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.createTime) }}
          </template>
        </el-table-column>

        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button
                size="small"
                @click="showDetailDialog(row)"
            >
              详情
            </el-button>
            <el-button
                size="small"
                type="danger"
                @click="handleStatusChange(row)"
                v-if="isSellerView"
            >
              {{ row.status === 'ON_SALE' ? '下架' : '上架' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :total="total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <!-- 二手书详情对话框 -->
    <el-dialog
        v-model="detailDialogVisible"
        :title="currentBook?.title"
        width="50%"
    >
      <div v-if="currentBook" class="book-detail">
        <div class="detail-row">
          <span class="label">价格：</span>
          <span class="value">¥{{ currentBook.price.toFixed(2) }}</span>
        </div>
        <div class="detail-row">
          <span class="label">成色：</span>
          <span class="value">
            <el-tag :type="getConditionTagType(currentBook.condition)">
              {{ formatCondition(currentBook.condition) }}
            </el-tag>
          </span>
        </div>
        <div class="detail-row">
          <span class="label">状态：</span>
          <span class="value">
            <el-tag :type="getStatusTagType(currentBook.status)">
              {{ formatStatus(currentBook.status) }}
            </el-tag>
          </span>
        </div>
        <div class="detail-row">
          <span class="label">发布时间：</span>
          <span class="value">{{ formatDate(currentBook.createTime) }}</span>
        </div>
        <div class="detail-row description">
          <span class="label">描述：</span>
          <span class="value">{{ currentBook.description }}</span>
        </div>
      </div>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 发布二手书对话框 -->
    <el-dialog
        v-model="createDialogVisible"
        title="发布二手书"
        width="50%"
        @closed="resetForm"
    >
      <el-form
          ref="usedBookForm"
          :model="formData"
          :rules="formRules"
          label-width="100px"
      >
        <el-form-item label="书名" prop="title">
          <el-input v-model="formData.title" placeholder="请输入书名" />
        </el-form-item>
        <el-form-item label="价格" prop="price">
          <el-input-number
              v-model="formData.price"
              :min="0"
              :precision="2"
              controls-position="right"
          />
        </el-form-item>
        <el-form-item label="成色" prop="condition">
          <el-select v-model="formData.condition" placeholder="请选择成色">
            <el-option label="全新" value="NEW" />
            <el-option label="九成新" value="LIKE_NEW" />
            <el-option label="八成新" value="GOOD" />
            <el-option label="七成新" value="FAIR" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
              v-model="formData.description"
              type="textarea"
              :rows="4"
              placeholder="请输入书籍描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">发布</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import {
  searchUsedBooks,
  getUsedBooksBySeller,
  updateUsedBookStatus
} from "../../api/usedbook.ts"

interface UsedBook {
  id: number
  sellerId: number
  bookId: number
  title: string
  price: number
  condition: string
  description: string
  status: string
  createTime: string
}

interface SearchForm {
  keyword?: string
  condition?: string
  minPrice?: number
  maxPrice?: number
}

// 模拟二手书数据
const mockUsedBooks: UsedBook[] = [
  {
    id: 1,
    sellerId: 1,
    bookId: 101,
    title: 'JavaScript高级程序设计',
    price: 45.5,
    condition: 'LIKE_NEW',
    description: '几乎全新，无笔记无划痕，适合前端学习者。',
    status: 'ON_SALE',
    createTime: '2024-03-10T10:30:00'
  },
  {
    id: 2,
    sellerId: 1,
    bookId: 102,
    title: '算法导论',
    price: 60.0,
    condition: 'GOOD',
    description: '有少量笔记，整体保存良好，适合考研复习使用。',
    status: 'ON_SALE',
    createTime: '2024-03-12T09:15:00'
  },
  {
    id: 3,
    sellerId: 1,
    bookId: 103,
    title: 'Vue.js实战开发',
    price: 35.0,
    condition: 'FAIR',
    description: '封面有轻微磨损，内页干净整洁，适合入门学习。',
    status: 'OFF_SALE',
    createTime: '2024-02-28T14:20:00'
  },
  {
    id: 4,
    sellerId: 1,
    bookId: 104,
    title: 'Python编程从入门到实践',
    price: 50.0,
    condition: 'NEW',
    description: '全新未拆封，适合零基础入门Python编程语言。',
    status: 'ON_SALE',
    createTime: '2024-04-01T11:45:00'
  },
  {
    id: 5,
    sellerId: 1,
    bookId: 105,
    title: '计算机网络：自顶向下方法',
    price: 40.0,
    condition: 'LIKE_NEW',
    description: '使用过几次，书籍保持良好状态，适合课程学习。',
    status: 'SOLD',
    createTime: '2024-03-20T16:00:00'
  },
  {
    id: 6,
    sellerId: 1,
    bookId: 106,
    title: 'Effective Java（第3版）',
    price: 70.0,
    condition: 'GOOD',
    description: '有少量标注，内容完整，适合Java进阶开发者阅读。',
    status: 'ON_SALE',
    createTime: '2024-04-05T13:10:00'
  }
];

// 数据状态
const loading = ref(false)
const usedBooks = ref<UsedBook[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const currentBook = ref<UsedBook | null>(null)
const detailDialogVisible = ref(false)
const createDialogVisible = ref(false)

// 搜索表单
const searchForm = ref<SearchForm>({
  keyword: '',
  condition: '',
  minPrice: undefined,
  maxPrice: undefined
})

// 发布表单
const formData = ref({
  title: '',
  price: 0,
  condition: '',
  description: '',
  status: 'ON_SALE'
})

const usedBookForm = ref<FormInstance>()

const formRules: FormRules = {
  title: [
    { required: true, message: '请输入书名', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在2到50个字符', trigger: 'blur' }
  ],
  price: [
    { required: true, message: '请输入价格', trigger: 'blur' },
    { type: 'number', min: 0, message: '价格必须大于0', trigger: 'blur' }
  ],
  condition: [
    { required: true, message: '请选择成色', trigger: 'change' }
  ],
  description: [
    { required: true, message: '请输入描述', trigger: 'blur' },
    { min: 10, max: 500, message: '长度在10到500个字符', trigger: 'blur' }
  ]
}

// 计算属性
const isSellerView = computed(() => {
  // 根据实际业务逻辑判断是否是卖家视图
  return true // 这里假设总是卖家视图
})

// 生命周期钩子
onMounted(() => {
  fetchUsedBooks()
})

// 获取二手书列表
// 获取二手书列表（模拟数据）
const fetchUsedBooks = async () => {
  try {
    loading.value = true;

    // 模拟延迟加载效果
    setTimeout(() => {
      usedBooks.value = mockUsedBooks;
      total.value = mockUsedBooks.length;
      loading.value = false;
    }, 500);
  } catch (error) {
    console.error('获取二手书列表失败:', error);
    ElMessage.error('获取二手书列表失败');
    loading.value = false;
  }
}

// 搜索处理
const handleSearch = () => {
  currentPage.value = 1
  fetchUsedBooks()
}

// 重置搜索
const resetSearch = () => {
  searchForm.value = {
    keyword: '',
    condition: '',
    minPrice: undefined,
    maxPrice: undefined
  }
  handleSearch()
}

// 分页处理
const handleSizeChange = (val: number) => {
  pageSize.value = val
  fetchUsedBooks()
}

const handlePageChange = (val: number) => {
  currentPage.value = val
  fetchUsedBooks()
}

// 显示详情对话框
const showDetailDialog = (book: UsedBook) => {
  currentBook.value = book
  detailDialogVisible.value = true
}

// 显示发布对话框
const showCreateDialog = () => {
  createDialogVisible.value = true
}

// 重置表单
const resetForm = () => {
  formData.value = {
    title: '',
    price: 0,
    condition: '',
    description: '',
    status: 'ON_SALE'
  }
  usedBookForm.value?.resetFields()
}

// 提交表单
const submitForm = async () => {
  if (!usedBookForm.value) return

  try {
    await usedBookForm.value.validate()
    // 这里调用API发布二手书
    // await createUsedBook(formData.value)
    ElMessage.success('发布成功')
    createDialogVisible.value = false
    fetchUsedBooks()
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

// 更改状态
const handleStatusChange = async (book: UsedBook) => {
  try {
    const newStatus = book.status === 'ON_SALE' ? 'OFF_SALE' : 'ON_SALE'
    await updateUsedBookStatus(book.id, newStatus)
    ElMessage.success('状态更新成功')
    fetchUsedBooks()
  } catch (error) {
    console.error('更新状态失败:', error)
    ElMessage.error('更新状态失败')
  }
}

// 格式化函数
const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleString()
}

const formatCondition = (condition: string) => {
  const conditionMap: Record<string, string> = {
    'NEW': '全新',
    'LIKE_NEW': '九成新',
    'GOOD': '八成新',
    'FAIR': '七成新'
  }
  return conditionMap[condition] || condition
}

const formatStatus = (status: string) => {
  const statusMap: Record<string, string> = {
    'ON_SALE': '在售',
    'OFF_SALE': '下架',
    'SOLD': '已售出'
  }
  return statusMap[status] || status
}

const getConditionTagType = (condition: string) => {
  const typeMap: Record<string, string> = {
    'NEW': 'success',
    'LIKE_NEW': '',
    'GOOD': 'warning',
    'FAIR': 'danger'
  }
  return typeMap[condition] || 'info'
}

const getStatusTagType = (status: string) => {
  const typeMap: Record<string, string> = {
    'ON_SALE': 'success',
    'OFF_SALE': 'info',
    'SOLD': 'danger'
  }
  return typeMap[status] || ''
}
</script>

<style scoped>
.used-book-container {
  padding: 20px;
}

.search-card {
  margin-bottom: 20px;
}

.search-form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

.price-separator {
  margin: 0 10px;
  color: #999;
}

.list-card {
  margin-bottom: 20px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.book-title {
  cursor: pointer;
  color: #409EFF;
}

.book-title:hover {
  text-decoration: underline;
}

.price {
  color: #F56C6C;
  font-weight: bold;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.book-detail {
  padding: 0 20px;
}

.detail-row {
  margin-bottom: 15px;
  display: flex;
  align-items: center;
}

.detail-row .label {
  width: 80px;
  font-weight: bold;
  color: #666;
}

.detail-row .value {
  flex: 1;
}

.detail-row.description {
  align-items: flex-start;
}

.detail-row.description .value {
  white-space: pre-wrap;
  line-height: 1.6;
}
</style>