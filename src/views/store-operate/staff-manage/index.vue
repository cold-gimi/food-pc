<template>
  <div class="staff-manage">
    <div class="page-header">
      <h2 class="page-title">员工管理</h2>
      <div class="header-actions">
        <Button @click="showScheduleModal = true">
          <Icon type="ios-calendar" />
          排班管理
        </Button>
        <Button type="primary" @click="openAddModal">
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
          <FormItem label="状态">
            <Select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 150px">
              <Option :value="1">在职</Option>
              <Option :value="0">离职</Option>
            </Select>
          </FormItem>
          <FormItem label="姓名">
            <Input v-model="searchForm.keyword" placeholder="请输入姓名" clearable style="width: 180px" />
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
      <div v-for="staff in staffList" :key="staff.id" class="staff-card">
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
          <div class="staff-role">{{ getRoleLabel(staff.role) }}</div>
        </div>

        <div class="card-divider"></div>

        <div class="card-stats">
          <div class="stat-item">
            <div class="stat-value">{{ staff.phone }}</div>
            <div class="stat-label">联系电话</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">
              <Tag :color="staff.status === 1 ? 'green' : 'default'">
                {{ staff.status === 1 ? '在职' : '离职' }}
              </Tag>
            </div>
            <div class="stat-label">状态</div>
          </div>
        </div>

        <div class="card-footer">
          <div class="info-row">
            <div class="info-item">
              <span class="info-label">邮箱：</span>
              <span class="info-value">{{ staff.email || '-' }}</span>
            </div>
          </div>
          <div class="info-row">
            <div class="info-item">
              <span class="info-label">入职日期：</span>
              <span class="info-value">{{ staff.entryDate || '-' }}</span>
            </div>
          </div>
          <div class="card-actions">
            <Button type="text" class="action-btn edit" @click="handleEdit(staff)" title="编辑">
              <Icon type="ios-create" size="18" />
            </Button>
            <Button type="text" class="action-btn delete" @click="handleDelete(staff)" title="删除">
              <Icon type="ios-trash" size="18" />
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

    <Modal v-model="showModal" :title="isEdit ? '编辑员工' : '添加员工'" width="600px" :mask-closable="false" @on-ok="handleSubmit" @on-cancel="handleCancel">
      <Form ref="formRef" :model="staffForm" :rules="formRules" label-width="100px">
        <FormItem label="姓名" prop="name">
          <Input v-model="staffForm.name" placeholder="请输入姓名" />
        </FormItem>
        <FormItem label="性别" prop="gender">
          <RadioGroup v-model="staffForm.gender">
            <Radio label="male">男</Radio>
            <Radio label="female">女</Radio>
          </RadioGroup>
        </FormItem>
        <FormItem label="角色" prop="role">
          <Select v-model="staffForm.role" placeholder="请选择角色" style="width: 100%">
            <Option v-for="role in roleOptions" :key="role.value" :value="role.value">{{ role.label }}</Option>
          </Select>
        </FormItem>
        <FormItem label="电话" prop="phone">
          <Input v-model="staffForm.phone" placeholder="请输入联系电话" />
        </FormItem>
        <FormItem label="邮箱" prop="email">
          <Input v-model="staffForm.email" placeholder="请输入邮箱（可选）" />
        </FormItem>
        <FormItem label="地址" prop="address">
          <Input v-model="staffForm.address" type="textarea" :rows="2" placeholder="请输入地址（可选）" />
        </FormItem>
        <FormItem label="入职日期" prop="entryDate">
          <DatePicker v-model="staffForm.entryDate" type="date" placeholder="请选择入职日期" style="width: 100%" />
        </FormItem>
        <FormItem label="状态" prop="status">
          <RadioGroup v-model="staffForm.status">
            <Radio :label="1">在职</Radio>
            <Radio :label="0">离职</Radio>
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
                  <div class="role">{{ getRoleLabel(staff.role) }}</div>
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
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, onMounted } from 'vue'
import { Message, Modal } from 'view-ui-plus'
import { usePagination } from '@/composables/usePagination'
import { useModal } from '@/composables/useModal'
import {
  getStaffList,
  createStaff,
  updateStaff,
  deleteStaff,
  type StaffItem
} from '@/api/staff'

interface StaffForm {
  id?: number
  name: string
  gender: 'male' | 'female'
  phone: string
  role: 'manager' | 'waiter' | 'chef' | 'cashier'
  status: number
  avatar: string
  email: string
  address: string
  entryDate: string
}

const loading = ref(false)
const staffList = ref<StaffItem[]>([])

const {
  currentPage,
  pageSize,
  total,
  handlePageChange,
  handlePageSizeChange,
  setTotal
} = usePagination(10, 0)

