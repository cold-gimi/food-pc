<template>
  <div class="menu-manage">
    <div class="search-section">
      <Form :model="searchForm" inline>
        <FormItem label="关键词">
          <Input v-model="searchForm.keyword" placeholder="菜单名称/路径" clearable style="width: 200px" />
        </FormItem>
        <FormItem label="状态">
          <Select v-model="searchForm.status" placeholder="全部" clearable style="width: 120px">
            <SelectOption :value="1" label="启用" />
            <SelectOption :value="0" label="禁用" />
          </Select>
        </FormItem>
        <FormItem>
          <Button type="primary" @click="handleSearch">
            <Icon type="ios-search" /> 搜索
          </Button>
          <Button @click="handleReset">
            <Icon type="ios-refresh" /> 重置
          </Button>
        </FormItem>
      </Form>
    </div>

    <div class="table-section">
      <div class="table-header">
        <Button type="primary" icon="ios-add" @click="handleAdd">添加菜单</Button>
        <Button type="default" icon="ios-refresh" @click="loadMenuList">刷新</Button>
      </div>
      <Table
        :columns="columns"
        :data="menuList"
        :loading="loading"
        :highlight-row="true"
        :striped="true"
      >
        <template #parentName="{ row }">
          <span>{{ getParentMenuName(row.parentId) }}</span>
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
      v-model="showMenuModal"
      :title="isEdit ? '编辑菜单' : '添加菜单'"
      width="600px"
      :mask-closable="false"
    >
      <Form
        :model="menuForm"
        :rules="formRules"
        :label-width="80"
        ref="formRef"
      >
        <FormItem label="上级菜单">
          <Select v-model="menuForm.parentId" placeholder="无（作为一级菜单）" clearable style="width: 100%">
            <SelectOption :value="null" label="无（作为一级菜单）" />
            <SelectOption v-for="item in parentMenuOptions" :key="item.id" :value="item.id" :label="item.title" />
          </Select>
        </FormItem>
        <FormItem label="菜单名称" prop="title">
          <Input v-model="menuForm.title" placeholder="请输入菜单名称" />
        </FormItem>
        <FormItem label="菜单路径" prop="path">
          <Input v-model="menuForm.path" placeholder="请输入菜单路径，如 /dashboard" />
        </FormItem>
        <FormItem label="菜单图标">
          <Input v-model="menuForm.icon" placeholder="请输入图标类名，如 ios-home" />
          <div class="form-tip">使用 View UI Plus 的图标类名，例如：ios-home, ios-list 等</div>
        </FormItem>
        <FormItem label="排序">
          <InputNumber
            v-model="menuForm.sort"
            :min="0"
            placeholder="请输入排序值"
            style="width: 100%"
          />
          <div class="form-tip">数字越小，排序越靠前</div>
        </FormItem>
        <FormItem label="状态">
          <RadioGroup v-model="menuForm.status">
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
import { ref, reactive, computed, watch } from 'vue'
import { Message, Modal } from 'view-ui-plus'
import { usePagination } from '@/composables/usePagination'
import { useModal } from '@/composables/useModal'
import { useToggleStatus } from '@/composables/useToggleStatus'
import {
  getMenuList,
  createMenu,
  updateMenu,
  deleteMenu,
  type MenuItem,
  type MenuListParams
} from '@/api/menu'

interface MenuForm {
  id?: number
  parentId: number | null
  title: string
  path: string
  icon: string
  sort: number
  status: number
}

interface SearchForm {
  keyword: string
  status: number | null
}

const loading = ref(false)
const allMenuList = ref<MenuItem[]>([])

const {
  currentPage,
  pageSize,
  total,
  handlePageChange,
  handlePageSizeChange,
  setTotal
} = usePagination(10, 0)

const { handleToggleStatus } = useToggleStatus({
  enableAction: '启用',
  disableAction: '禁用'
})

const searchForm = reactive<SearchForm>({
  keyword: '',
  status: null
})

const menuForm = reactive<MenuForm>({
  parentId: null,
  title: '',
  path: '',
  icon: 'ios-document',
  sort: 1,
  status: 1
})

const resetForm = () => {
  menuForm.id = undefined
  menuForm.parentId = null
  menuForm.title = ''
  menuForm.path = ''
  menuForm.icon = 'ios-document'
  menuForm.sort = 1
  menuForm.status = 1
}

const {
  showModal: showMenuModal,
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
  editTitle: '编辑菜单',
  addTitle: '添加菜单',
  onCancelConfirm: resetForm
})

const formRules = {
  title: [
    { required: true, message: '请输入菜单名称', trigger: 'blur' },
    { min: 1, max: 50, message: '菜单名称长度为1-50个字符', trigger: 'blur' }
  ],
  path: [
    { required: true, message: '请输入菜单路径', trigger: 'blur' },
    { min: 1, max: 200, message: '菜单路径长度为1-200个字符', trigger: 'blur' }
  ]
}

