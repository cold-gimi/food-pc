<template>
  <div class="member-manage">
    <div class="stats-grid">
      <div class="stat-card total">
        <div class="card-icon">
          <Icon type="ios-people" :size="32" />
        </div>
        <div class="card-content">
          <div class="card-title">总会员数</div>
          <div class="card-value">{{ formatNumber(memberStats.totalMembers) }}</div>
          <div class="card-desc">位会员</div>
        </div>
      </div>

      <div class="stat-card new">
        <div class="card-icon">
          <Icon type="ios-person-add" :size="32" />
        </div>
        <div class="card-content">
          <div class="card-title">本月新增</div>
          <div class="card-value">{{ formatNumber(memberStats.newMembersThisMonth) }}</div>
          <div class="card-desc">位新会员</div>
        </div>
      </div>

      <div class="stat-card consumption">
        <div class="card-icon">
          <Icon type="ios-cart" :size="32" />
        </div>
        <div class="card-content">
          <div class="card-title">会员消费</div>
          <div class="card-value">¥{{ formatNumber(memberStats.totalConsumption) }}</div>
          <div class="card-desc">累计消费金额</div>
        </div>
      </div>

      <div class="stat-card savings">
        <div class="card-icon">
          <Icon type="ios-wallet" :size="32" />
        </div>
        <div class="card-content">
          <div class="card-title">储蓄金额</div>
          <div class="card-value">¥{{ formatNumber(memberStats.totalSavings) }}</div>
          <div class="card-desc">会员储蓄余额</div>
        </div>
      </div>
    </div>

    <div class="action-bar">
      <div class="action-left">
        <Input v-model="searchForm.keyword" placeholder="搜索会员姓名/手机号" clearable style="width: 250px">
          <Button slot="append" icon="ios-search" @click="handleSearch"></Button>
        </Input>
      </div>
      <div class="action-right">
        <Button icon="ios-cloud-upload" @click="handleBatchImport">批量导入</Button>
        <Button type="primary" icon="ios-add" @click="openAddModal">添加会员</Button>
      </div>
    </div>

    <div class="tab-section">
      <div class="custom-tabs">
        <div 
          v-for="(tab, index) in tabList" 
          :key="tab.value"
          :class="['tab-item', { 'active': activeTab === tab.value }]"
          @click="handleTabChange(tab.value)"
        >
          <span class="tab-name">{{ tab.label }}</span>
          <span class="tab-count">{{ tab.count }}</span>
          <div v-if="activeTab === tab.value" class="tab-indicator"></div>
        </div>
      </div>
    </div>

    <div class="table-section">
      <Table 
        :columns="columns" 
        :data="memberList" 
        :loading="tableLoading"
        stripe
      >
        <template #level="{ row }">
          <Tag :color="getLevelColor(row.level)" size="small">
            {{ getLevelName(row.level) }}
          </Tag>
        </template>
        <template #status="{ row }">
          <Tag :color="row.status === 1 ? 'success' : 'default'" size="small">
            {{ row.status === 1 ? '正常' : '禁用' }}
          </Tag>
        </template>
        <template #action="{ row }">
          <Button type="text" size="small" @click="handleViewDetail(row)">详情</Button>
          <Button type="text" size="small" class="edit-btn" @click="handleEdit(row)">编辑</Button>
          <Button type="text" size="small" class="delete-btn" @click="handleDelete(row)">删除</Button>
        </template>
      </Table>
      <div class="pagination-wrapper">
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
      v-model="showModal"
      :title="isEdit ? '编辑会员' : '添加会员'"
      width="600px"
      @on-ok="handleSubmit"
      @on-cancel="handleCancel"
      :mask-closable="false"
    >
      <Form :model="memberForm" :rules="formRules" :label-width="100" ref="formRef">
        <FormItem label="会员姓名" prop="name">
          <Input v-model="memberForm.name" placeholder="请输入会员姓名" />
        </FormItem>
        <FormItem label="手机号码" prop="phone">
          <Input v-model="memberForm.phone" placeholder="请输入手机号码" maxlength="11" />
        </FormItem>
        <FormItem label="会员等级">
          <Select v-model="memberForm.level" placeholder="请选择会员等级" style="width: 100%">
            <Option value="normal">普通会员</Option>
            <Option value="vip">VIP会员</Option>
            <Option value="svip">SVIP会员</Option>
          </Select>
        </FormItem>
        <FormItem label="账户余额">
          <InputNumber v-model="memberForm.balance" :min="0" :precision="2" placeholder="请输入账户余额" style="width: 100%" />
        </FormItem>
        <FormItem label="会员积分">
          <InputNumber v-model="memberForm.points" :min="0" placeholder="请输入会员积分" style="width: 100%" />
        </FormItem>
        <FormItem label="状态">
          <RadioGroup v-model="memberForm.status">
            <Radio :label="1">正常</Radio>
            <Radio :label="0">禁用</Radio>
          </RadioGroup>
        </FormItem>
        <FormItem label="电子邮箱">
          <Input v-model="memberForm.email" placeholder="请输入电子邮箱" />
        </FormItem>
        <FormItem label="联系地址">
          <Input v-model="memberForm.address" type="textarea" :rows="2" placeholder="请输入联系地址" />
        </FormItem>
      </Form>
    </Modal>

    <Modal
      v-model="showDetailModal"
      title="会员详情"
      width="600px"
      :mask-closable="false"
    >
      <div v-if="currentDetail" class="detail-content">
        <div class="detail-header">
          <div class="member-avatar">
            <Avatar :size="64" icon="ios-person" />
          </div>
          <div class="member-info">
            <div class="member-name">
              {{ currentDetail.name }}
              <Tag :color="getLevelColor(currentDetail.level)" size="small" style="margin-left: 8px">
                {{ getLevelName(currentDetail.level) }}
              </Tag>
            </div>
            <div class="member-phone">
              <Icon type="ios-call" style="margin-right: 4px" />
              {{ currentDetail.phone }}
            </div>
            <div class="member-status" v-if="currentDetail.email">
              <Icon type="ios-mail" style="margin-right: 4px" />
              {{ currentDetail.email }}
            </div>
          </div>
        </div>

        <div class="detail-section">
          <div class="detail-title">账户信息</div>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">账户余额：</span>
              <span class="detail-value highlight">¥{{ formatNumber(currentDetail.balance) }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">会员积分：</span>
              <span class="detail-value">{{ currentDetail.points }} 分</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">累计消费：</span>
              <span class="detail-value">¥{{ formatNumber(currentDetail.totalConsumption) }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">订单数量：</span>
              <span class="detail-value">{{ currentDetail.orderCount }} 单</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">账户状态：</span>
              <Tag :color="currentDetail.status === 1 ? 'success' : 'default'">
                {{ currentDetail.status === 1 ? '正常' : '禁用' }}
              </Tag>
            </div>
            <div class="detail-item">
              <span class="detail-label">注册时间：</span>
              <span class="detail-value">{{ formatDateTime(currentDetail.createdAt) }}</span>
            </div>
          </div>
        </div>

        <div class="detail-section" v-if="currentDetail.address">
          <div class="detail-title">联系信息</div>
          <div class="detail-remark">
            <Icon type="ios-locate" style="margin-right: 4px" />
            {{ currentDetail.address }}
          </div>
        </div>
      </div>
      <div slot="footer">
        <Button @click="showDetailModal = false">关闭</Button>
        <Button type="primary" @click="handleEdit(currentDetail)">编辑会员</Button>
      </div>
    </Modal>

    <Modal
      v-model="showImportModal"
      title="批量导入会员"
      width="500px"
      :mask-closable="false"
    >
      <div class="import-content">
        <div class="import-tip">
          <p>请上传Excel文件，文件格式要求：</p>
          <ul>
            <li>第一列：会员姓名（必填）</li>
            <li>第二列：手机号码（必填）</li>
            <li>第三列：会员等级（可选：normal/vip/svip，默认normal）</li>
            <li>第四列：初始余额（可选，默认0）</li>
            <li>第五列：初始积分（可选，默认0）</li>
          </ul>
        </div>
        <div class="import-upload">
          <Upload
            action="/api/member/batch-import"
            :before-upload="handleBeforeUpload"
            :on-success="handleUploadSuccess"
            :on-error="handleUploadError"
            :show-upload-list="false"
            accept=".xlsx,.xls"
          >
            <div class="upload-placeholder">
              <Icon type="ios-cloud-upload" :size="48" />
              <div class="upload-text">点击或拖拽文件到此处上传</div>
              <div class="upload-hint">支持 .xlsx, .xls 格式</div>
            </div>
          </Upload>
        </div>
      </div>
      <div slot="footer">
        <Button @click="showImportModal = false">取消</Button>
      </div>
    </Modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { Message, Modal } from 'view-ui-plus'
import { usePagination } from '@/composables/usePagination'
import { useModal } from '@/composables/useModal'
import {
  getMemberList,
  getMemberStats,
  createMember,
  updateMember,
  deleteMember,
  type MemberItem,
  type MemberStats
} from '@/api/member'

interface MemberForm {
  id?: number
  name: string
  phone: string
  level: 'normal' | 'vip' | 'svip'
  balance: number
  points: number
  status: number
  email: string
  address: string
}

interface SearchForm {
  keyword: string
}

interface TabItem {
  label: string
  value: string
  count: number
}

const tableLoading = ref(false)
const memberList = ref<MemberItem[]>([])
const currentDetail = ref<MemberItem | null>(null)
const showDetailModal = ref(false)
const showImportModal = ref(false)
const activeTab = ref('all')

const memberStats = reactive<MemberStats>({
  totalMembers: 0,
  newMembersThisMonth: 0,
  totalConsumption: 0,
  totalSavings: 0
})

const {
  currentPage,
  pageSize,
  total,
  handlePageChange,
  handlePageSizeChange,
  setTotal
} = usePagination(10, 0)

const searchForm = reactive<SearchForm>({
  keyword: ''
})

const memberForm = reactive<MemberForm>({
  name: '',
  phone: '',
  level: 'normal',
  balance: 0,
  points: 0,
  status: 1,
  email: '',
  address: ''
})

const resetForm = () => {
  memberForm.id = undefined
  memberForm.name = ''
  memberForm.phone = ''
  memberForm.level = 'normal'
  memberForm.balance = 0
  memberForm.points = 0
  memberForm.status = 1
  memberForm.email = ''
  memberForm.address = ''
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
  editTitle: '编辑会员',
  addTitle: '添加会员',
  onCancelConfirm: resetForm
})

const formRules = {
  name: [{ required: true, message: '请输入会员姓名', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入手机号码', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ]
}

const memberLevelCounts = reactive({
  all: 0,
  normal: 0,
  vip: 0,
  svip: 0
})

const tabList = computed<TabItem[]>(() => [
  { label: '全部', value: 'all', count: memberLevelCounts.all },
  { label: '普通会员', value: 'normal', count: memberLevelCounts.normal },
  { label: 'VIP会员', value: 'vip', count: memberLevelCounts.vip },
  { label: 'SVIP会员', value: 'svip', count: memberLevelCounts.svip }
])

const columns = [
  {
    title: '序号',
    key: 'index',
    minWidth: 70,
    width: 70,
    align: 'center',
    render: (_h: any, params: any) => (params.index + 1)
  },
  {
    title: '会员姓名',
    key: 'name',
    minWidth: 130,
  },
  {
    title: '手机号码',
    key: 'phone',
    minWidth: 130,
  },
  {
    title: '会员等级',
    key: 'level',
    minWidth: 100,
    align: 'center',
    slot: 'level'
  },
  {
    title: '账户余额',
    key: 'balance',
    minWidth: 120,
    align: 'right',
    render: (_h: any, params: any) => `¥${params.row.balance.toFixed(2)}`
  },
  {
    title: '会员积分',
    key: 'points',
    minWidth: 100,
    align: 'right'
  },
  {
    title: '累计消费',
    key: 'totalConsumption',
    minWidth: 120,
    align: 'right',
    render: (_h: any, params: any) => `¥${params.row.totalConsumption.toFixed(2)}`
  },
  {
    title: '订单数量',
    key: 'orderCount',
    minWidth: 100,
    align: 'center'
  },
  {
    title: '状态',
    key: 'status',
    minWidth: 80,
    align: 'center',
    slot: 'status'
  },
  {
    title: '操作',
    key: 'action',
    minWidth: 200,
    width: 200,
    align: 'center',
    fixed: 'right',
    slot: 'action'
  }
]

const getLevelName = (level: string): string => {
  const levelMap: Record<string, string> = {
    normal: '普通会员',
    vip: 'VIP会员',
    svip: 'SVIP会员'
  }
  return levelMap[level] || '普通会员'
}

const getLevelColor = (level: string): string => {
  const colorMap: Record<string, string> = {
    normal: 'default',
    vip: 'gold',
    svip: 'red'
  }
  return colorMap[level] || 'default'
}

const formatNumber = (num: number): string => {
  return num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const formatDateTime = (dateStr: string): string => {
  if (!dateStr) return ''
  return dateStr.replace('T', ' ').substring(0, 19)
}

const loadMemberStats = async () => {
  try {
    const res = await getMemberStats()
    if (res.code === 200) {
      memberStats.totalMembers = res.data.totalMembers
      memberStats.newMembersThisMonth = res.data.newMembersThisMonth
      memberStats.totalConsumption = res.data.totalConsumption
      memberStats.totalSavings = res.data.totalSavings
      memberLevelCounts.all = res.data.totalMembers
      memberLevelCounts.normal = res.data.normalMembers || 0
      memberLevelCounts.vip = res.data.vipMembers || 0
      memberLevelCounts.svip = res.data.svipMembers || 0
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

const loadMemberList = async () => {
  tableLoading.value = true
  try {
    const params: Record<string, any> = {
      page: currentPage.value,
      pageSize: pageSize.value
    }
    if (searchForm.keyword) params.keyword = searchForm.keyword
    if (activeTab.value !== 'all') params.level = activeTab.value

    const res = await getMemberList(params)
    if (res.code === 200) {
      memberList.value = res.data.list
      setTotal(res.data.total)
    }
  } catch (error) {
    Message.error('会员列表加载失败')
    console.error('会员列表加载失败:', error)
  } finally {
    tableLoading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  loadMemberList()
}

const handleTabChange = (tab: string) => {
  activeTab.value = tab
  currentPage.value = 1
  loadMemberList()
}

const handleBatchImport = () => {
  showImportModal.value = true
}

const handleBeforeUpload = (file: File) => {
  const fileName = file.name.toLowerCase()
  if (!fileName.endsWith('.xlsx') && !fileName.endsWith('.xls')) {
    Message.error('只能上传Excel文件')
    return false
  }
  return true
}

const handleUploadSuccess = () => {
  Message.success('导入成功')
  showImportModal.value = false
  loadMemberList()
  loadMemberStats()
}

const handleUploadError = () => {
  Message.error('导入失败，请重试')
}

const handleViewDetail = (row: MemberItem) => {
  currentDetail.value = row
  showDetailModal.value = true
}

const handleEdit = (row: MemberItem) => {
  resetForm()
  
  memberForm.id = row.id
  memberForm.name = row.name
  memberForm.phone = row.phone
  memberForm.level = row.level
  memberForm.balance = row.balance
  memberForm.points = row.points
  memberForm.status = row.status
  memberForm.email = row.email || ''
  memberForm.address = row.address || ''
  
  showDetailModal.value = false
  openEditModal()
}

const handleSubmit = () => {
  formRef.value.validate(async (valid: boolean) => {
    if (!valid) return
    
    startSubmit()
    
    try {
      const data = {
        name: memberForm.name,
        phone: memberForm.phone,
        level: memberForm.level,
        balance: memberForm.balance,
        points: memberForm.points,
        status: memberForm.status,
        email: memberForm.email,
        address: memberForm.address
      }
      
      let res
      if (isEdit.value && memberForm.id) {
        res = await updateMember(memberForm.id, data)
      } else {
        res = await createMember(data)
      }
      
      if (res.code === 200) {
        finishSubmit(true, isEdit.value ? '会员修改成功' : '会员添加成功')
        loadMemberList()
        loadMemberStats()
        resetForm()
      } else {
        Message.error(res.message || '操作失败')
        finishSubmit(false)
      }
    } catch (error: any) {
      Message.error(error.message || '操作失败')
      finishSubmit(false)
      console.error('会员操作失败:', error)
    }
  })
}

const handleDelete = (row: MemberItem) => {
  Modal.confirm({
    title: '删除确认',
    content: `确定要删除会员【${row.name}】吗？删除后无法恢复。`,
    onOk: async () => {
      try {
        const res = await deleteMember(row.id)
        if (res.code === 200) {
          Message.success('删除成功')
          loadMemberList()
          loadMemberStats()
        } else {
          Message.error(res.message || '删除失败')
        }
      } catch (error: any) {
        Message.error(error.message || '删除失败')
        console.error('删除会员失败:', error)
      }
    }
  })
}

watch([currentPage, pageSize], () => {
  loadMemberList()
})

onMounted(() => {
  loadMemberStats()
  loadMemberList()
})
</script>

<style scoped lang="scss">
.member-manage {
  width: 100%;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  cursor: pointer;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  }

  .card-icon {
    width: 64px;
    height: 64px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  &.total .card-icon {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
  }

  &.new .card-icon {
    background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
    color: #fff;
  }

  &.consumption .card-icon {
    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    color: #fff;
  }

  &.savings .card-icon {
    background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
    color: #fff;
  }

  .card-content {
    flex: 1;
  }

  .card-title {
    font-size: 14px;
    color: #666;
    margin-bottom: 4px;
  }

  .card-value {
    font-size: 28px;
    font-weight: 700;
    color: #333;
    margin-bottom: 4px;
  }

  .card-desc {
    font-size: 12px;
    color: #999;
  }
}

.action-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  border-radius: 8px;
  padding: 16px 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.action-left {
  display: flex;
  gap: 12px;
  align-items: center;
}

.action-right {
  display: flex;
  gap: 12px;
}

.tab-section {
  background: #fff;
  border-radius: 8px 8px 0 0;
  padding: 0 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.custom-tabs {
  display: flex;
  position: relative;
  padding: 0 20px;
  background: #fafbfc;
  border-bottom: 1px solid #e8eaed;
}

.tab-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 16px 24px;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 14px;
  color: #666;

  &:hover {
    color: #667eea;
  }

  &.active {
    color: #667eea;
    font-weight: 600;
  }
}

.tab-name {
  position: relative;
  z-index: 1;
}

.tab-indicator {
  position: absolute;
  bottom: -1px;
  left: 24px;
  right: 24px;
  height: 3px;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  border-radius: 3px 3px 0 0;
}

.tab-count {
  background: #f0f0f0;
  color: #666;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 10px;
  font-weight: normal;

  .tab-item.active & {
    background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
    color: #fff;
  }
}

.table-section {
  background: #fff;
  border-radius: 0 0 8px 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.edit-btn {
  color: #2d8cf0;
}

.delete-btn {
  color: #ed4014;
}

.detail-content {
  .detail-header {
    display: flex;
    align-items: center;
    gap: 20px;
    padding-bottom: 20px;
    border-bottom: 1px solid #f0f0f0;
    margin-bottom: 20px;
  }

  .member-avatar {
    flex-shrink: 0;
  }

  .member-name {
    font-size: 18px;
    font-weight: 600;
    color: #333;
    margin-bottom: 8px;
  }

  .member-phone,
  .member-status {
    font-size: 14px;
    color: #666;
    margin-bottom: 4px;
  }

  .detail-section {
    margin-bottom: 20px;

    &:last-child {
      margin-bottom: 0;
    }
  }

  .detail-title {
    font-size: 14px;
    font-weight: 600;
    color: #333;
    margin-bottom: 12px;
    padding-bottom: 8px;
    border-bottom: 1px solid #f0f0f0;
  }

  .detail-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }

  .detail-item {
    display: flex;
    align-items: center;
    font-size: 13px;
  }

  .detail-label {
    color: #999;
    flex-shrink: 0;
  }

  .detail-value {
    color: #333;
    flex: 1;

    &.highlight {
      color: #ff4d4f;
      font-weight: 600;
    }
  }

  .detail-remark {
    font-size: 13px;
    color: #666;
    line-height: 1.6;
  }
}

.import-content {
  .import-tip {
    margin-bottom: 20px;
    font-size: 13px;
    color: #666;

    p {
      margin-bottom: 8px;
      font-weight: 500;
      color: #333;
    }

    ul {
      padding-left: 20px;
      margin: 0;

      li {
        margin-bottom: 4px;
      }
    }
  }
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  border: 2px dashed #d9d9d9;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;

  &:hover {
    border-color: #2d8cf0;
    background: #fafafa;
  }

  .ivu-icon {
    color: #bfbfbf;
    margin-bottom: 12px;
  }

  .upload-text {
    font-size: 14px;
    color: #666;
    margin-bottom: 8px;
  }

  .upload-hint {
    font-size: 12px;
    color: #999;
  }
}

@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }

  .action-bar {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }

  .action-right {
    justify-content: flex-start;
  }

  .custom-tabs {
    overflow-x: auto;
  }
}
</style>
