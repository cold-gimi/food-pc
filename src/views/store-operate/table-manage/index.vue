<template>
  <div class="table-manage">
    <div class="page-header">
      <h2 class="page-title">桌台管理</h2>
      <div class="header-actions">
        <Button type="primary" @click="openAddModal">
          <Icon type="ios-add" />
          添加桌台
        </Button>
      </div>
    </div>

    <div class="search-section">
      <Card>
        <Form :model="searchForm" inline class="search-form">
          <FormItem label="区域">
            <Select v-model="searchForm.area" placeholder="请选择区域" clearable style="width: 150px">
              <Option v-for="area in areaOptions" :key="area" :value="area">{{ area }}</Option>
            </Select>
          </FormItem>
          <FormItem label="状态">
            <Select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 150px">
              <Option value="available">空闲</Option>
              <Option value="occupied">使用中</Option>
              <Option value="reserved">已预订</Option>
            </Select>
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

    <div class="stats-grid">
      <div class="gradient-card available">
        <div class="card-icon">
          <Icon type="ios-checkmark-circle" size="32" />
        </div>
        <div class="card-content">
          <div class="card-title">空闲桌台</div>
          <div class="card-value">{{ stats.available }}</div>
        </div>
      </div>

      <div class="gradient-card in-use">
        <div class="card-icon">
          <Icon type="ios-people" size="32" />
        </div>
        <div class="card-content">
          <div class="card-title">使用中</div>
          <div class="card-value">{{ stats.occupied }}</div>
        </div>
      </div>

      <div class="gradient-card reserved">
        <div class="card-icon">
          <Icon type="ios-calendar" size="32" />
        </div>
        <div class="card-content">
          <div class="card-title">已预订</div>
          <div class="card-value">{{ stats.reserved }}</div>
        </div>
      </div>

      <div class="gradient-card total">
        <div class="card-icon">
          <Icon type="ios-grid" size="32" />
        </div>
        <div class="card-content">
          <div class="card-title">总桌台数</div>
          <div class="card-value">{{ stats.total }}</div>
        </div>
      </div>
    </div>

    <div class="tables-grid">
      <div 
        v-for="table in tableList" 
        :key="table.id" 
        :class="['table-card', table.status]"
      >
        <div class="table-number">
          <span class="table-prefix">{{ table.area ? getAreaPrefix(table.area) : '' }}</span>{{ table.tableNo }}
        </div>
        <div class="table-capacity">
          <Icon type="ios-person" />
          {{ table.capacity }}人
        </div>
        <div class="table-status">
          {{ getStatusText(table.status) }}
        </div>
        <div class="table-area" v-if="table.area">
          <Icon type="ios-pin" />
          {{ table.area }}
        </div>
        <div class="table-actions">
          <Button type="text" class="action-btn" @click.stop="handleEdit(table)" title="编辑">
            <Icon type="ios-create" size="18" />
          </Button>
          <Button type="text" class="action-btn delete" @click.stop="handleDelete(table)" title="删除">
            <Icon type="ios-trash" size="18" />
          </Button>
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

    <Modal v-model="showModal" :title="isEdit ? '编辑桌台' : '添加桌台'" width="500px" :mask-closable="false" @on-ok="handleSubmit" @on-cancel="handleCancel">
      <Form ref="formRef" :model="tableForm" :rules="formRules" label-width="100px">
        <FormItem label="桌号" prop="tableNo">
          <InputNumber v-model="tableForm.tableNo" :min="1" placeholder="请输入桌号" style="width: 100%" />
        </FormItem>
        <FormItem label="容纳人数" prop="capacity">
          <InputNumber v-model="tableForm.capacity" :min="1" :max="20" placeholder="请输入容纳人数" style="width: 100%" />
        </FormItem>
        <FormItem label="所属区域" prop="area">
          <Select v-model="tableForm.area" placeholder="请选择区域" style="width: 100%">
            <Option v-for="area in areaOptions" :key="area" :value="area">{{ area }}</Option>
          </Select>
        </FormItem>
        <FormItem label="状态" prop="status">
          <RadioGroup v-model="tableForm.status">
            <Radio value="available">空闲</Radio>
            <Radio value="occupied">使用中</Radio>
            <Radio value="reserved">已预订</Radio>
          </RadioGroup>
        </FormItem>
        <FormItem label="描述" prop="description">
          <Input v-model="tableForm.description" type="textarea" :rows="2" placeholder="请输入描述（可选）" />
        </FormItem>
      </Form>
    </Modal>

    <Modal v-model="showDeleteModal" title="确认删除" @on-ok="confirmDelete">
      <p>确定要删除桌台 "<span class="delete-number">{{ deletingTable?.tableNo }}</span>" 吗？此操作不可恢复。</p>
    </Modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { Message, Modal } from 'view-ui-plus'
