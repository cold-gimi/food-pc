<template>
  <div class="refund-manage">
    <div class="stats-grid">
      <div class="stat-card pending">
        <div class="card-icon">
          <Icon type="ios-clock" :size="32" />
        </div>
        <div class="card-content">
          <div class="card-title">待处理</div>
          <div class="card-value">{{ stats.pending }}</div>
          <div class="card-desc">笔待处理退款</div>
        </div>
      </div>

      <div class="stat-card approved">
        <div class="card-icon">
          <Icon type="ios-checkmark-circle" :size="32" />
        </div>
        <div class="card-content">
          <div class="card-title">已通过</div>
          <div class="card-value">{{ stats.approved }}</div>
          <div class="card-desc">笔通过退款</div>
        </div>
      </div>

      <div class="stat-card rejected">
        <div class="card-icon">
          <Icon type="ios-close-circle" :size="32" />
        </div>
        <div class="card-content">
          <div class="card-title">已拒绝</div>
          <div class="card-value">{{ stats.rejected }}</div>
          <div class="card-desc">笔拒绝退款</div>
        </div>
      </div>

      <div class="stat-card total">
        <div class="card-icon">
          <Icon type="ios-pie" :size="32" />
        </div>
        <div class="card-content">
          <div class="card-title">总退款金额</div>
          <div class="card-value">¥{{ formatNumber(stats.totalAmount) }}</div>
          <div class="card-desc">累计退款金额</div>
        </div>
      </div>
    </div>

    <div class="action-bar">
      <div class="action-left">
        <Input
          v-model="searchForm.keyword"
          placeholder="请输入订单号/姓名搜索"
          clearable
          style="width: 260px"
          @on-keydown.enter="handleSearch"
        >
          <Button slot="append" icon="ios-search" @click="handleSearch"></Button>
        </Input>
        <Button type="primary" icon="ios-refresh" @click="handleReset">重置</Button>
      </div>
    </div>

    <div class="record-section">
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

      <div class="table-container">
        <Table
          :columns="columns"
          :data="currentTableData"
          :loading="tableLoading"
          stripe
        >
          <template #orderNo="{ row }">
            <span class="order-link" @click="handleViewDetail(row)">
              {{ row.orderNo }}
            </span>
          </template>
          <template #status="{ row }">
            <Tag :color="getStatusColor(row.status)">{{ getStatusText(row.status) }}</Tag>
          </template>
          <template #refundAmount="{ row }">
            <span class="refund-amount">-¥{{ formatNumber(row.refundAmount) }}</span>
          </template>
          <template #action="{ row }">
            <Button
              v-if="row.status === 'pending'"
              type="success"
              size="small"
              @click="handleApprove(row)"
            >
              通过
            </Button>
            <Button
              v-if="row.status === 'pending'"
              type="error"
              size="small"
              style="margin-left: 8px"
              @click="handleReject(row)"
            >
              拒绝
            </Button>
            <Button
              type="primary"
              size="small"
              style="margin-left: 8px"
              @click="handleViewDetail(row)"
            >
              查看
            </Button>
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
    </div>

    <Modal
      v-model="showDetailModal"
      title="退款详情"
      :width="700"
      :mask-closable="false"
    >
      <div v-if="currentDetail" class="detail-content">
        <div class="detail-section">
          <div class="detail-title">订单信息</div>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">订单编号：</span>
              <span class="detail-value">{{ currentDetail.orderNo }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">退款单号：</span>
              <span class="detail-value">{{ currentDetail.refundNo }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">退款状态：</span>
              <Tag :color="getStatusColor(currentDetail.status)">{{ getStatusText(currentDetail.status) }}</Tag>
            </div>
            <div class="detail-item">
              <span class="detail-label">申请人：</span>
              <span class="detail-value">{{ currentDetail.customerName }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">联系电话：</span>
              <span class="detail-value">{{ currentDetail.customerPhone }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">申请时间：</span>
              <span class="detail-value">{{ currentDetail.createdAt }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">处理时间：</span>
              <span class="detail-value">{{ currentDetail.handledAt || '--' }}</span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <div class="detail-title">退款信息</div>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">退款金额：</span>
              <span class="detail-value refund-amount">-¥{{ formatNumber(currentDetail.refundAmount) }}</span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <div class="detail-title">退款原因</div>
          <div class="detail-remark">{{ currentDetail.reason }}</div>
        </div>

        <div v-if="currentDetail.rejectReason" class="detail-section">
          <div class="detail-title">拒绝原因</div>
          <div class="detail-remark reject">{{ currentDetail.rejectReason }}</div>
        </div>
      </div>
      <div slot="footer">
        <Button v-if="currentDetail?.status === 'pending'" type="success" @click="handleApprove(currentDetail)">
          通过
        </Button>
        <Button v-if="currentDetail?.status === 'pending'" type="error" style="margin-left: 8px" @click="openRejectModal">
          拒绝
        </Button>
        <Button @click="showDetailModal = false">关闭</Button>
      </div>
    </Modal>

    <Modal
      v-model="showRejectModal"
      title="拒绝退款"
      :width="500"
      @on-ok="confirmReject"
    >
      <Form :model="rejectForm" :label-width="80">
        <FormItem label="拒绝原因">
          <Input
            v-model="rejectForm.reason"
            type="textarea"
            :rows="4"
            placeholder="请输入拒绝原因"
          />
        </FormItem>
      </Form>
    </Modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { Message, Modal } from 'view-ui-plus'
import { usePagination } from '@/composables/usePagination'
import {
  getRefundList,
  updateRefund,
  deleteRefund,
  type RefundItem
} from '@/api/refund'

interface RefundStats {
  pending: number
  approved: number
  rejected: number
  totalAmount: number
}

interface TabItem {
  label: string
  value: string
  count: number
}

const activeTab = ref('pending')
const tableLoading = ref(false)
const showDetailModal = ref(false)
const showRejectModal = ref(false)
const currentDetail = ref<RefundItem | null>(null)
const tableList = ref<RefundItem[]>([])
const allStats = ref<RefundStats>({
  pending: 0,
  approved: 0,
  rejected: 0,
  totalAmount: 0
})

const {
  currentPage,
  pageSize,
  total,
  handlePageChange,
  handlePageSizeChange,
  setTotal
} = usePagination(10, 0)

const searchForm = reactive({
  keyword: ''
})

const rejectForm = reactive({
  reason: ''
})

const stats = computed<RefundStats>(() => {
  let pending = 0
  let approved = 0
  let rejected = 0
  let totalAmount = 0

  tableList.value.forEach(item => {
    if (item.status === 'pending') pending++
    else if (item.status === 'approved' || item.status === 'completed') {
      approved++
      totalAmount += item.refundAmount
    }
    else if (item.status === 'rejected') rejected++
  })

  return {
    pending,
    approved,
    rejected,
    totalAmount
  }
})

const tabList = computed<TabItem[]>(() => [
  { label: '待处理', value: 'pending', count: stats.value.pending },
  { label: '已通过', value: 'approved', count: stats.value.approved },
  { label: '已拒绝', value: 'rejected', count: stats.value.rejected }
])

const columns = [
  {
    title: '序号',
    key: 'index',
    width: 70,
    align: 'center',
    render: (_h: any, params: any) => (params.index + 1)
  },
  {
    title: '订单编号',
    key: 'orderNo',
    minWidth: 140,
    slot: 'orderNo'
  },
  {
    title: '退款金额',
    key: 'refundAmount',
    minWidth: 140,
    align: 'right',
    slot: 'refundAmount'
  },
  {
    title: '申请人',
    key: 'customerName',
    minWidth: 100
  },
  {
    title: '联系电话',
    key: 'customerPhone',
    minWidth: 120
  },
  {
    title: '申请时间',
    key: 'createdAt',
    minWidth: 160
  },
  {
    title: '状态',
    key: 'status',
    minWidth: 90,
    slot: 'status'
  },
  {
    title: '操作',
    key: 'action',
    width: 200,
    slot: 'action',
    align: 'center',
    fixed: 'right'
  }
]

const currentTableData = computed(() => {
  if (activeTab.value === 'all') {
    return tableList.value
  }
  if (activeTab.value === 'approved') {
    return tableList.value.filter(item => item.status === 'approved' || item.status === 'completed')
  }
  return tableList.value.filter(item => item.status === activeTab.value)
})

const formatNumber = (num: number): string => {
  return num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const getStatusText = (status: string): string => {
  const map: Record<string, string> = {
    'pending': '待处理',
    'approved': '已通过',
    'rejected': '已拒绝',
    'completed': '已完成'
  }
  return map[status] || status
}

const getStatusColor = (status: string): string => {
  const map: Record<string, string> = {
    'pending': 'warning',
    'approved': 'success',
    'rejected': 'error',
    'completed': 'success'
  }
  return map[status] || 'default'
}

const handleTabChange = (tab: string) => {
  activeTab.value = tab
  currentPage.value = 1
  loadTableData()
}

const handleSearch = () => {
  Message.loading({
    content: '正在搜索...',
    duration: 1
  })
  currentPage.value = 1
  loadTableData()
}

const handleReset = () => {
  searchForm.keyword = ''
  activeTab.value = 'pending'
  currentPage.value = 1
  loadTableData()
  Message.info('已重置搜索条件')
}

const handleViewDetail = (row: RefundItem) => {
  currentDetail.value = { ...row }
  showDetailModal.value = true
}

const handleApprove = (row: RefundItem) => {
  Modal.confirm({
    title: '确认通过',
    content: `确定要通过订单【${row.orderNo}】的退款申请吗？`,
    onOk: async () => {
      try {
        const now = new Date()
        const handledAt = now.toISOString().replace('T', ' ').substring(0, 19)
        
        const res = await updateRefund(row.id, { 
          status: 'approved', 
          handledAt 
        })
        
        if (res.code === 200) {
          if (currentDetail.value?.id === row.id) {
            currentDetail.value.status = 'approved'
            currentDetail.value.handledAt = handledAt
          }
          Message.success('退款已通过')
          loadTableData()
        } else {
          Message.error(res.message || '操作失败')
        }
      } catch (error) {
        Message.error('操作失败')
        console.error('通过退款失败:', error)
      }
    }
  })
}

const handleReject = (row: RefundItem) => {
  currentDetail.value = { ...row }
  rejectForm.reason = ''
  showRejectModal.value = true
}

const openRejectModal = () => {
  rejectForm.reason = ''
  showDetailModal.value = false
  showRejectModal.value = true
}

const confirmReject = async () => {
  if (!rejectForm.reason.trim()) {
    Message.warning('请输入拒绝原因')
    return
  }

  const row = currentDetail.value
  if (!row) return

  try {
    const now = new Date()
    const handledAt = now.toISOString().replace('T', ' ').substring(0, 19)
    
    const res = await updateRefund(row.id, { 
      status: 'rejected', 
      handledAt,
      rejectReason: rejectForm.reason
    })
    
    if (res.code === 200) {
      Message.success('已拒绝退款')
      showRejectModal.value = false
      loadTableData()
    } else {
      Message.error(res.message || '操作失败')
    }
  } catch (error) {
    Message.error('操作失败')
    console.error('拒绝退款失败:', error)
  }
}

const loadTableData = async () => {
  tableLoading.value = true
  try {
    const params: Record<string, any> = {
      page: currentPage.value,
      pageSize: pageSize.value
    }
    if (activeTab.value !== 'all' && activeTab.value !== 'approved') {
      params.status = activeTab.value
    }
    if (activeTab.value === 'approved') {
      params.status = 'approved'
    }
    if (searchForm.keyword) {
      params.keyword = searchForm.keyword
    }

    const res = await getRefundList(params)
    if (res.code === 200) {
      tableList.value = res.data.list
      setTotal(res.data.total)
    }
  } catch (error) {
    Message.error('退款列表加载失败')
    console.error('退款列表加载失败:', error)
  } finally {
    tableLoading.value = false
  }
}

watch([currentPage, pageSize], () => {
  loadTableData()
})

onMounted(() => {
  loadTableData()
})
</script>

<style scoped lang="scss">
.refund-manage {
  width: 100%;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  }
  
  &.pending {
    background: linear-gradient(135deg, #fff7e6 0%, #fffbe6 100%);
    border: 1px solid #ffe58f;
  }
  
  &.approved {
    background: linear-gradient(135deg, #f6ffed 0%, #f0fff0 100%);
    border: 1px solid #b7eb8f;
  }
  
  &.rejected {
    background: linear-gradient(135deg, #fff1f0 0%, #fff5f5 100%);
    border: 1px solid #ffa39e;
  }
  
  &.total {
    background: linear-gradient(135deg, #f0f7ff 0%, #e6f7ff 100%);
    border: 1px solid #91d5ff;
  }
}

.card-icon {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  
  .pending & {
    background: #faad14;
    color: #fff;
  }
  
  .approved & {
    background: #52c41a;
    color: #fff;
  }
  
  .rejected & {
    background: #ff4d4f;
    color: #fff;
  }
  
  .total & {
    background: #1890ff;
    color: #fff;
  }
}

.card-content {
  flex: 1;
}

.card-title {
  font-size: 14px;
  color: #666;
  margin-bottom: 6px;
}

.card-value {
  font-size: 28px;
  font-weight: 700;
  
  .pending & {
    color: #faad14;
  }
  
  .approved & {
    color: #52c41a;
  }
  
  .rejected & {
    color: #ff4d4f;
  }
  
  .total & {
    color: #1890ff;
  }
}

.card-desc {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

.action-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.action-left {
  display: flex;
  gap: 12px;
}

.record-section {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
}

.custom-tabs {
  display: flex;
  border-bottom: 2px solid #f0f0f0;
  margin-bottom: 20px;
  position: relative;
}

.tab-item {
  padding: 12px 24px;
  cursor: pointer;
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
  
  &:hover {
    color: #2d8cf0;
  }
  
  &.active {
    color: #2d8cf0;
    font-weight: 600;
  }
}

.tab-name {
  font-size: 15px;
}

.tab-count {
  background: #f0f0f0;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
  color: #666;
  
  .tab-item.active & {
    background: #2d8cf0;
    color: #fff;
  }
}

.tab-indicator {
  position: absolute;
  bottom: -2px;
  left: 0;
  right: 0;
  height: 2px;
  background: #2d8cf0;
}

.table-container {
  .pagination-wrapper {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}

.order-link {
  color: #2d8cf0;
  cursor: pointer;
  
  &:hover {
    text-decoration: underline;
  }
}

.refund-amount {
  color: #ff4d4f;
  font-weight: 600;
}

.detail-content {
  .detail-section {
    margin-bottom: 24px;
    
    &:last-child {
      margin-bottom: 0;
    }
  }
  
  .detail-title {
    font-size: 15px;
    font-weight: 600;
    color: #333;
    margin-bottom: 12px;
    padding-bottom: 8px;
    border-bottom: 1px solid #f0f0f0;
  }
  
  .detail-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
  }
  
  .detail-item {
    display: flex;
    align-items: center;
    
    .detail-label {
      color: #666;
      min-width: 80px;
    }
    
    .detail-value {
      color: #333;
      font-weight: 500;
      
      &.refund-amount {
        color: #ff4d4f;
      }
    }
  }
  
  .detail-remark {
    background: #fafafa;
    padding: 12px 16px;
    border-radius: 8px;
    color: #333;
    line-height: 1.6;
    
    &.reject {
      background: #fff1f0;
      color: #ff4d4f;
    }
  }
}

.delete-name {
  font-weight: 600;
  color: #ff4d4f;
}
</style>