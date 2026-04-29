<template>
  <div class="category-manage">
    <div class="header-section">
      <div class="header-title">分类管理</div>
      <Button type="primary" icon="ios-add" @click="handleAdd">添加分类</Button>
    </div>

    <div class="table-section">
      <Table
        :columns="columns"
        :data="categoryList"
        :loading="loading"
        :highlight-row="true"
        :striped="true"
      >
        <template #sort="{ row, index }">
          <div class="sort-actions">
            <Button
              type="text"
              size="small"
              icon="ios-arrow-up"
              :disabled="index === 0"
              @click="handleSort(row, index, 'up')"
            />
            <Button
              type="text"
              size="small"
              icon="ios-arrow-down"
              :disabled="index === categoryList.length - 1"
              @click="handleSort(row, index, 'down')"
            />
          </div>
        </template>
        <template #status="{ row }">
          <Tag :color="row.status === 1 ? 'green' : 'default'">
            {{ row.status === 1 ? '启用' : '禁用' }}
          </Tag>
        </template>
        <template #action="{ row }">
          <div class="action-buttons">
            <Button
              type="text"
              size="small"
              icon="ios-create"
              class="edit-btn"
              @click="handleEdit(row)"
              title="编辑"
            />
            <Button
              type="text"
              size="small"
              :icon="row.status === 1 ? 'ios-lock' : 'ios-unlock'"
              :class="row.status === 1 ? 'disable-btn' : 'enable-btn'"
              @click="handleToggleStatus(row)"
              :title="row.status === 1 ? '禁用' : '启用'"
            />
          </div>
        </template>
      </Table>
    </div>

    <div class="pagination-container">
      <Page
        :total="total"
        :page-size="pageSize"
        :current="currentPage"
        show-total
        show-elevator
        show-sizer
        @on-change="handlePageChange"
        @on-page-size-change="handlePageSizeChange"
      />
    </div>

    <Modal
      v-model="showCategoryModal"
      :title="isEdit ? '编辑分类' : '添加分类'"
      width="500px"
      :mask-closable="false"
    >
      <Form
        :model="categoryForm"
        :rules="formRules"
        :label-width="80"
        ref="formRef"
      >
        <FormItem label="分类名称" prop="name">
          <Input v-model="categoryForm.name" placeholder="请输入分类名称" />
        </FormItem>
        <FormItem label="分类描述" prop="description">
          <Input
            v-model="categoryForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入分类描述（可选）"
          />
        </FormItem>
        <FormItem label="排序" prop="sort">
          <InputNumber
            v-model="categoryForm.sort"
            :min="0"
            placeholder="请输入排序值"
            style="width: 100%"
          />
          <div class="form-tip">数字越小，排序越靠前</div>
        </FormItem>
        <FormItem label="状态">
          <RadioGroup v-model="categoryForm.status">
            <Radio :label="1">启用</Radio>
            <Radio :label="0">禁用</Radio>
          </RadioGroup>
        </FormItem>
      </Form>
      <div slot="footer">
        <Button @click="handleCancel">取消</Button>
        <Button type="primary" :loading="submitLoading" @click="handleSubmit">
          {{ isEdit ? '保存修改' : '确认添加' }}
        </Button>
      </div>
    </Modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { Message, Modal } from 'view-ui-plus'

interface CategoryItem {
  id: number
  name: string
  description: string
  sort: number
  status: number
  createTime: string
}

interface CategoryForm {
  id?: number
  name: string
  description: string
  sort: number
  status: number
}

const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(8)

const showCategoryModal = ref(false)
const isEdit = ref(false)
const submitLoading = ref(false)
const formRef = ref()

const categoryForm = reactive<CategoryForm>({
  name: '',
  description: '',
  sort: 0,
  status: 1
})

const formRules = {
  name: [
    { required: true, message: '请输入分类名称', trigger: 'blur' },
    { min: 1, max: 20, message: '分类名称长度为1-20个字符', trigger: 'blur' }
  ],
  description: [
    { max: 100, message: '分类描述不能超过100个字符', trigger: 'blur' }
  ]
}

const columns = [
  {
    title: '排序',
    key: 'sort',
    width: 80,
    align: 'center',
    slot: 'sort'
  },
  {
    title: '分类名称',
    key: 'name',
    minWidth: 120,
    ellipsis: true,
    tooltip: true
  },
  {
    title: '分类描述',
    key: 'description',
    minWidth: 200,
    ellipsis: true,
    tooltip: true
  },
  {
    title: '状态',
    key: 'status',
    width: 100,
    align: 'center',
    slot: 'status'
  },
  {
    title: '创建时间',
    key: 'createTime',
    width: 180
  },
  {
    title: '操作',
    key: 'action',
    width: 120,
    align: 'center',
    fixed: 'right',
    slot: 'action'
  }
]

