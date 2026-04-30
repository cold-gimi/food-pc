<template>
  <div class="store-manage">
    <div class="page-header">
      <h2 class="page-title">门店管理</h2>
      <div class="header-actions">
        <Button type="primary" @click="showAddModal = true">
          <Icon type="ios-add" />
          添加门店
        </Button>
      </div>
    </div>

    <div class="store-grid">
      <div v-for="store in storeList" :key="store.id" class="store-card">
        <div class="card-header">
          <div class="store-info">
            <div class="store-icon">
              <Icon :type="store.icon" size="32" />
            </div>
            <div class="store-details">
              <h3 class="store-name">{{ store.name }}</h3>
              <p class="store-address">
                <Icon type="ios-pin" />
                {{ store.address }}
              </p>
            </div>
          </div>
          <div :class="['status-tag', store.status]">
            {{ store.status === 'open' ? '营业中' : '已停业' }}
          </div>
        </div>

        <div class="card-stats">
          <div class="stat-item">
            <div class="stat-value">¥{{ store.todayRevenue.toLocaleString() }}</div>
            <div class="stat-label">今日营业额</div>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-item">
            <div class="stat-value">{{ store.todayOrders }}</div>
            <div class="stat-label">今日订单</div>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-item">
            <div class="stat-value">{{ store.tableTurnover }}%</div>
            <div class="stat-label">翻台率</div>
          </div>
        </div>

        <div class="card-footer">
          <div class="store-meta">
            <span class="meta-item">
              <Icon type="ios-people" />
              员工 {{ store.staffCount }} 人
            </span>
            <span class="meta-item">
              <Icon type="ios-grid" />
              桌台 {{ store.tableCount }} 桌
            </span>
          </div>
          <div class="card-actions">
            <Button type="text" class="edit-btn" @click="editStore(store)">
              <Icon type="ios-create" />
              编辑
            </Button>
            <Button type="text" class="delete-btn" @click="deleteStore(store)">
              <Icon type="ios-trash" />
              删除
            </Button>
          </div>
        </div>
      </div>
    </div>

    <Modal v-model="showAddModal" title="添加门店" @on-ok="handleAddStore" width="600px">
      <Form ref="addFormRef" :model="addForm" :rules="addRules" label-width="100px">
        <FormItem label="门店名称" prop="name">
          <Input v-model="addForm.name" placeholder="请输入门店名称" />
        </FormItem>
        <FormItem label="门店地址" prop="address">
          <Input v-model="addForm.address" placeholder="请输入门店地址" />
        </FormItem>
        <FormItem label="营业状态" prop="status">
          <RadioGroup v-model="addForm.status">
            <Radio label="open">营业中</Radio>
            <Radio label="closed">已停业</Radio>
          </RadioGroup>
        </FormItem>
      </Form>
    </Modal>

    <Modal v-model="showEditModal" title="编辑门店" @on-ok="handleEditStore" width="600px">
      <Form ref="editFormRef" :model="editForm" :rules="editRules" label-width="100px">
        <FormItem label="门店名称" prop="name">
          <Input v-model="editForm.name" placeholder="请输入门店名称" />
        </FormItem>
        <FormItem label="门店地址" prop="address">
          <Input v-model="editForm.address" placeholder="请输入门店地址" />
        </FormItem>
        <FormItem label="营业状态" prop="status">
          <RadioGroup v-model="editForm.status">
            <Radio label="open">营业中</Radio>
            <Radio label="closed">已停业</Radio>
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
import { ref, reactive } from 'vue'
import { Message } from 'view-ui-plus'

interface Store {
  id: number
  name: string
  address: string
  icon: string
  status: 'open' | 'closed'
  todayRevenue: number
  todayOrders: number
  tableTurnover: number
  staffCount: number
  tableCount: number
}

