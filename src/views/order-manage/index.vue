<template>
  <div class="order-manage">
    <div class="search-section">
      <div class="search-form">
        <div class="search-row basic">
          <Form layout="inline" :model="searchForm">
            <FormItem label="订单日期">
              <DatePicker
                v-model="searchForm.dateRange"
                type="daterange"
                placement="bottom-start"
                placeholder="选择日期范围"
                style="width: 260px"
              />
            </FormItem>
            <FormItem label="订单状态">
              <Select
                v-model="searchForm.status"
                placeholder="请选择订单状态"
                clearable
                style="width: 150px"
              >
                <Option value="pending">待接单</Option>
                <Option value="processing">制作中</Option>
                <Option value="completed">已完成</Option>
                <Option value="refunded">已退款</Option>
                <Option value="cancelled">已取消</Option>
              </Select>
            </FormItem>
            <FormItem label="订单号">
              <Input
                v-model="searchForm.orderNo"
                placeholder="请输入订单号"
                clearable
                style="width: 200px"
              />
            </FormItem>
            <FormItem>
              <Button type="primary" @click="handleSearch">
                <Icon type="ios-search" /> 搜索
              </Button>
              <Button style="margin-left: 12px" @click="handleReset">
                <Icon type="ios-refresh" /> 重置
              </Button>
              <Button style="margin-left: 12px" @click="toggleAdvancedSearch">
                <Icon :type="showAdvancedSearch ? 'ios-arrow-up' : 'ios-arrow-down'" /> 
                {{ showAdvancedSearch ? '收起高级筛选' : '高级筛选' }}
              </Button>
              <Button type="primary" style="margin-left: 12px" @click="handleExport">
                <Icon type="ios-cloud-download" /> 导出Excel
              </Button>
            </FormItem>
          </Form>
        </div>
        <div v-if="showAdvancedSearch" class="search-row advanced">
          <Form layout="inline" :model="searchForm">
            <FormItem label="顾客姓名">
              <Input
                v-model="searchForm.customerName"
                placeholder="请输入顾客姓名"
                clearable
                style="width: 150px"
              />
            </FormItem>
            <FormItem label="联系电话">
              <Input
                v-model="searchForm.customerPhone"
                placeholder="请输入联系电话"
                clearable
                style="width: 150px"
              />
            </FormItem>
            <FormItem label="桌台号">
              <Input
                v-model="searchForm.tableNo"
                placeholder="请输入桌台号"
                clearable
                style="width: 120px"
              />
            </FormItem>
            <FormItem label="金额范围">
              <InputNumber v-model="searchForm.minAmount" :min="0" placeholder="最低" style="width: 100px" />
              <span style="margin: 0 8px">至</span>
              <InputNumber v-model="searchForm.maxAmount" :min="0" placeholder="最高" style="width: 100px" />
            </FormItem>
            <FormItem label="支付方式">
              <Select
                v-model="searchForm.payType"
                placeholder="请选择支付方式"
                clearable
                style="width: 150px"
              >
                <Option value="wechat">微信支付</Option>
                <Option value="alipay">支付宝</Option>
                <Option value="cash">现金</Option>
                <Option value="member">会员余额</Option>
              </Select>
            </FormItem>
          </Form>
        </div>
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
        :data="orderList" 
        :loading="tableLoading"
        stripe
      >
        <template #orderNo="{ row }">
          <span class="order-link" @click="handleViewDetail(row)">{{ row.orderNo }}</span>
        </template>
        <template #status="{ row }">
          <Tag :color="getStatusColor(row.status)">
            {{ getStatusName(row.status) }}
          </Tag>
        </template>
        <template #totalAmount="{ row }">
          <span class="amount">¥{{ row.totalAmount.toFixed(2) }}</span>
        </template>
        <template #action="{ row }">
          <Button 
            v-for="(btn, index) in getActionButtons(row)" 
            :key="btn.type"
            :type="btn.btnType || 'default'"
            size="small"
            :style="{ marginLeft: index > 0 ? '10px' : '0', marginRight: index < getActionButtons(row).length - 1 ? '10px' : '0' }"
            @click="handleAction(row, btn.type)"
          >
            {{ btn.label }}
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

    <Modal
      v-model="showDetailModal"
      title="订单详情"
      width="700px"
      :mask-closable="false"
      class="order-detail-modal"
    >
      <div v-if="currentDetail" class="detail-content">
        <div class="detail-header">
          <div class="order-basic">
            <div class="order-no">订单号：{{ currentDetail.orderNo }}</div>
            <div class="order-status">
              <Tag :color="getStatusColor(currentDetail.status)">
                {{ getStatusName(currentDetail.status) }}
              </Tag>
            </div>
          </div>
          <div class="order-time">
            <div>下单时间：{{ currentDetail.createdAt }}</div>
          </div>
        </div>

        <div class="detail-section">
          <div class="detail-title">顾客信息</div>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">顾客姓名：</span>
              <span class="detail-value">{{ currentDetail.customerName || '-' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">联系电话：</span>
              <span class="detail-value">{{ currentDetail.customerPhone || '-' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">桌台号：</span>
              <span class="detail-value">{{ currentDetail.tableNo ? currentDetail.tableNo + '号桌' : '-' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">用餐人数：</span>
              <span class="detail-value">{{ currentDetail.guestCount || '-' }}人</span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <div class="detail-title">订单商品</div>
          <div class="goods-table">
            <div class="goods-header">
              <span class="goods-name">商品名称</span>
              <span class="goods-price">单价</span>
              <span class="goods-quantity">数量</span>
              <span class="goods-subtotal">小计</span>
            </div>
            <div v-for="(item, index) in currentDetail.items" :key="index" class="goods-row">
              <span class="goods-name">{{ item.name }}</span>
              <span class="goods-price">¥{{ item.price.toFixed(2) }}</span>
              <span class="goods-quantity">{{ item.quantity }}</span>
              <span class="goods-subtotal">¥{{ (item.price * item.quantity).toFixed(2) }}</span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <div class="detail-title">金额信息</div>
          <div class="amount-section">
            <div class="amount-row">
              <span class="amount-label">商品金额：</span>
              <span class="amount-value">¥{{ currentDetail.totalAmount.toFixed(2) }}</span>
            </div>
            <div class="amount-row">
              <span class="amount-label">优惠金额：</span>
              <span class="amount-value discount">-¥{{ (currentDetail.discountAmount || 0).toFixed(2) }}</span>
            </div>
            <div class="amount-row total">
              <span class="amount-label">实付金额：</span>
              <span class="amount-value">¥{{ (currentDetail.payAmount || currentDetail.totalAmount).toFixed(2) }}</span>
            </div>
            <div class="amount-row">
              <span class="amount-label">支付方式：</span>
              <span class="amount-value">{{ getPayTypeName(currentDetail.payType) }}</span>
            </div>
          </div>
        </div>

        <div v-if="currentDetail.remark" class="detail-section">
          <div class="detail-title">订单备注</div>
          <div class="detail-remark">
            <Icon type="ios-paper" style="margin-right: 4px" />
            {{ currentDetail.remark }}
          </div>
        </div>
      </div>
      <div slot="footer">
        <Button @click="showDetailModal = false">关闭</Button>
        <Button 
          v-for="btn in getDetailActionButtons()" 
          :key="btn.type"
          :type="btn.btnType || 'default'"
          :style="{ marginLeft: '8px' }"
          @click="handleAction(currentDetail, btn.type)"
        >
          {{ btn.label }}
        </Button>
      </div>
    </Modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { Message, Modal } from 'view-ui-plus'
import * as XLSX from 'xlsx'
import { usePagination } from '@/composables/usePagination'
import {
  getOrderList,
  type OrderItem,
  type OrderListParams
} from '@/api/order'

type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled' | 'refunded'
type ActionType = 'accept' | 'process' | 'complete' | 'cancel' | 'refund' | 'print'

interface SearchForm {
  dateRange: string[]
  status: OrderStatus | ''
  orderNo: string
  customerName: string
  customerPhone: string
  tableNo: string
  minAmount: number | null
  maxAmount: number | null
  payType: string
}

interface TabItem {
  label: string
  value: OrderStatus | 'all'
  count: number
}

interface ActionButton {
  type: ActionType
  label: string
  btnType?: string
  margin?: string
}

const tableLoading = ref(false)
const orderList = ref<OrderItem[]>([])
const currentDetail = ref<OrderItem | null>(null)
const showDetailModal = ref(false)
const showAdvancedSearch = ref(false)
const activeTab = ref<OrderStatus | 'all'>('all')

const {
  currentPage,
  pageSize,
  total,
  handlePageChange,
  handlePageSizeChange,
  setTotal
} = usePagination(10, 0)

const searchForm = reactive<SearchForm>({
  dateRange: [],
  status: '',
  orderNo: '',
  customerName: '',
  customerPhone: '',
  tableNo: '',
  minAmount: null,
  maxAmount: null,
  payType: ''
})

const tabCounts = reactive({
  all: 0,
  pending: 0,
  processing: 0,
  completed: 0,
  cancelled: 0,
  refunded: 0
})

const tabList = computed<TabItem[]>(() => [
  { label: '全部', value: 'all', count: tabCounts.all },
  { label: '待接单', value: 'pending', count: tabCounts.pending },
  { label: '制作中', value: 'processing', count: tabCounts.processing },
  { label: '已完成', value: 'completed', count: tabCounts.completed },
  { label: '已退款', value: 'refunded', count: tabCounts.refunded }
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
    title: '订单号',
    key: 'orderNo',
    minWidth: 200,
    slot: 'orderNo'
  },
  {
    title: '顾客姓名',
    key: 'customerName',
    minWidth: 100
  },
  {
    title: '联系电话',
    key: 'customerPhone',
    minWidth: 120
  },
  {
    title: '桌台号',
    key: 'tableNo',
    minWidth: 80,
    align: 'center',
    render: (_h: any, params: any) => params.row.tableNo ? `${params.row.tableNo}号桌` : '-'
  },
  {
    title: '订单金额',
    key: 'totalAmount',
    minWidth: 100,
    align: 'right',
    slot: 'totalAmount'
  },
  {
    title: '订单状态',
    key: 'status',
    minWidth: 100,
    align: 'center',
    slot: 'status'
  },
  {
    title: '下单时间',
    key: 'createdAt',
    minWidth: 160
  },
  {
    title: '操作',
    key: 'action',
    minWidth: 250,
    width: 250,
    align: 'center',
    fixed: 'right',
    slot: 'action'
  }
]

const getStatusName = (status: string): string => {
  const statusMap: Record<string, string> = {
    pending: '待接单',
    processing: '制作中',
    completed: '已完成',
    cancelled: '已取消',
    refunded: '已退款'
  }
  return statusMap[status] || '未知'
}

const getStatusColor = (status: string): string => {
  const colorMap: Record<string, string> = {
    pending: 'warning',
    processing: 'primary',
    completed: 'success',
    cancelled: 'default',
    refunded: 'error'
  }
  return colorMap[status] || 'default'
}

const getPayTypeName = (type: string): string => {
  const typeMap: Record<string, string> = {
    wechat: '微信支付',
    alipay: '支付宝',
    cash: '现金',
    member: '会员余额'
  }
  return typeMap[type] || '未知'
}

const getActionButtons = (row: OrderItem): ActionButton[] => {
  const buttons: ActionButton[] = []
  
  switch (row.status) {
    case 'pending':
      buttons.push({ type: 'accept', label: '接单', btnType: 'primary' })
      buttons.push({ type: 'cancel', label: '取消订单', margin: '0 8px' })
      break
    case 'processing':
      buttons.push({ type: 'complete', label: '完成', btnType: 'success' })
      buttons.push({ type: 'cancel', label: '取消订单', margin: '0 8px' })
      break
    case 'completed':
      buttons.push({ type: 'refund', label: '退款', btnType: 'error' })
      break
    default:
      break
  }
  
  buttons.push({ type: 'print', label: '打印', margin: buttons.length > 0 ? '0 8px' : '0' })
  
  return buttons
}

const getDetailActionButtons = (): ActionButton[] => {
  if (!currentDetail.value) return []
  return getActionButtons(currentDetail.value)
}

const loadOrderList = async () => {
  tableLoading.value = true
  try {
    const params: OrderListParams = {
      page: currentPage.value,
      pageSize: pageSize.value
    }
    
    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startDate = searchForm.dateRange[0]
      params.endDate = searchForm.dateRange[1]
    }
    
    if (activeTab.value !== 'all') {
      params.status = activeTab.value
    } else if (searchForm.status) {
      params.status = searchForm.status
    }
    
    if (searchForm.orderNo) params.keyword = searchForm.orderNo
    
    const res = await getOrderList(params)
    if (res.code === 200) {
      orderList.value = res.data.list
      setTotal(res.data.total)
    }
  } catch (error) {
    Message.error('订单列表加载失败')
    console.error('订单列表加载失败:', error)
  } finally {
    tableLoading.value = false
  }
}

const loadTabCounts = async () => {
  try {
    const res = await getOrderList({ page: 1, pageSize: 1000 })
    if (res.code === 200) {
      const allList = res.data.list
      tabCounts.all = allList.length
      tabCounts.pending = allList.filter(o => o.status === 'pending').length
      tabCounts.processing = allList.filter(o => o.status === 'processing').length
      tabCounts.completed = allList.filter(o => o.status === 'completed').length
      tabCounts.cancelled = allList.filter(o => o.status === 'cancelled').length
      tabCounts.refunded = allList.filter(o => o.status === 'refunded').length
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

const handleSearch = () => {
  currentPage.value = 1
  loadOrderList()
}

const handleReset = () => {
  searchForm.dateRange = []
  searchForm.status = ''
  searchForm.orderNo = ''
  searchForm.customerName = ''
  searchForm.customerPhone = ''
  searchForm.tableNo = ''
  searchForm.minAmount = null
  searchForm.maxAmount = null
  searchForm.payType = ''
  showAdvancedSearch.value = false
  currentPage.value = 1
  loadOrderList()
}

const toggleAdvancedSearch = () => {
  showAdvancedSearch.value = !showAdvancedSearch.value
}

const handleTabChange = (tab: OrderStatus | 'all') => {
  activeTab.value = tab
  currentPage.value = 1
  loadOrderList()
}

const handleViewDetail = (row: OrderItem) => {
  currentDetail.value = row
  showDetailModal.value = true
}

const handleAction = (row: OrderItem | null, actionType: ActionType) => {
  if (!row) return
  
  const actionMap: Record<ActionType, { title: string; content: string; successMsg: string; targetStatus?: OrderStatus }> = {
    accept: {
      title: '确认接单',
      content: `确定要接受订单【${row.orderNo}】吗？`,
      successMsg: '接单成功',
      targetStatus: 'processing'
    },
    process: {
      title: '开始制作',
      content: `确定要开始制作订单【${row.orderNo}】吗？`,
      successMsg: '已开始制作',
      targetStatus: 'processing'
    },
    complete: {
      title: '完成订单',
      content: `确定要完成订单【${row.orderNo}】吗？`,
      successMsg: '订单已完成',
      targetStatus: 'completed'
    },
    cancel: {
      title: '取消订单',
      content: `确定要取消订单【${row.orderNo}】吗？取消后无法恢复。`,
      successMsg: '订单已取消',
      targetStatus: 'cancelled'
    },
    refund: {
      title: '确认退款',
      content: `确定要为订单【${row.orderNo}】办理退款吗？`,
      successMsg: '退款成功',
      targetStatus: 'refunded'
    },
    print: {
      title: '打印订单',
      content: `正在打印订单【${row.orderNo}】...`,
      successMsg: '打印任务已发送'
    }
  }
  
  const action = actionMap[actionType]
  
  if (actionType === 'print') {
    Message.info(action.successMsg)
    return
  }
  
  Modal.confirm({
    title: action.title,
    content: action.content,
    onOk: async () => {
      try {
        if (action.targetStatus) {
          const index = orderList.value.findIndex(o => o.id === row.id)
          if (index !== -1) {
            orderList.value[index].status = action.targetStatus
          }
          if (currentDetail.value && currentDetail.value.id === row.id) {
            currentDetail.value.status = action.targetStatus
          }
        }
        Message.success(action.successMsg)
        loadTabCounts()
        loadOrderList()
      } catch (error) {
        Message.error('操作失败')
      }
    }
  })
}

const handleExport = () => {
  const exportData = orderList.value.map(row => ({
    '序号': orderList.value.indexOf(row) + 1,
    '订单号': row.orderNo,
    '顾客姓名': row.customerName || '-',
    '联系电话': row.customerPhone || '-',
    '桌台号': row.tableNo ? `${row.tableNo}号桌` : '-',
    '订单金额': row.totalAmount.toFixed(2),
    '订单状态': getStatusName(row.status),
    '下单时间': row.createdAt
  }))
  
  const worksheet = XLSX.utils.json_to_sheet(exportData)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, '订单列表')
  
  const colWidths = [
    { wch: 8 },
    { wch: 25 },
    { wch: 12 },
    { wch: 15 },
    { wch: 12 },
    { wch: 12 },
    { wch: 10 },
    { wch: 20 }
  ]
  worksheet['!cols'] = colWidths
  
  const now = new Date()
  const fileName = `订单列表_${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, '0')}${now.getDate().toString().padStart(2, '0')}.xlsx`
  
  XLSX.writeFile(workbook, fileName)
  Message.success('导出成功')
}

watch([currentPage, pageSize], () => {
  loadOrderList()
})

onMounted(() => {
  loadTabCounts()
  loadOrderList()
})
</script>

<style scoped lang="scss">
.order-manage {
  width: 100%;
}

.search-section {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.search-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
  
  &.advanced {
    padding-top: 16px;
    border-top: 1px dashed #e8eaed;
  }
  
  .ivu-form-item {
    margin-bottom: 0;
    margin-right: 0;
  }
}

.tab-section {
  background: #fff;
  border-radius: 8px 8px 0 0;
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

.order-link {
  color: #2d8cf0;
  cursor: pointer;
  text-decoration: underline;

  &:hover {
    color: #5cadff;
  }
}

.amount {
  font-weight: 600;
  color: #ff4d4f;
}

.detail-content {
  .detail-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding-bottom: 16px;
    border-bottom: 1px solid #f0f0f0;
    margin-bottom: 20px;
  }

  .order-basic {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .order-no {
    font-size: 16px;
    font-weight: 600;
    color: #333;
  }

  .order-time {
    font-size: 13px;
    color: #666;
  }

  .detail-section {
    margin-bottom: 24px;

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
  }

  .goods-table {
    border: 1px solid #e8eaed;
    border-radius: 6px;
    overflow: hidden;
  }

  .goods-header {
    display: grid;
    grid-template-columns: 2fr 1fr 1fr 1fr;
    background: #fafbfc;
    padding: 12px 16px;
    font-size: 13px;
    font-weight: 600;
    color: #666;
    border-bottom: 1px solid #e8eaed;
  }

  .goods-row {
    display: grid;
    grid-template-columns: 2fr 1fr 1fr 1fr;
    padding: 12px 16px;
    font-size: 13px;
    color: #333;
    border-bottom: 1px solid #f0f0f0;

    &:last-child {
      border-bottom: none;
    }
  }

  .goods-name {
    text-align: left;
  }

  .goods-price,
  .goods-quantity,
  .goods-subtotal {
    text-align: center;
  }

  .amount-section {
    background: #fafbfc;
    border-radius: 6px;
    padding: 16px;
  }

  .amount-row {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    padding: 8px 0;
    font-size: 13px;

    &.total {
      padding-top: 12px;
      margin-top: 8px;
      border-top: 1px solid #e8eaed;
      font-size: 15px;
      font-weight: 600;
    }
  }

  .amount-label {
    color: #666;
  }

  .amount-value {
    margin-left: 12px;
    color: #333;
    min-width: 80px;
    text-align: right;

    &.discount {
      color: #52c41a;
    }

    .amount-row.total & {
      color: #ff4d4f;
      font-size: 18px;
    }
  }

  .detail-remark {
    font-size: 13px;
    color: #666;
    line-height: 1.6;
    background: #fafbfc;
    padding: 12px 16px;
    border-radius: 6px;
  }
}
</style>