const categoryList = ref<CategoryItem[]>([
  {
    id: 1,
    name: '川菜',
    description: '经典川菜系列，麻辣鲜香',
    sort: 1,
    status: 1,
    createTime: '2024-01-15 10:30:00'
  },
  {
    id: 2,
    name: '粤菜',
    description: '清淡可口，注重原味',
    sort: 2,
    status: 1,
    createTime: '2024-01-15 10:35:00'
  },
  {
    id: 3,
    name: '湘菜',
    description: '香辣可口，下饭神器',
    sort: 3,
    status: 1,
    createTime: '2024-01-15 10:40:00'
  },
  {
    id: 4,
    name: '鲁菜',
    description: '历史悠久，技法丰富',
    sort: 4,
    status: 0,
    createTime: '2024-01-15 10:45:00'
  },
  {
    id: 5,
    name: '苏菜',
    description: '清新雅丽，刀工精细',
    sort: 5,
    status: 1,
    createTime: '2024-01-15 10:50:00'
  },
  {
    id: 6,
    name: '浙菜',
    description: '清香脆嫩，注重原味',
    sort: 6,
    status: 1,
    createTime: '2024-01-15 10:55:00'
  },
  {
    id: 7,
    name: '闽菜',
    description: '鲜香清淡，注重汤品',
    sort: 7,
    status: 1,
    createTime: '2024-01-15 11:00:00'
  },
  {
    id: 8,
    name: '徽菜',
    description: '重油重色，讲究火功',
    sort: 8,
    status: 0,
    createTime: '2024-01-15 11:05:00'
  }
])

const resetForm = () => {
  categoryForm.name = ''
  categoryForm.description = ''
  categoryForm.sort = 0
  categoryForm.status = 1
  categoryForm.id = undefined
}

const handleAdd = () => {
  isEdit.value = false
  resetForm()
  categoryForm.sort = categoryList.value.length + 1
  showCategoryModal.value = true
}

const handleEdit = (row: CategoryItem) => {
  isEdit.value = true
  resetForm()
  
  categoryForm.id = row.id
  categoryForm.name = row.name
  categoryForm.description = row.description
  categoryForm.sort = row.sort
  categoryForm.status = row.status
  
  showCategoryModal.value = true
}

const handleCancel = () => {
  Modal.confirm({
    title: '确认取消',
    content: isEdit.value ? '确定要取消编辑吗？已修改的内容将不会保存。' : '确定要取消添加吗？',
    onOk: () => {
      showCategoryModal.value = false
      resetForm()
    }
  })
}

const handleSubmit = () => {
  formRef.value.validate((valid: boolean) => {
    if (!valid) return
    
    submitLoading.value = true
    
    setTimeout(() => {
      if (isEdit.value && categoryForm.id) {
        const index = categoryList.value.findIndex((item: CategoryItem) => item.id === categoryForm.id)
        if (index !== -1) {
          categoryList.value[index] = {
            ...categoryList.value[index],
            name: categoryForm.name,
            description: categoryForm.description,
            sort: categoryForm.sort,
            status: categoryForm.status
          }
          Message.success('分类修改成功')
        }
      } else {
        const newCategory: CategoryItem = {
          id: Date.now(),
          name: categoryForm.name,
          description: categoryForm.description,
          sort: categoryForm.sort,
          status: categoryForm.status,
          createTime: new Date().toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          }).replace(/\//g, '-')
        }
        categoryList.value.push(newCategory)
        total.value++
        Message.success('分类添加成功')
      }
      
      submitLoading.value = false
      showCategoryModal.value = false
      resetForm()
    }, 1000)
  })
}

const handleSort = (row: CategoryItem, index: number, direction: 'up' | 'down') => {
  const targetIndex = direction === 'up' ? index - 1 : index + 1
  const temp = categoryList.value[index]
  categoryList.value[index] = categoryList.value[targetIndex]
  categoryList.value[targetIndex] = temp
  
  categoryList.value.forEach((item, i) => {
    item.sort = i + 1
  })
  
  Message.success(`已${direction === 'up' ? '上移' : '下移'}`)
}

const handleToggleStatus = (row: CategoryItem) => {
  const action = row.status === 1 ? '禁用' : '启用'
  Modal.confirm({
    title: `${action}确认`,
    content: `确定要${action}分类【${row.name}】吗？`,
    onOk: () => {
      row.status = row.status === 1 ? 0 : 1
      Message.success(`${action}成功`)
    }
  })
}

const handlePageChange = (page: number) => {
  currentPage.value = page
}

const handlePageSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
}
</script>

<style scoped>
.category-manage {
  width: 100%;
  padding: 20px;
}

.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.table-section {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.sort-actions {
  display: flex;
  flex-direction: column;
  gap: 2px;
  align-items: center;
}

.sort-actions .ivu-btn {
  width: 28px;
  height: 24px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sort-actions .ivu-btn:hover {
  background: #f0f5ff;
  color: #667eea;
}

.sort-actions .ivu-btn:disabled {
  color: #d9d9d9;
  cursor: not-allowed;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 8px;
}

.action-buttons .ivu-btn {
  width: 28px;
  height: 28px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.2s;
}

.edit-btn {
  color: #667eea;
}

.edit-btn:hover {
  background: #f0f5ff;
  color: #667eea;
}

.disable-btn {
  color: #ff4d4f;
}

.disable-btn:hover {
  background: #fff1f0;
  color: #ff4d4f;
}

.enable-btn {
  color: #52c41a;
}

.enable-btn:hover {
  background: #f6ffed;
  color: #52c41a;
}

.pagination-container {
  display: flex;
  justify-content: center;
  padding: 20px 0;
  margin-top: 20px;
}

.form-tip {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

:deep(.ivu-table th) {
  background: #fafafa;
  font-weight: 600;
  color: #333;
}

:deep(.ivu-table-row:hover td) {
  background: #fafafa !important;
}

:deep(.ivu-tag-color-green) {
  background: #f6ffed;
  border-color: #b7eb8f;
  color: #52c41a;
}

:deep(.ivu-tag-color-default) {
  background: #fafafa;
  border-color: #e8e8e8;
  color: #999;
}
</style>
