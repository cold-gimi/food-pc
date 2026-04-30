<template>
  <div class="finance">
    <div class="stats-grid">
      <div class="stat-card balance">
        <div class="card-icon">
          <Icon type="ios-cash" :size="32" />
        </div>
        <div class="card-content">
          <div class="card-title">账户余额</div>
          <div class="card-value">¥{{ formatNumber(financeStats.balance) }}</div>
          <div class="card-desc">可提现金额</div>
        </div>
      </div>

      <div class="stat-card income">
        <div class="card-icon">
          <Icon type="ios-trending-up" :size="32" />
        </div>
        <div class="card-content">
          <div class="card-title">本月收款</div>
          <div class="card-value">¥{{ formatNumber(financeStats.monthlyIncome) }}</div>
          <div class="card-desc">较上月 <span class="up">+{{ financeStats.incomeGrowth }}%</span></div>
        </div>
      </div>

      <div class="stat-card expense">
        <div class="card-icon">
          <Icon type="ios-trending-down" :size="32" />
        </div>
        <div class="card-content">
          <div class="card-title">本月支出</div>
          <div class="card-value">¥{{ formatNumber(financeStats.monthlyExpense) }}</div>
          <div class="card-desc">较上月 <span class="down">-{{ financeStats.expenseGrowth }}%</span></div>
        </div>
      </div>

      <div class="stat-card profit">
        <div class="card-icon">
          <Icon type="ios-podium" :size="32" />
        </div>
        <div class="card-content">
          <div class="card-title">本月利润</div>
          <div class="card-value">¥{{ formatNumber(financeStats.monthlyProfit) }}</div>
          <div class="card-desc">利润率 <span class="up">{{ financeStats.profitMargin }}%</span></div>
        </div>
      </div>
    </div>

    <div class="action-bar">
      <div class="action-left">
        <DatePicker 
          v-model="dateRange" 
          type="daterange" 
          placeholder="选择日期范围"
          style="width: 260px"
          @on-change="handleDateChange"
        />
        <Button type="primary" icon="ios-refresh" @click="handleRefresh">刷新</Button>
      </div>
      <div class="action-right">
        <Button icon="ios-checkmark-circle-outline" @click="handleReconciliation">对账</Button>
        <Button type="primary" icon="ios-download-outline" @click="handleExport">导出账单</Button>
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
          :columns="currentColumns" 
          :data="currentTableData" 
          :loading="tableLoading"
          stripe
          @on-selection-change="handleSelectionChange"
        >
          <template #action="{ row, index }">
            <Button type="text" size="small" @click="handleViewDetail(row)">查看明细</Button>
          </template>
          <template #type="{ row }">
            <Tag :color="getTypeColor(row.type)">{{ row.type }}</Tag>
          </template>
          <template #status="{ row }">
            <Tag :color="getStatusColor(row.status)">{{ row.status }}</Tag>
          </template>
          <template #amount="{ row }">
            <span :class="['amount', row.type === '收入' ? 'income' : 'expense']">
              {{ row.type === '收入' ? '+' : '-' }}¥{{ formatNumber(row.amount) }}
            </span>
          </template>
        </Table>
        <div class="pagination-wrapper">
          <Page 
            :total="pagination.total" 
            :page-size="pagination.pageSize"
            :current="pagination.current"
            show-total
            show-elevator
            @on-change="handlePageChange"
          />
        </div>
      </div>
    </div>

    <Modal
      v-model="showDetailModal"
      title="查看明细"
      width="600px"
      :mask-closable="false"
    >
      <div v-if="currentDetail" class="detail-content">
        <div class="detail-section">
          <div class="detail-title">基本信息</div>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">订单编号：</span>
              <span class="detail-value">{{ currentDetail.orderNo }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">交易类型：</span>
              <Tag :color="getTypeColor(currentDetail.type)">{{ currentDetail.type }}</Tag>
            </div>
            <div class="detail-item">
              <span class="detail-label">交易金额：</span>
              <span :class="['detail-value amount', currentDetail.type === '收入' ? 'income' : 'expense']">
                {{ currentDetail.type === '收入' ? '+' : '-' }}¥{{ formatNumber(currentDetail.amount) }}
              </span>
            </div>
            <div class="detail-item">
              <span class="detail-label">支付方式：</span>
              <span class="detail-value">{{ currentDetail.payMethod }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">交易状态：</span>
              <Tag :color="getStatusColor(currentDetail.status)">{{ currentDetail.status }}</Tag>
            </div>
            <div class="detail-item">
              <span class="detail-label">交易时间：</span>
              <span class="detail-value">{{ currentDetail.time }}</span>
            </div>
          </div>
        </div>
        <div class="detail-section" v-if="currentDetail.remark">
          <div class="detail-title">备注信息</div>
          <div class="detail-remark">{{ currentDetail.remark }}</div>
        </div>
      </div>
      <div slot="footer">
        <Button @click="showDetailModal = false">关闭</Button>
        <Button v-if="activeTab === 'withdraw'" type="primary" @click="handleWithdrawAction">
          {{ currentDetail?.status === '待处理' ? '处理提现' : '重新提现' }}
        </Button>
      </div>
    </Modal>

    <Modal
      v-model="showReconciliationModal"
      title="对账确认"
      width="500px"
      @on-ok="confirmReconciliation"
    >
      <div class="reconciliation-content">
        <div class="reconciliation-item">
          <span class="reconciliation-label">对账期间：</span>
          <span class="reconciliation-value">{{ dateRangeText }}</span>
        </div>
        <div class="reconciliation-item">
          <span class="reconciliation-label">收款笔数：</span>
          <span class="reconciliation-value">{{ incomeCount }} 笔</span>
        </div>
        <div class="reconciliation-item">
          <span class="reconciliation-label">收款总额：</span>
          <span class="reconciliation-value income">+¥{{ formatNumber(incomeTotal) }}</span>
        </div>
        <div class="reconciliation-item">
          <span class="reconciliation-label">支出笔数：</span>
          <span class="reconciliation-value">{{ expenseCount }} 笔</span>
        </div>
        <div class="reconciliation-item">
          <span class="reconciliation-label">支出总额：</span>
          <span class="reconciliation-value expense">-¥{{ formatNumber(expenseTotal) }}</span>
        </div>
        <div class="reconciliation-item total">
          <span class="reconciliation-label">净额：</span>
          <span class="reconciliation-value" :class="incomeTotal - expenseTotal >= 0 ? 'income' : 'expense'">
            {{ incomeTotal - expenseTotal >= 0 ? '+' : '' }}¥{{ formatNumber(incomeTotal - expenseTotal) }}
          </span>
        </div>
      </div>
    </Modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { Message } from 'view-ui-plus'
import * as XLSX from 'xlsx'

interface FinanceStats {
  balance: number
  monthlyIncome: number
  monthlyExpense: number
  monthlyProfit: number
  incomeGrowth: number
  expenseGrowth: number
  profitMargin: number
}

interface TableRow {
  id: number
  orderNo: string
  type: string
  amount: number
  payMethod: string
  status: string
  time: string
  remark?: string
}

interface TabItem {
  label: string
  value: string
  count: number
}

const activeTab = ref('income')
const tableLoading = ref(false)
const showDetailModal = ref(false)
const showReconciliationModal = ref(false)
const currentDetail = ref<TableRow | null>(null)
const dateRange = ref<string[]>([])
const selectedRows = ref<TableRow[]>([])

const financeStats = reactive<FinanceStats>({
  balance: 125680.50,
  monthlyIncome: 256800.00,
  monthlyExpense: 125600.00,
  monthlyProfit: 131200.00,
  incomeGrowth: 15.6,
  expenseGrowth: 8.2,
  profitMargin: 51.1
})

const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0
})

