<template>
  <div class="staff-manage">
    <div class="page-header">
      <h2 class="page-title">员工管理</h2>
      <div class="header-actions">
        <Button @click="showScheduleModal = true">
          <Icon type="ios-calendar" />
          排班管理
        </Button>
        <Button type="primary" @click="showAddModal = true">
          <Icon type="ios-add" />
          添加员工
        </Button>
      </div>
    </div>

    <div class="search-section">
      <Card>
        <Form :model="searchForm" inline class="search-form">
          <FormItem label="角色">
            <Select v-model="searchForm.role" placeholder="请选择角色" clearable style="width: 150px">
              <Option v-for="role in roleOptions" :key="role.value" :value="role.value">{{ role.label }}</Option>
            </Select>
          </FormItem>
          <FormItem label="门店">
            <Select v-model="searchForm.store" placeholder="请选择门店" clearable style="width: 150px">
              <Option v-for="store in storeOptions" :key="store.value" :value="store.value">{{ store.label }}</Option>
            </Select>
          </FormItem>
          <FormItem label="状态">
            <Select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 150px">
              <Option value="active">在职</Option>
              <Option value="inactive">离职</Option>
            </Select>
          </FormItem>
          <FormItem label="姓名">
            <Input v-model="searchForm.name" placeholder="请输入姓名" clearable style="width: 180px" />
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

    <div class="staff-grid">
      <div v-for="staff in filteredStaffList" :key="staff.id" class="staff-card">
        <div class="card-avatar">
          <Avatar :size="80" :src="staff.avatar">
            <Icon type="ios-person" size="40" />
          </Avatar>
        </div>
        
        <div class="card-info">
          <div class="staff-name">
            {{ staff.name }}
            <span :class="['gender-tag', staff.gender]">
              {{ staff.gender === 'male' ? '男' : '女' }}
            </span>
          </div>
          <div class="staff-role">{{ staff.role }}</div>
        </div>

        <div class="card-divider"></div>

        <div class="card-stats">
          <div class="stat-item">
            <div class="stat-value">¥{{ staff.todayPerformance.toLocaleString() }}</div>
            <div class="stat-label">今日业绩</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ staff.todayOrders }}</div>
            <div class="stat-label">今日订单</div>
          </div>
        </div>

        <div class="card-footer">
          <div class="schedule-info">
            <div class="today-schedule-label">今日排班</div>
            <div class="today-schedule-value" @click="openTodaySchedule(staff)">
              <Icon type="ios-calendar" />
              <span>{{ getScheduleText(staff.todaySchedule || 'morning') }}</span>
              <Icon type="ios-arrow-forward" size="14" />
            </div>
          </div>
          <div class="card-actions">
            <Button type="text" class="action-btn edit" @click="editStaff(staff)" title="编辑">
              <Icon type="ios-create" size="18" />
            </Button>
            <Button type="text" class="action-btn delete" @click="deleteStaff(staff)" title="删除">
              <Icon type="ios-trash" size="18" />
            </Button>
          </div>
        </div>
      </div>
    </div>

    <Modal v-model="showAddModal" title="添加员工" @on-ok="handleAddStaff" width="600px">
      <Form ref="addFormRef" :model="addForm" :rules="addRules" label-width="100px">
        <FormItem label="姓名" prop="name">
          <Input v-model="addForm.name" placeholder="请输入姓名" />
        </FormItem>
        <FormItem label="性别" prop="gender">
          <RadioGroup v-model="addForm.gender">
            <Radio label="male">男</Radio>
            <Radio label="female">女</Radio>
          </RadioGroup>
        </FormItem>
        <FormItem label="角色" prop="role">
          <Select v-model="addForm.role" placeholder="请选择角色" style="width: 100%">
            <Option v-for="role in roleOptions" :key="role.value" :value="role.value">{{ role.label }}</Option>
          </Select>
        </FormItem>
        <FormItem label="所属门店" prop="store">
          <Select v-model="addForm.store" placeholder="请选择门店" style="width: 100%">
            <Option v-for="store in storeOptions" :key="store.value" :value="store.value">{{ store.label }}</Option>
          </Select>
        </FormItem>
        <FormItem label="状态" prop="status">
          <RadioGroup v-model="addForm.status">
            <Radio label="active">在职</Radio>
            <Radio label="inactive">离职</Radio>
          </RadioGroup>
        </FormItem>
      </Form>
    </Modal>

    <Modal v-model="showScheduleModal" title="排班管理" width="800px" :footer-hide="true">
      <div class="schedule-modal-content">
        <div class="schedule-calendar">
          <DatePicker 
            v-model="selectedDate" 
            type="date" 
            placeholder="选择日期" 
            style="width: 200px; margin-bottom: 16px;"
            @on-change="handleDateChange"
          />
          
          <div class="schedule-list">
            <div v-for="staff in staffList" :key="staff.id" class="schedule-item">
              <div class="staff-info">
                <Avatar :size="40" :src="staff.avatar">
                  <Icon type="ios-person" size="20" />
                </Avatar>
                <div class="staff-details">
                  <div class="name">{{ staff.name }}</div>
                  <div class="role">{{ staff.role }}</div>
                </div>
              </div>
              <div class="schedule-time">
                <Select v-model="staffScheduleMap[staff.id]" placeholder="选择班次" style="width: 150px">
                  <Option value="morning">早班 (8:00-16:00)</Option>
                  <Option value="afternoon">中班 (12:00-20:00)</Option>
                  <Option value="evening">晚班 (16:00-24:00)</Option>
                  <Option value="day">全天 (9:00-18:00)</Option>
                  <Option value="off">休息</Option>
                </Select>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-footer" style="margin-top: 20px; text-align: right;">
        <Button @click="showScheduleModal = false" style="margin-right: 8px;">取消</Button>
        <Button type="primary" @click="saveSchedule">保存排班</Button>
      </div>
    </Modal>

    <Modal v-model="showTodayScheduleModal" :title="`${currentStaff?.name || ''} - 今日排班`" width="500px">
      <div v-if="currentStaff" class="today-schedule-content">
        <div class="staff-info-row">
          <Avatar :size="60" :src="currentStaff.avatar">
            <Icon type="ios-person" size="30" />
          </Avatar>
          <div class="staff-info-details">
            <div class="name">{{ currentStaff.name }}</div>
            <div class="role">{{ currentStaff.role }}</div>
          </div>
        </div>
        
        <div class="schedule-section">
          <h4 class="section-title">今日排班</h4>
          <Select v-model="todayScheduleType" placeholder="选择今日班次" style="width: 100%">
            <Option value="morning">早班 (8:00-16:00)</Option>
            <Option value="afternoon">中班 (12:00-20:00)</Option>
            <Option value="evening">晚班 (16:00-24:00)</Option>
            <Option value="day">全天 (9:00-18:00)</Option>
            <Option value="off">休息</Option>
          </Select>
        </div>

        <div class="schedule-section">
          <h4 class="section-title">本周排班</h4>
          <div class="week-schedule">
            <div v-for="(day, index) in weekDays" :key="index" :class="['day-item', { today: index === 0 }]">
              <div class="day-name">{{ day.name }}</div>
              <div class="day-schedule">{{ getScheduleText(day.schedule) }}</div>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <Button @click="showTodayScheduleModal = false">取消</Button>
        <Button type="primary" @click="saveTodaySchedule">确认</Button>
      </template>
    </Modal>

    <Modal v-model="showEditModal" title="编辑员工" @on-ok="handleEditStaff" width="600px">
      <Form ref="editFormRef" :model="editForm" :rules="editRules" label-width="100px">
        <FormItem label="姓名" prop="name">
          <Input v-model="editForm.name" placeholder="请输入姓名" />
        </FormItem>
        <FormItem label="性别" prop="gender">
          <RadioGroup v-model="editForm.gender">
            <Radio label="male">男</Radio>
            <Radio label="female">女</Radio>
          </RadioGroup>
        </FormItem>
        <FormItem label="角色" prop="role">
          <Select v-model="editForm.role" placeholder="请选择角色" style="width: 100%">
            <Option v-for="role in roleOptions" :key="role.value" :value="role.value">{{ role.label }}</Option>
          </Select>
        </FormItem>
        <FormItem label="所属门店" prop="store">
          <Select v-model="editForm.store" placeholder="请选择门店" style="width: 100%">
            <Option v-for="store in storeOptions" :key="store.value" :value="store.value">{{ store.label }}</Option>
          </Select>
        </FormItem>
        <FormItem label="状态" prop="status">
          <RadioGroup v-model="editForm.status">
            <Radio label="active">在职</Radio>
            <Radio label="inactive">离职</Radio>
          </RadioGroup>
        </FormItem>
      </Form>
    </Modal>

    <Modal v-model="showDeleteModal" title="确认删除" @on-ok="confirmDelete">
      <p>确定要删除员工 "<span class="delete-name">{{ deletingStaff?.name }}</span>" 吗？此操作不可恢复。</p>
    </Modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { Message } from 'view-ui-plus'