const roleOptions = [
  { label: '店长', value: 'manager' },
  { label: '厨师', value: 'chef' },
  { label: '服务员', value: 'waiter' },
  { label: '收银员', value: 'cashier' }
]

const getRoleLabel = (role: string) => {
  const option = roleOptions.find(o => o.value === role)
  return option ? option.label : role
}

const searchForm = reactive({
  role: '',
  status: null as number | null,
  keyword: ''
})

const staffForm = reactive<StaffForm>({
  name: '',
  gender: 'male' as 'male' | 'female',
  phone: '',
  role: 'waiter' as 'manager' | 'waiter' | 'chef' | 'cashier',
  status: 1,
  avatar: '',
  email: '',
  address: '',
  entryDate: ''
})

const resetForm = () => {
  staffForm.id = undefined
  staffForm.name = ''
  staffForm.gender = 'male'
  staffForm.phone = ''
  staffForm.role = 'waiter'
  staffForm.status = 1
  staffForm.avatar = ''
  staffForm.email = ''
  staffForm.address = ''
  staffForm.entryDate = ''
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
  editTitle: '编辑员工',
  addTitle: '添加员工',
  onCancelConfirm: resetForm
})

const formRules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

const loadStaffList = async () => {
  loading.value = true
  try {
    const params: Record<string, any> = {
      page: currentPage.value,
      pageSize: pageSize.value
    }
    if (searchForm.role) params.role = searchForm.role
    if (searchForm.status !== null) params.status = searchForm.status
    if (searchForm.keyword) params.keyword = searchForm.keyword

    const res = await getStaffList(params)
    if (res.code === 200) {
      staffList.value = res.data.list
      setTotal(res.data.total)
    }
  } catch (error) {
    Message.error('员工列表加载失败')
    console.error('员工列表加载失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  loadStaffList()
  Message.info('搜索完成')
}

const handleReset = () => {
  searchForm.role = ''
  searchForm.status = null
  searchForm.keyword = ''
  currentPage.value = 1
  loadStaffList()
  Message.info('已重置搜索条件')
}

const handleEdit = (row: StaffItem) => {
  resetForm()
  
  staffForm.id = row.id
  staffForm.name = row.name
  staffForm.gender = row.gender
  staffForm.phone = row.phone
  staffForm.role = row.role
  staffForm.status = row.status
  staffForm.avatar = row.avatar
  staffForm.email = row.email
  staffForm.address = row.address
  staffForm.entryDate = row.entryDate
  
  openEditModal()
}

const handleSubmit = () => {
  formRef.value.validate(async (valid: boolean) => {
    if (!valid) return
    
    startSubmit()
    
    try {
      const data = {
        name: staffForm.name,
        gender: staffForm.gender,
        phone: staffForm.phone,
        role: staffForm.role,
        status: staffForm.status,
        avatar: staffForm.avatar,
        email: staffForm.email,
        address: staffForm.address,
        entryDate: staffForm.entryDate
      }
      
      let res
      if (isEdit.value && staffForm.id) {
        res = await updateStaff(staffForm.id, data)
      } else {
        res = await createStaff(data)
      }
      
      if (res.code === 200) {
        finishSubmit(true, isEdit.value ? '员工修改成功' : '员工添加成功')
        loadStaffList()
        resetForm()
      } else {
        Message.error(res.message || '操作失败')
        finishSubmit(false)
      }
    } catch (error: any) {
      Message.error(error.message || '操作失败')
      finishSubmit(false)
      console.error('员工操作失败:', error)
    }
  })
}

const handleDelete = (row: StaffItem) => {
  Modal.confirm({
    title: '删除确认',
    content: `确定要删除员工【${row.name}】吗？`,
    onOk: async () => {
      try {
        const res = await deleteStaff(row.id)
        if (res.code === 200) {
          Message.success('删除成功')
          loadStaffList()
        } else {
          Message.error(res.message || '删除失败')
        }
      } catch (error: any) {
        Message.error(error.message || '删除失败')
        console.error('删除员工失败:', error)
      }
    }
  })
}

const showScheduleModal = ref(false)
const selectedDate = ref(new Date())
const staffScheduleMap = reactive<Record<number, string>>({})

const handleDateChange = () => {
  Message.info(`已选择日期: ${selectedDate.value}`)
}

const saveSchedule = () => {
  Message.success('排班保存成功')
  showScheduleModal.value = false
}

watch([currentPage, pageSize], () => {
  loadStaffList()
})

onMounted(() => {
  loadStaffList()
})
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
  margin-bottom: 24px;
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
  font-size: 14px;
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
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.info-row {
  margin-bottom: 8px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
}

.info-label {
  color: #7f8c8d;
}

.info-value {
  color: #2c3e50;
}

.card-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 12px;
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

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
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