import { usePagination } from '@/composables/usePagination'
import { useModal } from '@/composables/useModal'
import {
  getTableList,
  createTable,
  updateTable,
  deleteTable as deleteTableApi,
  type TableItem
} from '@/api/table'

interface TableForm {
  id?: number
  tableNo: number
  capacity: number
  status: 'available' | 'occupied' | 'reserved'
  area: string
  description: string
}

const loading = ref(false)
const tableList = ref<TableItem[]>([])
const showDeleteModal = ref(false)
const deletingTable = ref<TableItem | null>(null)

const areaOptions = ['大厅A区', '大厅B区', '包厢区', '散台区', 'VIP区']

const {
  currentPage,
  pageSize,
  total,
  handlePageChange,
  handlePageSizeChange,
  setTotal
} = usePagination(12, 0)

const searchForm = reactive({
  area: '',
  status: ''
})

const tableForm = reactive<TableForm>({
  tableNo: 1,
  capacity: 4,
  status: 'available' as 'available' | 'occupied' | 'reserved',
  area: '',
  description: ''
})

const resetForm = () => {
  tableForm.id = undefined
  tableForm.tableNo = 1
  tableForm.capacity = 4
  tableForm.status = 'available'
  tableForm.area = ''
  tableForm.description = ''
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
  editTitle: '编辑桌台',
  addTitle: '添加桌台',
  onCancelConfirm: resetForm
})

const formRules = {
  tableNo: [{ required: true, message: '请输入桌号', trigger: 'blur' }],
  capacity: [{ required: true, message: '请输入容纳人数', trigger: 'blur' }],
  area: [{ required: true, message: '请选择区域', trigger: 'change' }]
}

const stats = computed(() => {
  let available = 0
  let occupied = 0
  let reserved = 0
  
  tableList.value.forEach(table => {
    if (table.status === 'available') available++
    else if (table.status === 'occupied') occupied++
    else if (table.status === 'reserved') reserved++
  })
  
  return {
    available,
    occupied,
    reserved,
    total: available + occupied + reserved
  }
})

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    'available': '空闲',
    'occupied': '使用中',
    'reserved': '已预订'
  }
  return map[status] || status
}

const getAreaPrefix = (area: string) => {
  const prefixMap: Record<string, string> = {
    '大厅A区': 'A',
    '大厅B区': 'B',
    '包厢区': 'C',
    '散台区': 'D',
    'VIP区': 'V'
  }
  return prefixMap[area] || ''
}

