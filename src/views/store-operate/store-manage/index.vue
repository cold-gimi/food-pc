<template>
  <div class="store-manage">
    <div class="page-header">
      <h2 class="page-title">门店管理</h2>
      <div class="header-actions">
        <Button type="primary" @click="openAddModal">
          <Icon type="ios-add" />
          添加门店
        </Button>
      </div>
    </div>

    <div class="search-section">
      <Card>
        <Form :model="searchForm" inline class="search-form">
          <FormItem label="状态">
            <Select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 150px">
              <Option :value="1">营业中</Option>
              <Option :value="0">已停业</Option>
            </Select>
          </FormItem>
          <FormItem label="关键词">
            <Input v-model="searchForm.keyword" placeholder="请输入门店名称" clearable style="width: 180px" />
          </FormItem>
          <FormItem>
            <Button type="primary" @click="handleSearch">
              <Icon type="ios-search" />
              搜索
            </Button>
            <Button @click="handleReset">
              <Icon type="ios-refresh" />
              重置
            </Button>
          </FormItem>
        </Form>
      </Card>
    </div>

    <div class="store-grid">
      <div v-for="store in storeList" :key="store.id" class="store-card">
        <div class="card-header">
          <div class="store-info">
            <div class="store-icon">
              <Icon type="ios-home" size="32" />
            </div>
            <div class="store-details">
              <h3 class="store-name">{{ store.name }}</h3>
              <p class="store-address">
                <Icon type="ios-pin" />
                {{ store.address }}
              </p>
              <p class="store-phone">
                <Icon type="ios-telephone" />
                {{ store.phone }}
              </p>
            </div>
          </div>
          <div :class="['status-tag', store.status === 1 ? 'open' : 'closed']">
            {{ store.status === 1 ? '营业中' : '已停业' }}
          </div>
        </div>

        <div class="card-stats">
          <div class="stat-item table-count">
            <div class="stat-value">{{ store.tableCount }}</div>
            <div class="stat-label">桌台数</div>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-item staff-count">
            <div class="stat-value">{{ store.staffCount }}</div>
            <div class="stat-label">员工数</div>
          </div>
        </div>

        <div class="card-footer">
          <div class="store-meta">
           
          </div>
          <div class="card-actions">
            <Button size="small" type="text" icon="ios-create" @click="handleEdit(store)">
              编辑
            </Button>
             <Button size="small" type="text" icon="ios-trash" @click="handleDelete(store)">
              删除
            </Button>
          </div>
        </div>
      </div>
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

    <Modal v-model="showModal" :title="isEdit ? '编辑门店' : '添加门店'" width="600px" :mask-closable="false" @on-ok="handleSubmit" @on-cancel="handleCancel">
      <Form ref="formRef" :model="storeForm" :rules="formRules" label-width="100px">
        <FormItem label="门店名称" prop="name">
          <Input v-model="storeForm.name" placeholder="请输入门店名称" />
        </FormItem>
        <FormItem label="门店地址" prop="address">
          <Input v-model="storeForm.address" placeholder="请输入门店地址" />
        </FormItem>
        <FormItem label="联系电话" prop="phone">
          <Input v-model="storeForm.phone" placeholder="请输入联系电话" />
        </FormItem>
        <FormItem label="桌台数" prop="tableCount">
          <InputNumber v-model="storeForm.tableCount" :min="0" placeholder="请输入桌台数" style="width: 100%" />
        </FormItem>
        <FormItem label="员工数" prop="staffCount">
          <InputNumber v-model="storeForm.staffCount" :min="0" placeholder="请输入员工数" style="width: 100%" />
        </FormItem>
        <FormItem label="营业状态" prop="status">
          <RadioGroup v-model="storeForm.status">
            <Radio :label="1">营业中</Radio>
            <Radio :label="0">已停业</Radio>
          </RadioGroup>
        </FormItem>
      </Form>
    </Modal>

    <Modal v-model="showDeleteModal" title="确认删除" @on-ok="confirmDelete">
      <p>确定要删除门店 "<span class="delete-name">{{ deletingStore?.name }}</span>" 吗？此操作不可恢复。</p>
    </Modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, onMounted } from 'vue'
import { Message, Modal } from 'view-ui-plus'
import { usePagination } from '@/composables/usePagination'
import { useModal } from '@/composables/useModal'
import {
  getStoreList,
  createStore,
  updateStore,
  deleteStore as deleteStoreApi,
  type StoreItem
} from '@/api/store'

interface StoreForm {
  id?: number
  name: string
  address: string
  phone: string
  status: number
  tableCount: number
  staffCount: number
}

const loading = ref(false)
const storeList = ref<StoreItem[]>([])
const showDeleteModal = ref(false)
const deletingStore = ref<StoreItem | null>(null)

const {
  currentPage,
  pageSize,
  total,
  handlePageChange,
  handlePageSizeChange,
  setTotal
} = usePagination(10, 0)

const searchForm = reactive({
  status: null as number | null,
  keyword: ''
})

const storeForm = reactive<StoreForm>({
  name: '',
  address: '',
  phone: '',
  status: 1,
  tableCount: 0,
  staffCount: 0
})

const resetForm = () => {
  storeForm.id = undefined
  storeForm.name = ''
  storeForm.address = ''
  storeForm.phone = ''
  storeForm.status = 1
  storeForm.tableCount = 0
  storeForm.staffCount = 0
}

