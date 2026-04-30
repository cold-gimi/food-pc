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

      <div class="stat-card refunded">
        <div class="card-icon">
          <Icon type="ios-checkmark-circle" :size="32" />
        </div>
        <div class="card-content">
          <div class="card-title">本月已退款</div>
          <div class="card-value">{{ stats.refunded }}</div>
          <div class="card-desc">笔退款订单</div>
        </div>
      </div>

      <div class="stat-card amount">
        <div class="card-icon">
          <Icon type="ios-cash" :size="32" />
        </div>
        <div class="card-content">
          <div class="card-title">本月退款金额</div>
          <div class="card-value">¥{{ formatNumber(stats.refundAmount) }}</div>
          <div class="card-desc">较上月 <span class="up">+{{ stats.amountGrowth }}%</span></div>
        </div>
      </div>

      <div class="stat-card rate">
        <div class="card-icon">
          <Icon type="ios-pie" :size="32" />
        </div>
        <div class="card-content">
          <div class="card-title">退款率</div>
          <div class="card-value">{{ stats.refundRate }}%</div>
          <div class="card-desc">较上月 <span class="down">-{{ stats.rateChange }}%</span></div>
        </div>
      </div>
    </div>

    <div class="action-bar">
      <div class="action-left">
        <Input
          v-model="searchForm.orderNo"
          placeholder="请输入订单号搜索"
          clearable
          style="width: 260px"
          @on-keydown.enter="handleSearch"
        >
          <Button slot="append" icon="ios-search" @click="handleSearch"></Button>
        </Input>
        <DatePicker
          v-model="searchForm.dateRange"
          type="daterange"
          placeholder="选择日期范围"
          style="width: 260px"
          @on-change="handleSearch"
        />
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
            <Tag :color="getStatusColor(row.status)">{{ row.status }}</Tag>
          </template>
          <template #refundAmount="{ row }">
            <span class="refund-amount">-¥{{ formatNumber(row.refundAmount) }}</span>
          </template>
          <template #action="{ row }">
            <Button
              v-if="row.status === '待处理'"
              type="success"
              size="small"
              @click="handleApprove(row)"
            >
              通过
            </Button>
            <Button
              v-if="row.status === '待处理'"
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
            :total="pagination.total"
            :page-size="pagination.pageSize"
            :current="pagination.current"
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
              <span class="detail-label">退款状态：</span>
              <Tag :color="getStatusColor(currentDetail.status)">{{ currentDetail.status }}</Tag>
            </div>
            <div class="detail-item">
              <span class="detail-label">申请时间：</span>
              <span class="detail-value">{{ currentDetail.applyTime }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">处理时间：</span>
              <span class="detail-value">{{ currentDetail.handleTime || '--' }}</span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <div class="detail-title">退款信息</div>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">订单金额：</span>
              <span class="detail-value">¥{{ formatNumber(currentDetail.orderAmount) }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">退款金额：</span>
              <span class="detail-value refund-amount">-¥{{ formatNumber(currentDetail.refundAmount) }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">退款方式：</span>
              <span class="detail-value">{{ currentDetail.refundMethod }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">申请人：</span>
              <span class="detail-value">{{ currentDetail.applicant }}</span>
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
        <Button v-if="currentDetail?.status === '待处理'" type="success" @click="handleApprove(currentDetail)">
          通过
        </Button>
        <Button v-if="currentDetail?.status === '待处理'" type="error" style="margin-left: 8px" @click="openRejectModal">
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
import { ref, reactive, computed, onMounted } from 'vue'
import { Message, Modal } from 'view-ui-plus'

interface RefundStats {
  pending: number
  refunded: number
  refundAmount: number
  amountGrowth: number
  refundRate: number
  rateChange: number
}

interface RefundRecord {
  id: number
  orderNo: string
  status: string
  orderAmount: number
  refundAmount: number
  refundMethod: string
  applicant: string
  applyTime: string
  handleTime?: string
  reason: string
  rejectReason?: string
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
const currentDetail = ref<RefundRecord | null>(null)

const searchForm = reactive({
  orderNo: '',
  dateRange: [] as string[]
})

const rejectForm = reactive({
  reason: ''
})

const stats = reactive<RefundStats>({
  pending: 12,
  refunded: 86,
  refundAmount: 25680.50,
  amountGrowth: 12.5,
  refundRate: 3.2,
  rateChange: 0.5
})

const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0
})

const pendingData = ref<RefundRecord[]>([
  { id: 1, orderNo: 'TK202404290001', status: '待处理', orderAmount: 1280.00, refundAmount: 1280.00, refundMethod: '原路退回', applicant: '张三', applyTime: '2024-04-29 14:30:00', reason: '顾客要求退款，菜品不合口味' },
  { id: 2, orderNo: 'TK202404290002', status: '待处理', orderAmount: 850.00, refundAmount: 425.00, refundMethod: '原路退回', applicant: '李四', applyTime: '2024-04-29 13:20:00', reason: '部分菜品退款，有一道菜没做好' },
  { id: 3, orderNo: 'TK202404290003', status: '待处理', orderAmount: 2560.00, refundAmount: 2560.00, refundMethod: '原路退回', applicant: '王五', applyTime: '2024-04-29 12:15:00', reason: '整单退款，顾客临时有事取消' },
  { id: 4, orderNo: 'TK202404290004', status: '待处理', orderAmount: 680.00, refundAmount: 680.00, refundMethod: '原路退回', applicant: '赵六', applyTime: '2024-04-29 11:45:00', reason: '菜品卫生问题，要求退款' },
  { id: 5, orderNo: 'TK202404290005', status: '待处理', orderAmount: 1580.00, refundAmount: 790.00, refundMethod: '原路退回', applicant: '孙七', applyTime: '2024-04-29 10:30:00', reason: '部分退款，菜品分量不足' },
])

const refundedData = ref<RefundRecord[]>([
  { id: 1, orderNo: 'TK202404280001', status: '已退款', orderAmount: 980.00, refundAmount: 980.00, refundMethod: '原路退回', applicant: '周八', applyTime: '2024-04-28 16:30:00', handleTime: '2024-04-28 16:45:00', reason: '顾客要求退款' },
  { id: 2, orderNo: 'TK202404280002', status: '已退款', orderAmount: 1280.00, refundAmount: 640.00, refundMethod: '原路退回', applicant: '吴九', applyTime: '2024-04-28 14:20:00', handleTime: '2024-04-28 14:35:00', reason: '部分菜品退款' },
  { id: 3, orderNo: 'TK202404280003', status: '已退款', orderAmount: 3560.00, refundAmount: 3560.00, refundMethod: '原路退回', applicant: '郑十', applyTime: '2024-04-28 12:15:00', handleTime: '2024-04-28 12:30:00', reason: '整单退款' },
  { id: 4, orderNo: 'TK202404270001', status: '已退款', orderAmount: 580.00, refundAmount: 580.00, refundMethod: '原路退回', applicant: '冯一', applyTime: '2024-04-27 18:30:00', handleTime: '2024-04-27 18:45:00', reason: '菜品问题退款' },
  { id: 5, orderNo: 'TK202404270002', status: '已退款', orderAmount: 2180.00, refundAmount: 2180.00, refundMethod: '原路退回', applicant: '陈二', applyTime: '2024-04-27 15:00:00', handleTime: '2024-04-27 15:20:00', reason: '顾客取消订单' },
])

const rejectedData = ref<RefundRecord[]>([
  { id: 1, orderNo: 'TK202404260001', status: '已拒绝', orderAmount: 680.00, refundAmount: 680.00, refundMethod: '原路退回', applicant: '褚三', applyTime: '2024-04-26 10:30:00', handleTime: '2024-04-26 11:00:00', reason: '顾客要求退款', rejectReason: '已过退款时效，订单已完成超过48小时' },
  { id: 2, orderNo: 'TK202404250001', status: '已拒绝', orderAmount: 1280.00, refundAmount: 1280.00, refundMethod: '原路退回', applicant: '卫四', applyTime: '2024-04-25 14:00:00', handleTime: '2024-04-25 14:30:00', reason: '菜品口味问题', rejectReason: '经核实，顾客已食用大部分菜品，不符合退款条件' },
])

const allData = computed<RefundRecord[]>(() => {
  return [...pendingData.value, ...refundedData.value, ...rejectedData.value]
})

const tabList = computed<TabItem[]>(() => [
  { label: '待处理', value: 'pending', count: pendingData.value.length },
  { label: '已退款', value: 'refunded', count: refundedData.value.length },
  { label: '已拒绝', value: 'rejected', count: rejectedData.value.length },
  { label: '全部', value: 'all', count: allData.value.length }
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
    title: '订单金额',
    key: 'orderAmount',
    minWidth: 120,
    align: 'right',
    render: (_h: any, params: any) => `¥${formatNumber(params.row.orderAmount)}`
  },
  {
    title: '退款金额',
    key: 'refundAmount',
    minWidth: 160,
    align: 'right',
    slot: 'refundAmount'
  },
  {
    title: '退款方式',
    key: 'refundMethod',
    minWidth: 120
  },
  {
    title: '申请人',
    key: 'applicant',
    minWidth: 90
  },
  {
    title: '申请时间',
    key: 'applyTime',
    minWidth: 150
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
    width: 220,
    slot: 'action',
    align: 'center',
    fixed: 'right'
  }
]

const currentTableData = computed(() => {
  const dataMap: Record<string, RefundRecord[]> = {
    pending: pendingData.value,
    refunded: refundedData.value,
    rejected: rejectedData.value,
    all: allData.value
  }
  return dataMap[activeTab.value] || []
})

const formatNumber = (num: number): string => {
  return num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const getStatusColor = (status: string): string => {
  const colorMap: Record<string, string> = {
    '待处理': 'warning',
    '已退款': 'success',
    '已拒绝': 'error'
  }
  return colorMap[status] || 'default'
}

const handleTabChange = (tab: string) => {
  activeTab.value = tab
  pagination.current = 1
  loadTableData()
}

const handleSearch = () => {
  Message.loading({
    content: '正在搜索...',
    duration: 1
  })
  setTimeout(() => {
    loadTableData()
    Message.success('搜索完成')
  }, 500)
}

const handleReset = () => {
  searchForm.orderNo = ''
  searchForm.dateRange = []
  pagination.current = 1
  loadTableData()
  Message.info('已重置搜索条件')
}

const handleViewDetail = (row: RefundRecord) => {
  currentDetail.value = { ...row }
  showDetailModal.value = true
}

const handleApprove = (row: RefundRecord) => {
  Modal.confirm({
    title: '确认通过',
    content: `确定要通过订单【${row.orderNo}】的退款申请吗？`,
    onOk: () => {
      const index = pendingData.value.findIndex(item => item.id === row.id)
      if (index !== -1) {
        const item = { ...pendingData.value[index] }
        item.status = '已退款'
        item.handleTime = new Date().toLocaleString('zh-CN')
        pendingData.value.splice(index, 1)
        refundedData.value.unshift(item)
        stats.pending--
        stats.refunded++
      }
      if (currentDetail.value?.id === row.id) {
        currentDetail.value.status = '已退款'
      }
      Message.success('退款已通过')
    }
  })
}

const handleReject = (row: RefundRecord) => {
  currentDetail.value = { ...row }
  rejectForm.reason = ''
  showRejectModal.value = true
}

const openRejectModal = () => {
  rejectForm.reason = ''
  showDetailModal.value = false
  showRejectModal.value = true
}

const confirmReject = () => {
  if (!rejectForm.reason.trim()) {
    Message.warning('请输入拒绝原因')
    return
  }

  const row = currentDetail.value
  if (!row) return

  const index = pendingData.value.findIndex(item => item.id === row.id)
  if (index !== -1) {
    const item = { ...pendingData.value[index] }
    item.status = '已拒绝'
    item.handleTime = new Date().toLocaleString('zh-CN')
    item.rejectReason = rejectForm.reason
    pendingData.value.splice(index, 1)
    rejectedData.value.unshift(item)
    stats.pending--
  }

  Message.success('已拒绝退款')
  showRejectModal.value = false
}

const handlePageChange = (page: number) => {
  pagination.current = page
  loadTableData()
}

const handlePageSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.current = 1
  loadTableData()
}

const loadTableData = () => {
  tableLoading.value = true
  setTimeout(() => {
    pagination.total = currentTableData.value.length
    tableLoading.value = false
  }, 500)
}

onMounted(() => {
  loadTableData()
})
</script>
