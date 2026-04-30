<template>
  <div class="table-manage">
    <div class="page-header">
      <h2 class="page-title">桌台管理</h2>
      <div class="header-actions">
        <Button type="primary" @click="showAddModal = true">
          <Icon type="ios-add" />
          添加桌台
        </Button>
      </div>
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
          <div class="card-value">{{ stats.inUse }}</div>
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

    <div class="zones-container">
      <div v-for="zone in zones" :key="zone.id" class="zone-section">
        <div class="zone-header">
          <h3 class="zone-title">{{ zone.name }}</h3>
          <span class="zone-count">
            {{ getZoneUsedTables(zone) }}/{{ zone.tables.length }} 桌
          </span>
        </div>

        <div class="tables-grid">
          <div 
            v-for="table in zone.tables" 
            :key="table.id" 
            :class="['table-card', table.status]"
          >
            <div class="table-number">{{ table.number }}</div>
            <div class="table-capacity">
              <Icon type="ios-person" />
              {{ table.capacity }}人
            </div>
            <div class="table-status">
              {{ getStatusText(table.status) }}
            </div>
            <div class="table-actions">
              <Button type="text" class="action-btn" @click.stop="editTable(table)" title="编辑">
                <Icon type="ios-create" size="18" />
              </Button>
              <Button type="text" class="action-btn delete" @click.stop="deleteTable(table)" title="删除">
                <Icon type="ios-trash" size="18" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <Modal v-model="showAddModal" title="添加桌台" @on-ok="handleAddTable" width="500px">
      <Form ref="addFormRef" :model="addForm" :rules="addRules" label-width="100px">
        <FormItem label="桌号" prop="number">
          <Input v-model="addForm.number" placeholder="请输入桌号" />
        </FormItem>
        <FormItem label="容纳人数" prop="capacity">
          <InputNumber v-model="addForm.capacity" :min="1" :max="20" placeholder="请输入容纳人数" style="width: 100%" />
        </FormItem>
        <FormItem label="所属区域" prop="zoneId">
          <Select v-model="addForm.zoneId" placeholder="请选择区域" style="width: 100%">
            <Option v-for="zone in zones" :key="zone.id" :value="zone.id">{{ zone.name }}</Option>
          </Select>
        </FormItem>
      </Form>
    </Modal>

    <Modal v-model="showTableModal" title="编辑桌台" @on-ok="handleUpdateTable" width="500px">
      <Form ref="tableFormRef" :model="tableForm" :rules="tableRules" label-width="100px">
        <FormItem label="桌号" prop="number">
          <Input v-model="tableForm.number" placeholder="请输入桌号" />
        </FormItem>
        <FormItem label="容纳人数" prop="capacity">
          <InputNumber v-model="tableForm.capacity" :min="1" :max="20" placeholder="请输入容纳人数" style="width: 100%" />
        </FormItem>
        <FormItem label="状态" prop="status">
          <RadioGroup v-model="tableForm.status">
            <Radio label="available">空闲</Radio>
            <Radio label="in-use">使用中</Radio>
            <Radio label="reserved">已预订</Radio>
          </RadioGroup>
        </FormItem>
      </Form>
    </Modal>

    <Modal v-model="showDeleteModal" title="确认删除" @on-ok="confirmDelete">
      <p>确定要删除桌台 "<span class="delete-number">{{ deletingTable?.number }}</span>" 吗？此操作不可恢复。</p>
    </Modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { Message } from 'view-ui-plus'

interface Table {
  id: number
  number: string
  capacity: number
  status: 'available' | 'in-use' | 'reserved'
  zoneId: number
}

interface Zone {
  id: number
  name: string
  tables: Table[]
}

const zones = ref<Zone[]>([
  {
    id: 1,
    name: 'A区-大厅',
    tables: [
      { id: 1, number: 'A1', capacity: 4, status: 'available', zoneId: 1 },
      { id: 2, number: 'A2', capacity: 6, status: 'in-use', zoneId: 1 },
      { id: 3, number: 'A3', capacity: 4, status: 'available', zoneId: 1 },
      { id: 4, number: 'A4', capacity: 8, status: 'reserved', zoneId: 1 },
      { id: 5, number: 'A5', capacity: 4, status: 'in-use', zoneId: 1 },
      { id: 6, number: 'A6', capacity: 6, status: 'available', zoneId: 1 }
    ]
  },
  {
    id: 2,
    name: 'B区-散桌',
    tables: [
      { id: 7, number: 'B1', capacity: 2, status: 'available', zoneId: 2 },
      { id: 8, number: 'B2', capacity: 2, status: 'in-use', zoneId: 2 },
      { id: 9, number: 'B3', capacity: 4, status: 'available', zoneId: 2 },
      { id: 10, number: 'B4', capacity: 2, status: 'available', zoneId: 2 },
      { id: 11, number: 'B5', capacity: 4, status: 'in-use', zoneId: 2 }
    ]
  },
  {
    id: 3,
    name: 'C区-包厢',
    tables: [
      { id: 12, number: 'C1', capacity: 10, status: 'in-use', zoneId: 3 },
      { id: 13, number: 'C2', capacity: 12, status: 'reserved', zoneId: 3 },
      { id: 14, number: 'C3', capacity: 8, status: 'available', zoneId: 3 },
      { id: 15, number: 'C4', capacity: 16, status: 'available', zoneId: 3 }
    ]
  }
])