const tabList = computed<TabItem[]>(() => [
  { label: '收款记录', value: 'income', count: incomeData.value.length },
  { label: '支出记录', value: 'expense', count: expenseData.value.length },
  { label: '提现记录', value: 'withdraw', count: withdrawData.value.length }
])

const incomeData = ref<TableRow[]>([
  { id: 1, orderNo: 'SK202404290001', type: '收入', amount: 1280.00, payMethod: '微信支付', status: '已完成', time: '2024-04-29 14:30:00', remark: '堂食订单' },
  { id: 2, orderNo: 'SK202404290002', type: '收入', amount: 850.00, payMethod: '支付宝', status: '已完成', time: '2024-04-29 13:20:00', remark: '外卖订单' },
  { id: 3, orderNo: 'SK202404290003', type: '收入', amount: 2560.00, payMethod: '微信支付', status: '已完成', time: '2024-04-29 12:15:00', remark: '团建套餐' },
  { id: 4, orderNo: 'SK202404290004', type: '收入', amount: 680.00, payMethod: '现金', status: '已完成', time: '2024-04-29 11:45:00' },
  { id: 5, orderNo: 'SK202404290005', type: '收入', amount: 1580.00, payMethod: '微信支付', status: '已完成', time: '2024-04-29 10:30:00', remark: '会员充值' },
  { id: 6, orderNo: 'SK202404290006', type: '收入', amount: 920.00, payMethod: '支付宝', status: '已完成', time: '2024-04-29 09:45:00' },
  { id: 7, orderNo: 'SK202404290007', type: '收入', amount: 1850.00, payMethod: '微信支付', status: '已完成', time: '2024-04-28 21:30:00', remark: '生日宴套餐' },
  { id: 8, orderNo: 'SK202404290008', type: '收入', amount: 750.00, payMethod: '现金', status: '已完成', time: '2024-04-28 20:15:00' },
])