const storeList = ref<Store[]>([
  {
    id: 1,
    name: '总店',
    address: '北京市朝阳区建国路88号',
    icon: 'ios-home',
    status: 'open',
    todayRevenue: 15680,
    todayOrders: 245,
    tableTurnover: 85,
    staffCount: 32,
    tableCount: 60
  },
  {
    id: 2,
    name: '分店一',
    address: '上海市浦东新区陆家嘴环路100号',
    icon: 'ios-home-outline',
    status: 'open',
    todayRevenue: 12450,
    todayOrders: 189,
    tableTurnover: 78,
    staffCount: 25,
    tableCount: 45
  },
  {
    id: 3,
    name: '分店二',
    address: '广州市天河区天河路385号',
    icon: 'ios-home-outline',
    status: 'closed',
    todayRevenue: 0,
    todayOrders: 0,
    tableTurnover: 0,
    staffCount: 28,
    tableCount: 50
  },
  {
    id: 4,
    name: '分店三',
    address: '深圳市南山区科技园南路1号',
    icon: 'ios-home-outline',
    status: 'open',
    todayRevenue: 9860,
    todayOrders: 156,
    tableTurnover: 72,
    staffCount: 22,
    tableCount: 40
  }
])

const showAddModal = ref(false)
const showEditModal = ref(false)
const showDeleteModal = ref(false)
const addFormRef = ref()
const editFormRef = ref()
const editingStoreId = ref<number | null>(null)
const deletingStore = ref<Store | null>(null)

const addForm = reactive({
  name: '',
  address: '',
  status: 'open' as 'open' | 'closed'
})

const editForm = reactive({
  name: '',
  address: '',
  status: 'open' as 'open' | 'closed'
})

const addRules = {
  name: [{ required: true, message: '请输入门店名称', trigger: 'blur' }],
  address: [{ required: true, message: '请输入门店地址', trigger: 'blur' }]
}

const editRules = {
  name: [{ required: true, message: '请输入门店名称', trigger: 'blur' }],
  address: [{ required: true, message: '请输入门店地址', trigger: 'blur' }]
}

const editStore = (store: Store) => {
  editingStoreId.value = store.id
  editForm.name = store.name
  editForm.address = store.address
  editForm.status = store.status
  showEditModal.value = true
}

const handleAddStore = () => {
  addFormRef.value?.validate((valid: boolean) => {
    if (valid) {
      const newStore: Store = {
        id: Date.now(),
        name: addForm.name,
        address: addForm.address,
        icon: 'ios-home-outline',
        status: addForm.status,
        todayRevenue: 0,
        todayOrders: 0,
        tableTurnover: 0,
        staffCount: 0,
        tableCount: 0
      }
      storeList.value.push(newStore)
      Message.success('门店添加成功')
      showAddModal.value = false
      addForm.name = ''
      addForm.address = ''
      addForm.status = 'open'
    }
  })
}

const handleEditStore = () => {
  editFormRef.value?.validate((valid: boolean) => {
    if (valid && editingStoreId.value !== null) {
      const index = storeList.value.findIndex(s => s.id === editingStoreId.value)
      if (index !== -1) {
        storeList.value[index].name = editForm.name
        storeList.value[index].address = editForm.address
        storeList.value[index].status = editForm.status
        Message.success('门店更新成功')
        showEditModal.value = false
        editingStoreId.value = null
      }
    }
  })
}

const deleteStore = (store: Store) => {
  deletingStore.value = store
  showDeleteModal.value = true
}

const confirmDelete = () => {
  if (deletingStore.value) {
    const index = storeList.value.findIndex(s => s.id === deletingStore.value!.id)
    if (index !== -1) {
      storeList.value.splice(index, 1)
      Message.success('门店删除成功')
    }
    showDeleteModal.value = false
    deletingStore.value = null
  }
}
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

.store-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  gap: 24px;
}

.store-card {
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  overflow: hidden;
  transition: all 0.3s ease;
  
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
  font-size: 14px;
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
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: #fafbfc;
}

.stat-item {
  flex: 1;
  text-align: center;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 13px;
  color: #7f8c8d;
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
  padding: 16px 20px;
  border-top: 1px solid #f0f0f0;
}

.store-meta {
  display: flex;
  gap: 20px;
}

.meta-item {
  font-size: 14px;
  color: #7f8c8d;
  display: flex;
  align-items: center;
  gap: 4px;
}

.edit-btn {
  color: #667eea;
  font-size: 14px;
  
  &:hover {
    color: #764ba2;
  }
}

.delete-btn {
  color: #ff4d4f;
  font-size: 14px;
  
  &:hover {
    color: #ff7875;
  }
}

.card-actions {
  display: flex;
  gap: 8px;
}

.delete-name {
  font-weight: 600;
  color: #ff4d4f;
}
</style>