const stats = computed(() => {
  let available = 0
  let inUse = 0
  let reserved = 0
  
  zones.value.forEach(zone => {
    zone.tables.forEach(table => {
      if (table.status === 'available') available++
      else if (table.status === 'in-use') inUse++
      else if (table.status === 'reserved') reserved++
    })
  })
  
  return {
    available,
    inUse,
    reserved,
    total: available + inUse + reserved
  }
})

const showAddModal = ref(false)
const showTableModal = ref(false)
const showDeleteModal = ref(false)
const addFormRef = ref()
const tableFormRef = ref()
const currentTable = ref<Table | null>(null)
const deletingTable = ref<Table | null>(null)

const addForm = reactive({
  number: '',
  capacity: 4,
  zoneId: 1
})

const tableForm = reactive({
  number: '',
  capacity: 4,
  status: 'available' as 'available' | 'in-use' | 'reserved'
})

const addRules = {
  number: [{ required: true, message: '请输入桌号', trigger: 'blur' }],
  capacity: [{ required: true, message: '请输入容纳人数', trigger: 'blur' }],
  zoneId: [{ required: true, message: '请选择区域', trigger: 'change' }]
}

const tableRules = {
  number: [{ required: true, message: '请输入桌号', trigger: 'blur' }],
  capacity: [{ required: true, message: '请输入容纳人数', trigger: 'blur' }]
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    'available': '空闲',
    'in-use': '使用中',
    'reserved': '已预订'
  }
  return map[status] || status
}

const getZoneUsedTables = (zone: Zone) => {
  return zone.tables.filter(t => t.status === 'in-use' || t.status === 'reserved').length
}

const editTable = (table: Table) => {
  currentTable.value = table
  tableForm.number = table.number
  tableForm.capacity = table.capacity
  tableForm.status = table.status
  showTableModal.value = true
}

const deleteTable = (table: Table) => {
  deletingTable.value = table
  showDeleteModal.value = true
}

const confirmDelete = () => {
  if (deletingTable.value) {
    for (const zone of zones.value) {
      const index = zone.tables.findIndex(t => t.id === deletingTable.value!.id)
      if (index !== -1) {
        zone.tables.splice(index, 1)
        Message.success('桌台删除成功')
        break
      }
    }
    showDeleteModal.value = false
    deletingTable.value = null
  }
}

const handleAddTable = () => {
  addFormRef.value?.validate((valid: boolean) => {
    if (valid) {
      const zone = zones.value.find(z => z.id === addForm.zoneId)
      if (zone) {
        const newTable: Table = {
          id: Date.now(),
          number: addForm.number,
          capacity: addForm.capacity,
          status: 'available',
          zoneId: addForm.zoneId
        }
        zone.tables.push(newTable)
        Message.success('桌台添加成功')
        showAddModal.value = false
        addForm.number = ''
        addForm.capacity = 4
        addForm.zoneId = 1
      }
    }
  })
}

const handleUpdateTable = () => {
  tableFormRef.value?.validate((valid: boolean) => {
    if (valid && currentTable.value) {
      for (const zone of zones.value) {
        const index = zone.tables.findIndex(t => t.id === currentTable.value!.id)
        if (index !== -1) {
          zone.tables[index].number = tableForm.number
          zone.tables[index].capacity = tableForm.capacity
          zone.tables[index].status = tableForm.status
          Message.success('桌台更新成功')
          showTableModal.value = false
          currentTable.value = null
          return
        }
      }
    }
  })
}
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

.zones-container {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.zone-section {
  background: #ffffff;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.zone-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.zone-title {
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
  margin: 0;
}

.zone-count {
  font-size: 14px;
  color: #7f8c8d;
  padding: 4px 12px;
  background: #f5f5f5;
  border-radius: 20px;
}

.tables-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 16px;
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
  
  &.in-use {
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
  font-size: 20px;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 8px;
}

.table-capacity {
  font-size: 13px;
  color: #7f8c8d;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  margin-bottom: 8px;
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
  
  .in-use & {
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

.delete-number {
  font-weight: 600;
  color: #ff4d4f;
}
</style>