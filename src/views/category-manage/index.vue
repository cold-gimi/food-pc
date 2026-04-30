<template>
  <div class="category-manage">
    <div class="table-section">
      <div class="table-header">
        <Button type="primary" icon="ios-add" @click="handleAdd">添加分类</Button>
        <Button type="default" icon="ios-refresh" @click="loadCategoryList">刷新</Button>
      </div>
      <Table
        :columns="columns"
        :data="categoryList"
        :loading="loading"
        :highlight-row="true"
        :striped="true"
      >
        <template #sort="{ row }">
          <InputNumber
            v-model="row.sort"
            :min="1"
            :max="999"
            size="small"
            @on-change="handleSortChange(row)"
          />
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
            <Button
              type="text"
              size="small"
              icon="ios-trash"
              class="delete-btn"
              @click="handleDelete(row)"
              title="删除"
            />
          </div>
        </template>
      </Table>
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
    </div>

    <Modal
      v-model="showCategoryModal"
      :title="isEdit ? '编辑分类' : '添加分类'"
      width="500px"
      @on-ok="handleSubmit"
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
    </Modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, onMounted } from 'vue'
import { Message, Modal } from 'view-ui-plus'
import { usePagination } from '@/composables/usePagination'
import { useModal } from '@/composables/useModal'
import { useToggleStatus } from '@/composables/useToggleStatus'
import {
  getCategoryList,
  createCategory,
  updateCategory,
  deleteCategory,
  type CategoryItem
} from '@/api/category'

interface CategoryForm {
  id?: number
  name: string
  description: string
  sort: number
  status: number
}

const loading = ref(false)

const {
  currentPage,
  pageSize,
  total,
  handlePageChange,
  handlePageSizeChange,
  setTotal
} = usePagination(10, 0)

const { handleToggleStatus: toggleStatus } = useToggleStatus({
  enableAction: '启用',
  disableAction: '禁用'
})

const categoryForm = reactive<CategoryForm>({
  name: '',
  description: '',
  sort: 0,
  status: 1
})

const resetForm = () => {
  categoryForm.id = undefined
  categoryForm.name = ''
  categoryForm.description = ''
  categoryForm.sort = 0
  categoryForm.status = 1
}

const {
  showModal: showCategoryModal,
  isEdit,
  submitLoading,
  formRef,
  handleCancel,
  closeModal,
  startSubmit,
  finishSubmit,
  openAddModal,
  openEditModal
} = useModal({
  editTitle: '编辑分类',
  addTitle: '添加分类',
  onCancelConfirm: resetForm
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
    title: 'ID',
    key: 'id',
    width: 80,
    align: 'center'
  },
  {
    title: '排序',
    key: 'sort',
    width: 120,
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
    minWidth: 100,
    align: 'center',
    slot: 'status'
  },
  {
    title: '创建时间',
    key: 'createdAt',
    minWidth: 180
  },
  {
    title: '操作',
    key: 'action',
    width: 180,
    align: 'center',
    fixed: 'right',
    slot: 'action'
  }
]

const categoryList = ref<CategoryItem[]>([])

const loadCategoryList = async () => {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value
    }
    const res = await getCategoryList(params)
    if (res.code === 200) {
      categoryList.value = res.data.list
      setTotal(res.data.total)
    }
  } catch (error) {
    Message.error('分类列表加载失败')
    console.error('分类列表加载失败:', error)
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  resetForm()
  categoryForm.sort = categoryList.value.length + 1
  openAddModal()
}

const handleEdit = (row: CategoryItem) => {
  resetForm()
  
  categoryForm.id = row.id
  categoryForm.name = row.name
  categoryForm.description = row.description
  categoryForm.sort = row.sort
  categoryForm.status = row.status
  
  openEditModal()
}

const handleSubmit = () => {
  formRef.value.validate(async (valid: boolean) => {
    if (!valid) return
    
    startSubmit()
    
    try {
      const data = {
        name: categoryForm.name,
        description: categoryForm.description,
        sort: categoryForm.sort,
        status: categoryForm.status
      }
      
      let res
      if (isEdit.value && categoryForm.id) {
        res = await updateCategory(categoryForm.id, data)
      } else {
        res = await createCategory(data)
      }
      
      if (res.code === 200) {
        finishSubmit(true, isEdit.value ? '分类修改成功' : '分类添加成功')
        loadCategoryList()
        resetForm()
      } else {
        Message.error(res.message || '操作失败')
        finishSubmit(false)
      }
    } catch (error: any) {
      Message.error(error.message || '操作失败')
      finishSubmit(false)
      console.error('分类操作失败:', error)
    }
  })
}

const handleToggleStatus = async (row: CategoryItem) => {
  toggleStatus(row, async (item) => {
    try {
      const res = await updateCategory(item.id, { status: item.status })
      if (res.code === 200) {
        Message.success(item.status === 1 ? '启用成功' : '禁用成功')
        loadCategoryList()
      } else {
        Message.error(res.message || '操作失败')
        item.status = item.status === 1 ? 0 : 1
      }
    } catch (error) {
      Message.error('操作失败')
      item.status = item.status === 1 ? 0 : 1
      console.error('更新状态失败:', error)
    }
  })
}

const handleSortChange = async (row: CategoryItem) => {
  try {
    const res = await updateCategory(row.id, { sort: row.sort })
    if (res.code === 200) {
      Message.success(`排序已更新为 ${row.sort}`)
      loadCategoryList()
    } else {
      Message.error(res.message || '更新排序失败')
    }
  } catch (error) {
    Message.error('更新排序失败')
    console.error('更新排序失败:', error)
  }
}

const handleDelete = (row: CategoryItem) => {
  Modal.confirm({
    title: '删除确认',
    content: `确定要删除分类【${row.name}】吗？`,
    onOk: async () => {
      try {
        const res = await deleteCategory(row.id)
        if (res.code === 200) {
          Message.success('删除成功')
          loadCategoryList()
        } else {
          Message.error(res.message || '删除失败')
        }
      } catch (error: any) {
        Message.error(error.message || '删除失败')
        console.error('删除分类失败:', error)
      }
    }
  })
}

watch([currentPage, pageSize], () => {
  loadCategoryList()
})

onMounted(() => {
  loadCategoryList()
})
</script>

<style scoped lang="scss">
.category-manage {
  background: #fff;
  border-radius: 8px;
  padding: 20px;

  .table-section {
    .table-header {
      display: flex;
      justify-content: flex-start;
      gap: 10px;
      margin-bottom: 16px;
    }

    .action-buttons {
      display: flex;
      justify-content: center;
      gap: 4px;

      .edit-btn {
        color: #2d8cf0;
      }

      .disable-btn {
        color: #ed4014;
      }

      .enable-btn {
        color: #19be6b;
      }

      .delete-btn {
        color: #ed4014;
      }
    }

    .pagination-container {
      margin-top: 16px;
      display: flex;
      justify-content: flex-end;
    }
  }

  .form-tip {
    font-size: 12px;
    color: #999;
    margin-top: 4px;
  }
}
</style>