const expenseData = ref<TableRow[]>([
  { id: 1, orderNo: 'ZC202404290001', type: '支出', amount: 5800.00, payMethod: '银行转账', status: '已完成', time: '2024-04-29 09:00:00', remark: '食材采购' },
  { id: 2, orderNo: 'ZC202404290002', type: '支出', amount: 12000.00, payMethod: '银行转账', status: '已完成', time: '2024-04-28 16:30:00', remark: '员工工资发放' },
  { id: 3, orderNo: 'ZC202404290003', type: '支出', amount: 3500.00, payMethod: '微信支付', status: '已完成', time: '2024-04-28 10:00:00', remark: '厨房设备维修' },
  { id: 4, orderNo: 'ZC202404290004', type: '支出', amount: 2800.00, payMethod: '银行转账', status: '已完成', time: '2024-04-27 15:00:00', remark: '水电费' },
  { id: 5, orderNo: 'ZC202404290005', type: '支出', amount: 1500.00, payMethod: '支付宝', status: '已完成', time: '2024-04-26 11:30:00', remark: '办公用品采购' },
])

const withdrawData = ref<TableRow[]>([
  { id: 1, orderNo: 'TX202404290001', type: '支出', amount: 50000.00, payMethod: '银行转账', status: '待处理', time: '2024-04-29 10:00:00', remark: '提现至对公账户' },
  { id: 2, orderNo: 'TX202404280001', type: '支出', amount: 30000.00, payMethod: '银行转账', status: '已完成', time: '2024-04-28 14:30:00', remark: '提现至对公账户' },
  { id: 3, orderNo: 'TX202404250001', type: '支出', amount: 80000.00, payMethod: '银行转账', status: '已完成', time: '2024-04-25 09:15:00', remark: '提现至对公账户' },
  { id: 4, orderNo: 'TX202404200001', type: '支出', amount: 45000.00, payMethod: '银行转账', status: '已拒绝', time: '2024-04-20 16:00:00', remark: '提现金额超出限额' },
])

const incomeCount = computed(() => incomeData.value.length)
const expenseCount = computed(() => expenseData.value.length)
const incomeTotal = computed(() => incomeData.value.reduce((sum, item) => sum + item.amount, 0))
const expenseTotal = computed(() => expenseData.value.reduce((sum, item) => sum + item.amount, 0))

const dateRangeText = computed(() => {
  if (dateRange.value && dateRange.value.length === 2) {
    return `${dateRange.value[0]} 至 ${dateRange.value[1]}`
  }
  return '本月'
})

const baseColumns = [
  {
    type: 'selection',
    width: 60,
    align: 'center'
  },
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
    minWidth: 160,
    ellipsis: true,
    tooltip: true
  }
]

const incomeColumns = [
  ...baseColumns,
  {
    title: '交易类型',
    key: 'type',
    width: 100,
    slot: 'type'
  },
  {
    title: '交易金额',
    key: 'amount',
    width: 140,
    slot: 'amount',
    align: 'right'
  },
  {
    title: '支付方式',
    key: 'payMethod',
    width: 100
  },
  {
    title: '交易状态',
    key: 'status',
    width: 100,
    slot: 'status'
  },
  {
    title: '交易时间',
    key: 'time',
    width: 170
  },
  {
    title: '操作',
    key: 'action',
    width: 100,
    slot: 'action',
    align: 'center',
    fixed: 'right'
  }
]

const expenseColumns = [
  ...baseColumns,
  {
    title: '交易类型',
    key: 'type',
    width: 100,
    slot: 'type'
  },
  {
    title: '交易金额',
    key: 'amount',
    width: 140,
    slot: 'amount',
    align: 'right'
  },
  {
    title: '支付方式',
    key: 'payMethod',
    width: 100
  },
  {
    title: '交易状态',
    key: 'status',
    width: 100,
    slot: 'status'
  },
  {
    title: '交易时间',
    key: 'time',
    width: 170
  },
  {
    title: '操作',
    key: 'action',
    width: 100,
    slot: 'action',
    align: 'center',
    fixed: 'right'
  }
]

const withdrawColumns = [
  ...baseColumns,
  {
    title: '提现金额',
    key: 'amount',
    width: 140,
    slot: 'amount',
    align: 'right'
  },
  {
    title: '提现方式',
    key: 'payMethod',
    width: 100
  },
  {
    title: '提现状态',
    key: 'status',
    width: 100,
    slot: 'status'
  },
  {
    title: '申请时间',
    key: 'time',
    width: 170
  },
  {
    title: '操作',
    key: 'action',
    width: 100,
    slot: 'action',
    align: 'center',
    fixed: 'right'
  }
]