interface Staff {
  id: number
  name: string
  gender: 'male' | 'female'
  role: string
  store: string
  status: 'active' | 'inactive'
  avatar: string
  todayPerformance: number
  todayOrders: number
  todaySchedule: string
}

const staffList = ref<Staff[]>([
  {
    id: 1,
    name: '张三',
    gender: 'male',
    role: '店长',
    store: '总店',
    status: 'active',
    avatar: '',
    todayPerformance: 12580,
    todayOrders: 45,
    todaySchedule: 'morning'
  },
  {
    id: 2,
    name: '李四',
    gender: 'female',
    role: '服务员',
    store: '总店',
    status: 'active',
    avatar: '',
    todayPerformance: 8960,
    todayOrders: 32,
    todaySchedule: 'afternoon'
  },
  {
    id: 3,
    name: '王五',
    gender: 'male',
    role: '厨师',
    store: '总店',
    status: 'active',
    avatar: '',
    todayPerformance: 0,
    todayOrders: 0,
    todaySchedule: 'day'
  },
  {
    id: 4,
    name: '赵六',
    gender: 'female',
    role: '收银员',
    store: '分店一',
    status: 'active',
    avatar: '',
    todayPerformance: 15680,
    todayOrders: 56,
    todaySchedule: 'evening'
  },
  {
    id: 5,
    name: '钱七',
    gender: 'male',
    role: '服务员',
    store: '分店一',
    status: 'inactive',
    avatar: '',
    todayPerformance: 0,
    todayOrders: 0,
    todaySchedule: 'off'
  },
  {
    id: 6,
    name: '孙八',
    gender: 'female',
    role: '店长',
    store: '分店二',
    status: 'active',
    avatar: '',
    todayPerformance: 9860,
    todayOrders: 38,
    todaySchedule: 'morning'
  }
])