const {
  showModal,
  isEdit,
  submitLoading,
  formRef,
  handleCancel,
  startSubmit,
  finishSubmit,
  openAddModal,
  openEditModal
} = useModal({
  editTitle: '编辑门店',
  addTitle: '添加门店',
  onCancelConfirm: resetForm
})

const formRules = {
  name: [{ required: true, message: '请输入门店名称', trigger: 'blur' }],
  address: [{ required: true, message: '请输入门店地址', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^[\d\-]+$/, message: '请输入正确的电话格式', trigger: 'blur' }
  ]
}

const loadStoreList = async () => {
  loading.value = true
  try {
    const params: Record<string, any> = {
      page: currentPage.value,
      pageSize: pageSize.value
    }
    if (searchForm.status !== null) params.status = searchForm.status
    if (searchForm.keyword) params.keyword = searchForm.keyword

    const res = await getStoreList(params)
    if (res.code === 200) {
      storeList.value = res.data.list
      setTotal(res.data.total)
    }
  } catch (error) {
    Message.error('门店列表加载失败')
    console.error('门店列表加载失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  loadStoreList()
  Message.info('搜索完成')
}

const handleReset = () => {
  searchForm.status = null
  searchForm.keyword = ''
  currentPage.value = 1
  loadStoreList()
  Message.info('已重置搜索条件')
}

const handleEdit = (row: StoreItem) => {
  resetForm()
  
  storeForm.id = row.id
  storeForm.name = row.name
  storeForm.address = row.address
  storeForm.phone = row.phone
  storeForm.status = row.status
  storeForm.tableCount = row.tableCount
  storeForm.staffCount = row.staffCount
  
  openEditModal()
}

const handleSubmit = () => {
  formRef.value.validate(async (valid: boolean) => {
    if (!valid) return
    
    startSubmit()
    
    try {
      const data = {
        name: storeForm.name,
        address: storeForm.address,
        phone: storeForm.phone,
        status: storeForm.status,
        tableCount: storeForm.tableCount,
        staffCount: storeForm.staffCount
      }
      
      let res
      if (isEdit.value && storeForm.id) {
        res = await updateStore(storeForm.id, data)
      } else {
        res = await createStore(data)
      }
      
      if (res.code === 200) {
        finishSubmit(true, isEdit.value ? '门店修改成功' : '门店添加成功')
        loadStoreList()
        resetForm()
      } else {
        Message.error(res.message || '操作失败')
        finishSubmit(false)
      }
    } catch (error: any) {
      Message.error(error.message || '操作失败')
      finishSubmit(false)
      console.error('门店操作失败:', error)
    }
  })
}

const handleDelete = (store: StoreItem) => {
  deletingStore.value = store
  showDeleteModal.value = true
}

const confirmDelete = async () => {
  if (deletingStore.value) {
    try {
      const res = await deleteStoreApi(deletingStore.value.id)
      if (res.code === 200) {
        Message.success('门店删除成功')
        loadStoreList()
      } else {
        Message.error(res.message || '删除失败')
      }
    } catch (error: any) {
      Message.error(error.message || '删除失败')
      console.error('删除门店失败:', error)
    }
    showDeleteModal.value = false
    deletingStore.value = null
  }
}

watch([currentPage, pageSize], () => {
  loadStoreList()
})

onMounted(() => {
  loadStoreList()
})
</script>

<style scoped lang="scss">
.store-manage {
  width: 100%;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #2c3e50;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.search-section {
  margin-bottom: 24px;
}

.search-form {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: center;
}

.store-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  gap: 24px;
  margin-bottom: 24px;
}

.store-card {
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  overflow: hidden;
  transition: all 0.3s ease;
  cursor: pointer;
  
  &:hover {
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
    transform: translateY(-4px);
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.store-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.store-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.store-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.store-name {
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
  margin: 0;
}

.store-address {
  font-size: 13px;
  color: #7f8c8d;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 200px;
}

.store-phone {
  font-size: 13px;
  color: #7f8c8d;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 4px;
}

.status-tag {
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
  
  &.open {
    background: #e6fffb;
    color: #13c2c2;
  }
  
  &.closed {
    background: #fff1f0;
    color: #ff4d4f;
  }
}

.card-stats {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  background: #fafbfc;
  gap: 40px;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 13px;
  color: #7f8c8d;
}

.stat-item.table-count .stat-value {
  color: #667eea;
}

.stat-item.staff-count .stat-value {
  color: #13c2c2;
}

.stat-divider {
  width: 1px;
  height: 40px;
  background: #e8e8e8;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border-top: 1px solid #f0f0f0;
}

.store-meta {
  display: flex;
  gap: 20px;
}

.meta-item {
  font-size: 13px;
  color: #7f8c8d;
  display: flex;
  align-items: center;
  gap: 4px;
}

.card-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  font-size: 14px;
  
  &.edit {
    color: #667eea;
    
    &:hover {
      color: #764ba2;
    }
  }
  
  &.delete {
    color: #ff4d4f;
    
    &:hover {
      color: #ff7875;
    }
  }
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.search-form .ivu-form-item {
  margin-bottom: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.search-form .ivu-form-item-label {
  width: auto;
  padding-right: 0;
  font-weight: 500;
  color: #2c3e50;
  white-space: nowrap;
}

.delete-name {
  font-weight: 600;
  color: #ff4d4f;
}
</style>