const loadTableList = async () => {
  loading.value = true
  try {
    const params: Record<string, any> = {
      page: currentPage.value,
      pageSize: pageSize.value
    }
    if (searchForm.area) params.area = searchForm.area
    if (searchForm.status) params.status = searchForm.status

    const res = await getTableList(params)
    if (res.code === 200) {
      tableList.value = res.data.list
      setTotal(res.data.total)
    }
  } catch (error) {
    Message.error('桌台列表加载失败')
    console.error('桌台列表加载失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  loadTableList()
  Message.info('搜索完成')
}

const handleReset = () => {
  searchForm.area = ''
  searchForm.status = ''
  currentPage.value = 1
  loadTableList()
  Message.info('已重置搜索条件')
}

const handleEdit = (row: TableItem) => {
  resetForm()
  
  tableForm.id = row.id
  tableForm.tableNo = row.tableNo
  tableForm.capacity = row.capacity
  tableForm.status = row.status
  tableForm.area = row.area
  tableForm.description = row.description
  
  openEditModal()
}

const handleSubmit = () => {
  formRef.value.validate(async (valid: boolean) => {
    if (!valid) return
    
    startSubmit()
    
    try {
      const data = {
        tableNo: tableForm.tableNo,
        capacity: tableForm.capacity,
        status: tableForm.status,
        area: tableForm.area,
        description: tableForm.description
      }
      
      let res
      if (isEdit.value && tableForm.id) {
        res = await updateTable(tableForm.id, data)
      } else {
        res = await createTable(data)
      }
      
      if (res.code === 200) {
        finishSubmit(true, isEdit.value ? '桌台修改成功' : '桌台添加成功')
        loadTableList()
        resetForm()
      } else {
        Message.error(res.message || '操作失败')
        finishSubmit(false)
      }
    } catch (error: any) {
      Message.error(error.message || '操作失败')
      finishSubmit(false)
      console.error('桌台操作失败:', error)
    }
  })
}

const handleDelete = (table: TableItem) => {
  deletingTable.value = table
  showDeleteModal.value = true
}

const confirmDelete = async () => {
  if (deletingTable.value) {
    try {
      const res = await deleteTableApi(deletingTable.value.id)
      if (res.code === 200) {
        Message.success('桌台删除成功')
        loadTableList()
      } else {
        Message.error(res.message || '删除失败')
      }
    } catch (error: any) {
      Message.error(error.message || '删除失败')
      console.error('删除桌台失败:', error)
    }
    showDeleteModal.value = false
    deletingTable.value = null
  }
}

watch([currentPage, pageSize], () => {
  loadTableList()
})

onMounted(() => {
  loadTableList()
})
</script>

<style scoped lang="scss">
.table-manage {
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

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.gradient-card {
  border-radius: 16px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 20px;
  color: #fff;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  }
  
  &.available {
    background: linear-gradient(135deg, #52c41a 0%, #73d13d 100%);
  }
  
  &.in-use {
    background: linear-gradient(135deg, #1890ff 0%, #40a9ff 100%);
  }
  
  &.reserved {
    background: linear-gradient(135deg, #faad14 0%, #ffc53d 100%);
  }
  
  &.total {
    background: linear-gradient(135deg, #722ed1 0%, #9254de 100%);
  }
}

.card-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-content {
  flex: 1;
}

.card-title {
  font-size: 14px;
  opacity: 0.9;
  margin-bottom: 8px;
}

.card-value {
  font-size: 32px;
  font-weight: 700;
}

.tables-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.table-card {
  border-radius: 12px;
  padding: 16px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &.available {
    background: linear-gradient(135deg, #f6ffed 0%, #f0fff0 100%);
    border: 1px solid #b7eb8f;
    
    &:hover {
      background: linear-gradient(135deg, #eaffd6 0%, #d9ffd9 100%);
      transform: scale(1.05);
    }
  }
  
  &.occupied {
    background: linear-gradient(135deg, #e6f7ff 0%, #f0f8ff 100%);
    border: 1px solid #91d5ff;
    
    &:hover {
      background: linear-gradient(135deg, #bae7ff 0%, #cce5ff 100%);
      transform: scale(1.05);
    }
  }
  
  &.reserved {
    background: linear-gradient(135deg, #fffbe6 0%, #fffef0 100%);
    border: 1px solid #ffe58f;
    
    &:hover {
      background: linear-gradient(135deg, #fff5b8 0%, #fff9d9 100%);
      transform: scale(1.05);
    }
  }
}

.table-number {
  font-size: 22px;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 8px;
  
  .table-prefix {
    font-size: 14px;
    color: #667eea;
  }
}

.table-capacity {
  font-size: 13px;
  color: #7f8c8d;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  margin-bottom: 6px;
}

.table-area {
  font-size: 12px;
  color: #7f8c8d;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  margin-bottom: 6px;
}

.table-status {
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 12px;
  display: inline-block;
  
  .available & {
    background: #52c41a;
    color: #fff;
  }
  
  .occupied & {
    background: #1890ff;
    color: #fff;
  }
  
  .reserved & {
    background: #faad14;
    color: #fff;
  }
}

.table-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed rgba(0, 0, 0, 0.1);
}

.action-btn {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.8);
  transition: all 0.2s ease;
  
  &:hover {
    background: #667eea;
    color: #fff;
    transform: scale(1.1);
  }
  
  &.delete:hover {
    background: #ff4d4f;
    color: #fff;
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

.delete-number {
  font-weight: 600;
  color: #ff4d4f;
}
</style>