const currentColumns = computed(() => {
  const columnMap: Record<string, typeof incomeColumns> = {
    income: incomeColumns,
    expense: expenseColumns,
    withdraw: withdrawColumns
  }
  return columnMap[activeTab.value] || incomeColumns
})

const currentTableData = computed(() => {
  const dataMap: Record<string, typeof incomeData.value> = {
    income: incomeData.value,
    expense: expenseData.value,
    withdraw: withdrawData.value
  }
  return dataMap[activeTab.value] || []
})

const formatNumber = (num: number): string => {
  return num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const getTypeColor = (type: string): string => {
  const colorMap: Record<string, string> = {
    '收入': 'success',
    '支出': 'error'
  }
  return colorMap[type] || 'default'
}

const getStatusColor = (status: string): string => {
  const colorMap: Record<string, string> = {
    '已完成': 'success',
    '待处理': 'warning',
    '已拒绝': 'error',
    '处理中': 'processing'
  }
  return colorMap[status] || 'default'
}

const handleTabChange = (tab: string) => {
  activeTab.value = tab
  pagination.current = 1
  loadTableData()
}

const handleDateChange = () => {
  loadTableData()
}

const handleRefresh = () => {
  Message.loading({
    content: '正在刷新数据...',
    duration: 1.5
  })
  setTimeout(() => {
    loadTableData()
    Message.success('数据已刷新')
  }, 1000)
}

const handleReconciliation = () => {
  showReconciliationModal.value = true
}

const confirmReconciliation = () => {
  Message.success('对账完成')
  showReconciliationModal.value = false
}

const handleExport = () => {
  Message.info('正在生成账单文件...')
  
  try {
    const currentData = currentTableData.value
    const tabName = activeTab.value === 'income' ? '收款记录' : 
                   activeTab.value === 'expense' ? '支出记录' : '提现记录'
    
    if (currentData.length === 0) {
      Message.warning('当前标签页没有可导出的数据')
      return
    }
    
    const exportData = currentData.map((row, index) => {
      const baseData = {
        '序号': index + 1,
        '订单编号': row.orderNo,
        '交易类型': row.type,
        '交易金额': row.type === '收入' ? `+¥${formatNumber(row.amount)}` : `-¥${formatNumber(row.amount)}`,
        '支付方式': row.payMethod,
        '交易状态': row.status,
        '交易时间': row.time,
        '备注': row.remark || ''
      }
      return baseData
    })
    
    const worksheet = XLSX.utils.json_to_sheet(exportData)
    
    const colWidths = [
      { wch: 8 },
      { wch: 22 },
      { wch: 10 },
      { wch: 14 },
      { wch: 14 },
      { wch: 10 },
      { wch: 20 },
      { wch: 20 }
    ]
    worksheet['!cols'] = colWidths
    
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, tabName)
    
    const summaryData = [
      { '统计项': '当前标签页', '值': tabName },
      { '统计项': '记录条数', '值': currentData.length },
      { '统计项': '导出时间', '值': new Date().toLocaleString('zh-CN') }
    ]
    
    if (activeTab.value === 'income') {
      summaryData.push({ '统计项': '收入总额', '值': `¥${formatNumber(incomeTotal.value)}` })
    } else if (activeTab.value === 'expense') {
      summaryData.push({ '统计项': '支出总额', '值': `¥${formatNumber(expenseTotal.value)}` })
    }
    
    const summarySheet = XLSX.utils.json_to_sheet(summaryData)
    XLSX.utils.book_append_sheet(workbook, summarySheet, '统计信息')
    
    const fileName = `账单_${tabName}_${new Date().toISOString().slice(0, 10)}.xlsx`
    
    XLSX.writeFile(workbook, fileName)
    
    Message.success(`账单导出成功：${fileName}`)
  } catch (error) {
    console.error('导出失败:', error)
    Message.error('账单导出失败，请重试')
  }
}

const handleViewDetail = (row: TableRow) => {
  currentDetail.value = row
  showDetailModal.value = true
}

const handleSelectionChange = (selection: TableRow[]) => {
  selectedRows.value = selection
}

const handlePageChange = (page: number) => {
  pagination.current = page
  loadTableData()
}

const handleWithdrawAction = () => {
  if (!currentDetail.value) return
  
  if (currentDetail.value.status === '待处理') {
    Message.loading({
      content: '正在处理提现...',
      duration: 2
    })
    setTimeout(() => {
      currentDetail.value!.status = '已完成'
      Message.success('提现已完成')
      showDetailModal.value = false
    }, 2000)
  } else {
    Message.info('重新提现申请已提交')
    showDetailModal.value = false
  }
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