const menuList = ref<MenuItem[]>([])

const parentMenuOptions = computed(() => {
  return allMenuList.value.filter(m => m.parentId === null && m.status === 1)
})

const columns = [
  {
    title: 'ID',
    key: 'id',
    width: 80,
    align: 'center'
  },
  {
    title: '上级菜单',
    key: 'parentId',
    minWidth: 120,
    slot: 'parentName'
  },
  {
    title: '菜单名称',
    key: 'title',
    minWidth: 120,
    ellipsis: true,
    tooltip: true
  },
  {
    title: '菜单路径',
    key: 'path',
    minWidth: 180,
    ellipsis: true,
    tooltip: true
  },
  {
    title: '图标',
    key: 'icon',
    width: 120,
    render: (h: any, params: any) => {
      return h('Icon', { type: params.row.icon })
    }
  },
  {
    title: '排序',
    key: 'sort',
    width: 80,
    align: 'center'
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
    key: 'createdAt',
    width: 180
  },
  {
    title: '操作',
    key: 'action',
    width: 150,
    align: 'center',
    fixed: 'right',
    slot: 'action'
  }
]

const getParentMenuName = (parentId: number | null): string => {
  if (parentId === null) return '-'
  const parent = allMenuList.value.find(m => m.id === parentId)
  return parent ? parent.title : '-'
}

const loadAllMenuList = async () => {
  try {
    const res = await getMenuList({ page: 1, pageSize: 1000 })
    if (res.code === 200) {
      allMenuList.value = res.data.list
    }
  } catch (error) {
    console.error('加载所有菜单失败:', error)
  }
}

const loadMenuList = async () => {
  loading.value = true
  try {
    const params: MenuListParams = {
      page: currentPage.value,
      pageSize: pageSize.value
    }
    if (searchForm.keyword) {
      params.keyword = searchForm.keyword
    }
    if (searchForm.status !== null) {
      params.status = searchForm.status
    }
    
    const res = await getMenuList(params)
    if (res.code === 200) {
      menuList.value = res.data.list
      setTotal(res.data.total)
    }
  } catch (error) {
    Message.error('菜单列表加载失败')
    console.error('菜单列表加载失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  loadMenuList()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = null
  currentPage.value = 1
  loadMenuList()
}

const handleAdd = () => {
  resetForm()
  loadAllMenuList()
  openAddModal()
}

const handleEdit = (row: MenuItem) => {
  resetForm()
  loadAllMenuList()
  
  menuForm.id = row.id
  menuForm.parentId = row.parentId
  menuForm.title = row.title
  menuForm.path = row.path
  menuForm.icon = row.icon
  menuForm.sort = row.sort
  menuForm.status = row.status
  
  openEditModal()
}

const handleSubmit = () => {
  formRef.value.validate(async (valid: boolean) => {
    if (!valid) return
    
    startSubmit()
    
    try {
      const data = {
        parentId: menuForm.parentId,
        title: menuForm.title,
        path: menuForm.path,
        icon: menuForm.icon,
        sort: menuForm.sort,
        status: menuForm.status
      }
      
      let res
      if (isEdit.value && menuForm.id) {
        res = await updateMenu(menuForm.id, data)
      } else {
        res = await createMenu(data)
      }
      
      if (res.code === 200) {
        finishSubmit(true, isEdit.value ? '菜单修改成功' : '菜单添加成功')
        loadMenuList()
        loadAllMenuList()
        resetForm()
      } else {
        Message.error(res.message || '操作失败')
        finishSubmit(false)
      }
    } catch (error: any) {
      Message.error(error.message || '操作失败')
      finishSubmit(false)
      console.error('菜单操作失败:', error)
    }
  })
}

const handleDelete = (row: MenuItem) => {
  Modal.confirm({
    title: '删除确认',
    content: `确定要删除菜单【${row.title}】吗？`,
    onOk: async () => {
      try {
        const res = await deleteMenu(row.id)
        if (res.code === 200) {
          Message.success('删除成功')
          loadMenuList()
          loadAllMenuList()
        } else {
          Message.error(res.message || '删除失败')
        }
      } catch (error: any) {
        Message.error(error.message || '删除失败')
        console.error('删除菜单失败:', error)
      }
    }
  })
}

watch([currentPage, pageSize], () => {
  loadMenuList()
})

loadMenuList()
loadAllMenuList()
</script>

<style scoped lang="scss">
.menu-manage {
  background: #fff;
  border-radius: 8px;
  padding: 20px;

  .search-section {
    margin-bottom: 20px;
    padding-bottom: 20px;
    border-bottom: 1px solid #e8eaed;
  }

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