const roleOptions = [
  { label: '店长', value: '店长' },
  { label: '厨师', value: '厨师' },
  { label: '服务员', value: '服务员' },
  { label: '收银员', value: '收银员' },
  { label: '保洁', value: '保洁' }
]

const storeOptions = [
  { label: '总店', value: '总店' },
  { label: '分店一', value: '分店一' },
  { label: '分店二', value: '分店二' },
  { label: '分店三', value: '分店三' }
]

const searchForm = reactive({
  role: '',
  store: '',
  status: '',
  name: ''
})

const filteredStaffList = computed(() => {
  return staffList.value.filter(staff => {
    const roleMatch = !searchForm.role || staff.role === searchForm.role
    const storeMatch = !searchForm.store || staff.store === searchForm.store
    const statusMatch = !searchForm.status || staff.status === searchForm.status
    const nameMatch = !searchForm.name || staff.name.includes(searchForm.name)
    return roleMatch && storeMatch && statusMatch && nameMatch
  })
})

const showAddModal = ref(false)
const showScheduleModal = ref(false)
const showTodayScheduleModal = ref(false)
const showEditModal = ref(false)
const showDeleteModal = ref(false)
const addFormRef = ref()
const editFormRef = ref()
const currentStaff = ref<Staff | null>(null)
const editingStaffId = ref<number | null>(null)
const deletingStaff = ref<Staff | null>(null)
const selectedDate = ref(new Date())
const todayScheduleType = ref('morning')

const staffScheduleMap = reactive<Record<number, string>>({})

const weekDays = ref([
  { name: '今天', schedule: 'morning' },
  { name: '明天', schedule: 'afternoon' },
  { name: '周三', schedule: 'evening' },
  { name: '周四', schedule: 'day' },
  { name: '周五', schedule: 'morning' },
  { name: '周六', schedule: 'off' },
  { name: '周日', schedule: 'off' }
])

const addForm = reactive({
  name: '',
  gender: 'male' as 'male' | 'female',
  role: '',
  store: '',
  status: 'active' as 'active' | 'inactive'
})

const editForm = reactive({
  name: '',
  gender: 'male' as 'male' | 'female',
  role: '',
  store: '',
  status: 'active' as 'active' | 'inactive'
})

