<template>
  <div class="coupon-manage">
    <div class="stats-grid">
      <div class="stat-card issued">
        <div class="card-icon">
          <Icon type="ios-pricetags" :size="32" />
        </div>
        <div class="card-content">
          <div class="card-title">已发放</div>
          <div class="card-value">{{ formatNumber(couponStats.totalIssued) }}</div>
          <div class="card-desc">张优惠券</div>
        </div>
      </div>

      <div class="stat-card used">
        <div class="card-icon">
          <Icon type="ios-checkmark-circle" :size="32" />
        </div>
        <div class="card-content">
          <div class="card-title">已使用</div>
          <div class="card-value">{{ formatNumber(couponStats.totalUsed) }}</div>
          <div class="card-desc">张优惠券</div>
        </div>
      </div>

      <div class="stat-card discount">
        <div class="card-icon">
          <Icon type="ios-cash" :size="32" />
        </div>
        <div class="card-content">
          <div class="card-title">优惠金额</div>
          <div class="card-value">¥{{ formatNumber(couponStats.totalDiscount) }}</div>
          <div class="card-desc">累计优惠</div>
        </div>
      </div>

      <div class="stat-card usage">
        <div class="card-icon">
          <Icon type="ios-podium" :size="32" />
        </div>
        <div class="card-content">
          <div class="card-title">使用率</div>
          <div class="card-value">{{ couponStats.usageRate }}%</div>
          <div class="card-desc">总体使用情况</div>
        </div>
      </div>
    </div>

    <div class="action-bar">
      <div class="action-left">
        <Select v-model="searchForm.type" placeholder="优惠券类型" clearable style="width: 150px">
          <Option value="full_reduction">满减券</Option>
          <Option value="discount">折扣券</Option>
          <Option value="voucher">代金券</Option>
        </Select>
        <Select v-model="searchForm.status" placeholder="状态" clearable style="width: 120px">
          <Option :value="1">启用中</Option>
          <Option :value="0">已停用</Option>
        </Select>
        <Input v-model="searchForm.keyword" placeholder="搜索优惠券名称" clearable style="width: 200px">
          <Button slot="append" icon="ios-search" @click="handleSearch"></Button>
        </Input>
      </div>
      <div class="action-right">
        <Button type="primary" icon="ios-add" @click="openCreateModal">创建优惠券</Button>
      </div>
    </div>

    <div class="coupon-list">
      <div v-for="coupon in couponList" :key="coupon.id" class="coupon-card" @click="handleViewDetail(coupon)">
        <div class="coupon-header" :class="coupon.type">
          <div class="coupon-value">
            <span v-if="coupon.type === 'full_reduction'" class="currency">¥</span>
            <span class="value">{{ coupon.value }}</span>
            <span v-if="coupon.type === 'discount'" class="unit">折</span>
          </div>
          <div class="coupon-type">
            <Tag :color="getTypeColor(coupon.type)" size="small">
              {{ getTypeName(coupon.type) }}
            </Tag>
          </div>
          <div class="coupon-condition" v-if="coupon.type === 'full_reduction' && coupon.condition">
            满{{ coupon.condition }}元可用
          </div>
        </div>
        <div class="coupon-body">
          <div class="coupon-name">{{ coupon.name }}</div>
          <div class="coupon-info">
            <div class="info-item">
              <span class="info-label">有效期：</span>
              <span class="info-value">{{ formatDate(coupon.startTime) }} ~ {{ formatDate(coupon.endTime) }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">使用说明：</span>
              <span class="info-value">{{ coupon.description }}</span>
            </div>
          </div>
        </div>
        <div class="coupon-footer">
          <div class="coupon-count">
            <span>已发放 <strong>{{ coupon.usedQuantity }}</strong> / 总量 <strong>{{ coupon.totalQuantity }}</strong></span>
          </div>
          <div class="coupon-actions" @click.stop>
            <Button size="small" icon="ios-create" @click="handleEdit(coupon)">编辑</Button>
            <Button
              :type="coupon.status === 1 ? 'default' : 'success'"
              size="small"
              :icon="coupon.status === 1 ? 'ios-remove-circle' : 'ios-checkmark-circle'"
              @click="handleToggleStatus(coupon)"
            >
              {{ coupon.status === 1 ? '停用' : '启用' }}
            </Button>
            <Button
              type="error"
              size="small"
              icon="ios-trash"
              @click="handleDelete(coupon)"
            >
              删除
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

    <Modal
      v-model="showModal"
      :title="isEdit ? '编辑优惠券' : '创建优惠券'"
      width="600px"
      @on-ok="handleSubmit"
      @on-cancel="handleCancel"
      :mask-closable="false"
    >
      <Form :model="couponForm" :rules="formRules" :label-width="100" ref="formRef">
        <FormItem label="优惠券名称" prop="name">
          <Input v-model="couponForm.name" placeholder="请输入优惠券名称" />
        </FormItem>
        <FormItem label="优惠券类型" prop="type">
          <RadioGroup v-model="couponForm.type">
            <Radio label="full_reduction">满减券</Radio>
            <Radio label="discount">折扣券</Radio>
            <Radio label="voucher">代金券</Radio>
          </RadioGroup>
        </FormItem>
        <FormItem label="面值/折扣" prop="value">
          <InputNumber v-model="couponForm.value" :min="0" :precision="couponForm.type === 'discount' ? 1 : 0" placeholder="请输入面值或折扣" style="width: 100%" />
          <span class="form-tip">
            <span v-if="couponForm.type === 'full_reduction'">单位：元</span>
            <span v-else-if="couponForm.type === 'discount'">单位：折（如8.5表示8.5折）</span>
            <span v-else>单位：元</span>
          </span>
        </FormItem>
        <FormItem label="使用条件" v-if="couponForm.type === 'full_reduction'">
          <InputNumber v-model="couponForm.condition" :min="0" placeholder="满多少元可用（0表示无门槛）" style="width: 100%" />
          <span class="form-tip">设置为0表示无门槛使用</span>
        </FormItem>
        <FormItem label="发放数量" prop="quantity">
          <InputNumber v-model="couponForm.quantity" :min="1" placeholder="请输入发放数量" style="width: 100%" />
        </FormItem>
        <FormItem label="有效期">
          <DatePicker v-model="dateRange" type="daterange" placeholder="选择有效期" style="width: 100%" />
        </FormItem>
        <FormItem label="使用说明">
          <Input v-model="couponForm.description" type="textarea" :rows="3" placeholder="请输入使用说明" />
        </FormItem>
      </Form>
    </Modal>

    <Modal
      v-model="showDetailModal"
      title="优惠券详情"
      width="500px"
      :mask-closable="false"
    >
      <div v-if="currentDetail" class="detail-content">
        <div class="detail-section">
          <div class="detail-title">基本信息</div>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">优惠券名称：</span>
              <span class="detail-value">{{ currentDetail.name }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">优惠券类型：</span>
              <Tag :color="getTypeColor(currentDetail.type)">{{ getTypeName(currentDetail.type) }}</Tag>
            </div>
            <div class="detail-item">
              <span class="detail-label">面值/折扣：</span>
              <span class="detail-value">
                <span v-if="currentDetail.type === 'full_reduction'">¥{{ currentDetail.value }}</span>
                <span v-else-if="currentDetail.type === 'discount'">{{ currentDetail.value }}折</span>
                <span v-else>¥{{ currentDetail.value }}</span>
              </span>
            </div>
            <div class="detail-item" v-if="currentDetail.type === 'full_reduction' && currentDetail.condition">
              <span class="detail-label">使用条件：</span>
              <span class="detail-value">满{{ currentDetail.condition }}元可用</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">发放数量：</span>
              <span class="detail-value">{{ currentDetail.totalQuantity }} 张</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">已使用：</span>
              <span class="detail-value">{{ currentDetail.usedQuantity }} 张</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">有效期：</span>
              <span class="detail-value">{{ formatDate(currentDetail.startTime) }} ~ {{ formatDate(currentDetail.endTime) }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">状态：</span>
              <Tag :color="currentDetail.status === 1 ? 'success' : 'default'">
                {{ currentDetail.status === 1 ? '启用中' : '已停用' }}
              </Tag>
            </div>
          </div>
        </div>
        <div class="detail-section" v-if="currentDetail.description">
          <div class="detail-title">使用说明</div>
          <div class="detail-remark">{{ currentDetail.description }}</div>
        </div>
      </div>
      <div slot="footer">
        <Button @click="showDetailModal = false">关闭</Button>
      </div>
    </Modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, onMounted } from 'vue'
import { Message, Modal } from 'view-ui-plus'
import { usePagination } from '@/composables/usePagination'
import { useModal } from '@/composables/useModal'
import { useToggleStatus } from '@/composables/useToggleStatus'
import {
  getCouponList,
  getCouponStats,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  type CouponItem,
  type CouponStats
} from '@/api/coupon'

interface CouponForm {
  id?: number
  name: string
  type: 'full_reduction' | 'discount' | 'voucher'
  value: number
  condition: number
  quantity: number
  description: string
}

interface SearchForm {
  keyword: string
  status: number | null
  type: string
}

const loading = ref(false)
const couponList = ref<CouponItem[]>([])
const currentDetail = ref<CouponItem | null>(null)
const showDetailModal = ref(false)
const dateRange = ref<string[]>([])

const couponStats = reactive<CouponStats>({
  totalIssued: 0,
  totalUsed: 0,
  totalDiscount: 0,
  usageRate: 0
})

const {
  currentPage,
  pageSize,
  total,
  handlePageChange,
  handlePageSizeChange,
  setTotal
} = usePagination(8, 0)

const { handleToggleStatus: toggleStatus } = useToggleStatus({
  enableAction: '启用',
  disableAction: '停用'
})

const searchForm = reactive<SearchForm>({
  keyword: '',
  status: null,
  type: ''
})

const couponForm = reactive<CouponForm>({
  name: '',
  type: 'full_reduction',
  value: 0,
  condition: 0,
  quantity: 100,
  description: ''
})

const resetForm = () => {
  couponForm.id = undefined
  couponForm.name = ''
  couponForm.type = 'full_reduction'
  couponForm.value = 0
  couponForm.condition = 0
  couponForm.quantity = 100
  couponForm.description = ''
  dateRange.value = []
}

const {
  showModal,
  isEdit,
  submitLoading,
  formRef,
  handleCancel,
  startSubmit,
  finishSubmit,
  openAddModal: openCreateModal,
  openEditModal
} = useModal({
  editTitle: '编辑优惠券',
  addTitle: '创建优惠券',
  onCancelConfirm: resetForm
})

const formRules = {
  name: [{ required: true, message: '请输入优惠券名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择优惠券类型', trigger: 'change' }],
  value: [{ required: true, type: 'number', min: 0, message: '请输入有效的面值或折扣', trigger: 'blur' }],
  quantity: [{ required: true, type: 'number', min: 1, message: '请输入有效的发放数量', trigger: 'blur' }]
}

const getTypeName = (type: string): string => {
  const typeMap: Record<string, string> = {
    full_reduction: '满减券',
    discount: '折扣券',
    voucher: '代金券'
  }
  return typeMap[type] || '未知'
}

const getTypeColor = (type: string): string => {
  const colorMap: Record<string, string> = {
    full_reduction: 'red',
    discount: 'green',
    voucher: 'blue'
  }
  return colorMap[type] || 'default'
}

const formatNumber = (num: number): string => {
  return num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const formatDate = (dateStr: string): string => {
  if (!dateStr) return ''
  return dateStr.split(' ')[0]
}

const loadCouponStats = async () => {
  try {
    const res = await getCouponStats()
    if (res.code === 200) {
      couponStats.totalIssued = res.data.totalIssued
      couponStats.totalUsed = res.data.totalUsed
      couponStats.totalDiscount = res.data.totalDiscount
      couponStats.usageRate = res.data.usageRate
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

const loadCouponList = async () => {
  loading.value = true
  try {
    const params: Record<string, any> = {
      page: currentPage.value,
      pageSize: pageSize.value
    }
    if (searchForm.keyword) params.keyword = searchForm.keyword
    if (searchForm.status !== null) params.status = searchForm.status
    if (searchForm.type) params.type = searchForm.type

    const res = await getCouponList(params)
    if (res.code === 200) {
      couponList.value = res.data.list
      setTotal(res.data.total)
    }
  } catch (error) {
    Message.error('优惠券列表加载失败')
    console.error('优惠券列表加载失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  loadCouponList()
}

const handleEdit = (row: CouponItem) => {
  resetForm()
  
  couponForm.id = row.id
  couponForm.name = row.name
  couponForm.type = row.type
  couponForm.value = row.value
  couponForm.condition = row.condition || 0
  couponForm.quantity = row.totalQuantity
  couponForm.description = row.description
  dateRange.value = [row.startTime.split(' ')[0], row.endTime.split(' ')[0]]
  
  openEditModal()
}

const handleViewDetail = (row: CouponItem) => {
  currentDetail.value = row
  showDetailModal.value = true
}

const handleSubmit = () => {
  formRef.value.validate(async (valid: boolean) => {
    if (!valid) return
    
    startSubmit()
    
    try {
      const data = {
        name: couponForm.name,
        type: couponForm.type,
        value: couponForm.value,
        condition: couponForm.condition,
        quantity: couponForm.quantity,
        description: couponForm.description,
        startTime: dateRange.value?.[0] ? `${dateRange.value[0]} 00:00:00` : undefined,
        endTime: dateRange.value?.[1] ? `${dateRange.value[1]} 23:59:59` : undefined
      }
      
      let res
      if (isEdit.value && couponForm.id) {
        res = await updateCoupon(couponForm.id, data)
      } else {
        res = await createCoupon(data)
      }
      
      if (res.code === 200) {
        finishSubmit(true, isEdit.value ? '优惠券修改成功' : '优惠券创建成功')
        loadCouponList()
        loadCouponStats()
        resetForm()
      } else {
        Message.error(res.message || '操作失败')
        finishSubmit(false)
      }
    } catch (error: any) {
      Message.error(error.message || '操作失败')
      finishSubmit(false)
      console.error('优惠券操作失败:', error)
    }
  })
}

const handleToggleStatus = (row: CouponItem) => {
  toggleStatus(row, async (item) => {
    try {
      const res = await updateCoupon(item.id, { status: item.status })
      if (res.code === 200) {
        Message.success(item.status === 1 ? '启用成功' : '停用成功')
        loadCouponList()
      } else {
        Message.error(res.message || '操作失败')
        item.status = item.status === 1 ? 0 : 1
      }
    } catch (error) {
      Message.error('操作失败')
      item.status = item.status === 1 ? 0 : 1
      console.error('更新状态失败:', error)
    }
  })
}

const handleDelete = (row: CouponItem) => {
  Modal.confirm({
    title: '删除确认',
    content: `确定要删除优惠券【${row.name}】吗？删除后无法恢复。`,
    onOk: async () => {
      try {
        const res = await deleteCoupon(row.id)
        if (res.code === 200) {
          Message.success('删除成功')
          loadCouponList()
          loadCouponStats()
        } else {
          Message.error(res.message || '删除失败')
        }
      } catch (error: any) {
        Message.error(error.message || '删除失败')
        console.error('删除优惠券失败:', error)
      }
    }
  })
}

watch([currentPage, pageSize], () => {
  loadCouponList()
})

onMounted(() => {
  loadCouponStats()
  loadCouponList()
})
</script>

<style scoped lang="scss">
.coupon-manage {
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

  &.issued .card-icon {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
  }

  &.used .card-icon {
    background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
    color: #fff;
  }

  &.discount .card-icon {
    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    color: #fff;
  }

  &.usage .card-icon {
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

.coupon-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.coupon-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  }
}

.coupon-header {
  padding: 20px;
  color: #fff;
  position: relative;
  overflow: hidden;

  &.full_reduction {
    background: linear-gradient(135deg, #ff6b6b 0%, #ff8e8e 100%);
  }

  &.discount {
    background: linear-gradient(135deg, #4ecdc4 0%, #7fdbda 100%);
  }

  &.voucher {
    background: linear-gradient(135deg, #45b7d1 0%, #96c93d 100%);
  }

  &::before {
    content: '';
    position: absolute;
    left: -10px;
    top: 50%;
    transform: translateY(-50%);
    width: 20px;
    height: 20px;
    background: #f5f7f9;
    border-radius: 50%;
  }

  &::after {
    content: '';
    position: absolute;
    right: -10px;
    top: 50%;
    transform: translateY(-50%);
    width: 20px;
    height: 20px;
    background: #f5f7f9;
    border-radius: 50%;
  }
}

.coupon-value {
  display: flex;
  align-items: baseline;
  margin-bottom: 12px;

  .currency {
    font-size: 24px;
    font-weight: 600;
  }

  .value {
    font-size: 48px;
    font-weight: 700;
    line-height: 1;
  }

  .unit {
    font-size: 20px;
    font-weight: 600;
  }
}

.coupon-type {
  margin-bottom: 8px;
}

.coupon-condition {
  font-size: 14px;
  opacity: 0.9;
}

.coupon-body {
  padding: 16px 20px;
  border-bottom: 1px dashed #e8eaed;
}

.coupon-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.coupon-info {
  .info-item {
    display: flex;
    margin-bottom: 8px;
    font-size: 13px;

    &:last-child {
      margin-bottom: 0;
    }
  }

  .info-label {
    color: #999;
    flex-shrink: 0;
  }

  .info-value {
    color: #666;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.coupon-footer {
  padding: 12px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.coupon-count {
  font-size: 13px;
  color: #666;

  strong {
    color: #333;
    font-weight: 600;
  }
}

.coupon-actions {
  display: flex;
  gap: 8px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.form-tip {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
  display: block;
}

.detail-content {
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
  }

  .detail-remark {
    font-size: 13px;
    color: #666;
    line-height: 1.6;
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

  .action-left {
    flex-wrap: wrap;
  }

  .coupon-list {
    grid-template-columns: 1fr;
  }
}
</style>