const addRules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
  store: [{ required: true, message: '请选择门店', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

const editRules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
  store: [{ required: true, message: '请选择门店', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

const handleSearch = () => {
  Message.info('搜索完成')
}

const handleReset = () => {
  searchForm.role = ''
  searchForm.store = ''
  searchForm.status = ''
  searchForm.name = ''
  Message.info('已重置搜索条件')
}

const handleAddStaff = () => {
  addFormRef.value?.validate((valid: boolean) => {
    if (valid) {
      const newStaff: Staff = {
        id: Date.now(),
        name: addForm.name,
        gender: addForm.gender,
        role: addForm.role,
        store: addForm.store,
        status: addForm.status,
        avatar: '',
        todayPerformance: 0,
        todayOrders: 0,
        todaySchedule: 'morning'
      }
      staffList.value.push(newStaff)
      Message.success('员工添加成功')
      showAddModal.value = false
      addForm.name = ''
      addForm.gender = 'male'
      addForm.role = ''
      addForm.store = ''
      addForm.status = 'active'
    }
  })
}

const editStaff = (staff: Staff) => {
  editingStaffId.value = staff.id
  editForm.name = staff.name
  editForm.gender = staff.gender
  editForm.role = staff.role
  editForm.store = staff.store
  editForm.status = staff.status
  showEditModal.value = true
}

const handleEditStaff = () => {
  editFormRef.value?.validate((valid: boolean) => {
    if (valid && editingStaffId.value !== null) {
      const index = staffList.value.findIndex(s => s.id === editingStaffId.value)
      if (index !== -1) {
        staffList.value[index].name = editForm.name
        staffList.value[index].gender = editForm.gender
        staffList.value[index].role = editForm.role
        staffList.value[index].store = editForm.store
        staffList.value[index].status = editForm.status
        Message.success('员工更新成功')
        showEditModal.value = false
        editingStaffId.value = null
      }
    }
  })
}

const deleteStaff = (staff: Staff) => {
  deletingStaff.value = staff
  showDeleteModal.value = true
}

const confirmDelete = () => {
  if (deletingStaff.value) {
    const index = staffList.value.findIndex(s => s.id === deletingStaff.value!.id)
    if (index !== -1) {
      staffList.value.splice(index, 1)
      Message.success('员工删除成功')
    }
    showDeleteModal.value = false
    deletingStaff.value = null
  }
}

const handleDateChange = () => {
  Message.info(`已选择日期: ${selectedDate.value}`)
}

const saveSchedule = () => {
  Message.success('排班保存成功')
  showScheduleModal.value = false
}

const openTodaySchedule = (staff: Staff) => {
  currentStaff.value = staff
  todayScheduleType.value = 'morning'
  showTodayScheduleModal.value = true
}

const getScheduleText = (schedule: string) => {
  const map: Record<string, string> = {
    'morning': '早班',
    'afternoon': '中班',
    'evening': '晚班',
    'day': '全天',
    'off': '休息'
  }
  return map[schedule] || schedule
}

const saveTodaySchedule = () => {
  Message.success(`${currentStaff.value?.name} 今日排班已更新`)
  showTodayScheduleModal.value = false
  currentStaff.value = null
}
</script>

<style scoped lang="scss">
.staff-manage {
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

.staff-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
}

.staff-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
  align-items: center;
  transition: all 0.3s ease;
  
  &:hover {
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    transform: translateY(-4px);
  }
}

.card-avatar {
  margin-bottom: 16px;
  
  .ivu-avatar {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  }
}

.card-info {
  text-align: center;
  margin-bottom: 16px;
}

.staff-name {
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.gender-tag {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 10px;
  
  &.male {
    background: #e6f7ff;
    color: #1890ff;
  }
  
  &.female {
    background: #fff0f6;
    color: #eb2f96;
  }
}

.staff-role {
  font-size: 14px;
  color: #7f8c8d;
}

.card-divider {
  width: 100%;
  height: 1px;
  background: #f0f0f0;
  margin: 16px 0;
}

.card-stats {
  display: flex;
  justify-content: space-around;
  width: 100%;
  margin-bottom: 16px;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 20px;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 13px;
  color: #7f8c8d;
}

.card-footer {
  width: 100%;
  text-align: center;
}

.schedule-modal-content {
  max-height: 500px;
  overflow-y: auto;
}

.schedule-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.schedule-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #fafbfc;
  border-radius: 12px;
  transition: all 0.3s ease;
  
  &:hover {
    background: #f0f2f5;
  }
}

.staff-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.staff-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.staff-details .name {
  font-size: 14px;
  font-weight: 600;
  color: #2c3e50;
}

.staff-details .role {
  font-size: 12px;
  color: #7f8c8d;
}

.today-schedule-content {
  padding: 8px 0;
}

.staff-info-row {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
  padding: 16px;
  background: #fafbfc;
  border-radius: 12px;
}

.staff-info-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.staff-info-details .name {
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
}

.staff-info-details .role {
  font-size: 14px;
  color: #7f8c8d;
}

.schedule-section {
  margin-bottom: 20px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 12px;
}

.week-schedule {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
}

.day-item {
  text-align: center;
  padding: 12px 8px;
  background: #fafbfc;
  border-radius: 8px;
  transition: all 0.3s ease;
  
  &.today {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    
    .day-name, .day-schedule {
      color: #fff;
    }
  }
  
  &:hover:not(.today) {
    background: #f0f2f5;
  }
}

.day-name {
  font-size: 12px;
  font-weight: 500;
  color: #7f8c8d;
  margin-bottom: 4px;
}

.day-schedule {
  font-size: 13px;
  font-weight: 600;
  color: #2c3e50;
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

.card-footer {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.schedule-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.today-schedule-label {
  font-size: 12px;
  color: #7f8c8d;
}

.today-schedule-value {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 8px;
  color: #fff;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    transform: scale(1.02);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  }
  
  .ivu-icon {
    font-size: 14px;
  }
}

.card-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  transition: all 0.3s ease;
  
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

.delete-name {
  font-weight: 600;
  color: #ff4d4f;
}
</style>