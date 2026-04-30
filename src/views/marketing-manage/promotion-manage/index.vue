<template>
  <div class="promotion-manage">
    <div class="search-section">
      <div class="search-form">
        <Row :gutter="16">
          <Col :span="6">
            <div class="form-item">
              <span class="form-label">活动名称</span>
              <Input v-model="searchForm.keyword" placeholder="请输入活动名称" clearable />
            </div>
          </Col>
          <Col :span="6">
            <div class="form-item">
              <span class="form-label">活动状态</span>
              <Select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 100%">
                <Option :value="1">进行中</Option>
                <Option :value="0">已结束</Option>
              </Select>
            </div>
          </Col>
          <Col :span="6">
            <div class="form-item">
              <span class="form-label">活动类型</span>
              <Select v-model="searchForm.type" placeholder="请选择类型" clearable style="width: 100%">
                <Option value="discount">限时折扣</Option>
                <Option value="full_reduction">满减活动</Option>
                <Option value="buy_one_get_one">买赠活动</Option>
                <Option value="gift">赠品活动</Option>
              </Select>
            </div>
          </Col>
          <Col :span="6">
            <div class="form-item">
              <span class="form-label">搜索</span>
              <div class="search-buttons">
                <Button type="primary" icon="ios-search" @click="handleSearch">搜索</Button>
                <Button icon="ios-refresh" @click="handleReset">重置</Button>
              </div>
            </div>
          </Col>
        </Row>
      </div>
      <div class="search-actions">
        <Button type="primary" icon="ios-add" @click="openCreateModal">创建活动</Button>
      </div>
    </div>

    <div class="promotion-list">
      <div v-for="promotion in promotionList" :key="promotion.id" class="promotion-card" @click="handleViewDetail(promotion)">
        <div class="card-header" :style="{ backgroundColor: promotion.backgroundColor }">
          <div class="card-icon">
            <Icon :type="promotion.icon" :size="40" />
          </div>
          <div class="card-status">
            <Tag :color="promotion.status === 1 ? 'success' : 'default'" size="large">
              {{ promotion.status === 1 ? '进行中' : '已结束' }}
            </Tag>
          </div>
        </div>
        <div class="card-body">
          <div class="promotion-name">{{ promotion.name }}</div>
          <div class="promotion-type">
            <Tag :color="getTypeColor(promotion.type)" size="small">
              {{ promotion.activityType }}
            </Tag>
          </div>
          <div class="promotion-info">
            <div class="info-item">
              <span class="info-label">活动时间：</span>
              <span class="info-value">{{ formatDate(promotion.startTime) }} ~ {{ formatDate(promotion.endTime) }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">活动说明：</span>
              <span class="info-value">{{ promotion.description }}</span>
            </div>
          </div>
        </div>
        <div class="card-footer">
          <div class="promotion-count">
            <span>已发放 <strong>{{ promotion.usedQuantity }}</strong> / 总量 <strong>{{ promotion.totalQuantity }}</strong></span>
          </div>
          <div class="promotion-actions" @click.stop>
            <Button size="small" icon="ios-create" @click="handleEdit(promotion)">编辑</Button>
            <Button
              :type="promotion.status === 1 ? 'default' : 'success'"
              size="small"
              :icon="promotion.status === 1 ? 'ios-remove-circle' : 'ios-checkmark-circle'"
              @click="handleToggleStatus(promotion)"
            >
              {{ promotion.status === 1 ? '结束' : '开启' }}
            </Button>
            <Button
              type="error"
              size="small"
              icon="ios-trash"
              @click="handleDelete(promotion)"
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
      :title="isEdit ? '编辑活动' : '创建活动'"
      width="600px"
      @on-ok="handleSubmit"
      @on-cancel="handleCancel"
      :mask-closable="false"
    >
      <Form :model="promotionForm" :rules="formRules" :label-width="100" ref="formRef">
        <FormItem label="活动名称" prop="name">
          <Input v-model="promotionForm.name" placeholder="请输入活动名称" />
        </FormItem>
        <FormItem label="活动类型" prop="type">
          <Select v-model="promotionForm.type" placeholder="请选择活动类型" style="width: 100%" @on-change="handleTypeChange">
            <Option value="discount">限时折扣</Option>
            <Option value="full_reduction">满减活动</Option>
            <Option value="buy_one_get_one">买赠活动</Option>
            <Option value="gift">赠品活动</Option>
          </Select>
        </FormItem>
        <FormItem label="活动时间">
          <DatePicker v-model="dateRange" type="daterange" placeholder="选择活动时间" style="width: 100%" />
        </FormItem>
        <FormItem label="发放总量">
          <InputNumber v-model="promotionForm.totalQuantity" :min="1" placeholder="请输入发放总量" style="width: 100%" />
        </FormItem>
        <FormItem label="背景颜色">
          <Select v-model="promotionForm.backgroundColor" placeholder="请选择背景颜色" style="width: 100%">
            <Option value="#ff6b6b">红色系</Option>
            <Option value="#4ecdc4">青色系</Option>
            <Option value="#45b7d1">蓝色系</Option>
            <Option value="#96ceb4">绿色系</Option>
            <Option value="#f093fb">紫色系</Option>
            <Option value="#667eea">靛蓝色系</Option>
          </Select>
        </FormItem>
        <FormItem label="活动图标">
          <Select v-model="promotionForm.icon" placeholder="请选择图标" style="width: 100%">
            <Option value="ios-pricetag">价格标签</Option>
            <Option value="ios-gift">礼物</Option>
            <Option value="ios-cash">现金</Option>
            <Option value="ios-heart">爱心</Option>
            <Option value="ios-star">星星</Option>
            <Option value="ios-flash">闪电</Option>
          </Select>
        </FormItem>
        <FormItem label="活动说明">
          <Input v-model="promotionForm.description" type="textarea" :rows="3" placeholder="请输入活动说明" />
        </FormItem>
      </Form>
    </Modal>

    <Modal
      v-model="showDetailModal"
      title="活动详情"
      width="500px"
      :mask-closable="false"
    >
      <div v-if="currentDetail" class="detail-content">
        <div class="detail-section">
          <div class="detail-title">基本信息</div>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">活动名称：</span>
              <span class="detail-value">{{ currentDetail.name }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">活动类型：</span>
              <Tag :color="getTypeColor(currentDetail.type)">{{ currentDetail.activityType }}</Tag>
            </div>
            <div class="detail-item">
              <span class="detail-label">活动时间：</span>
              <span class="detail-value">{{ formatDate(currentDetail.startTime) }} ~ {{ formatDate(currentDetail.endTime) }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">发放总量：</span>
              <span class="detail-value">{{ currentDetail.totalQuantity }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">已发放：</span>
              <span class="detail-value">{{ currentDetail.usedQuantity }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">活动状态：</span>
              <Tag :color="currentDetail.status === 1 ? 'success' : 'default'">
                {{ currentDetail.status === 1 ? '进行中' : '已结束' }}
              </Tag>
            </div>
          </div>
        </div>
        <div class="detail-section" v-if="currentDetail.description">
          <div class="detail-title">活动说明</div>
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
  getPromotionList,
  createPromotion,
  updatePromotion,
  deletePromotion,
  type PromotionItem
} from '@/api/promotion'

interface PromotionForm {
  id?: number
  name: string
  type: string
  activityType: string
  totalQuantity: number
  description: string
  icon: string
  backgroundColor: string
}

interface SearchForm {
  keyword: string
  status: number | null
  type: string
}

const loading = ref(false)
const promotionList = ref<PromotionItem[]>([])
const currentDetail = ref<PromotionItem | null>(null)
const showDetailModal = ref(false)
const dateRange = ref<string[]>([])

const {
  currentPage,
  pageSize,
  total,
  handlePageChange,
  handlePageSizeChange,
  setTotal
} = usePagination(8, 0)

const { handleToggleStatus: toggleStatus } = useToggleStatus({
  enableAction: '开启',
  disableAction: '结束'
})

const searchForm = reactive<SearchForm>({
  keyword: '',
  status: null,
  type: ''
})

const promotionForm = reactive<PromotionForm>({
  name: '',
  type: 'discount',
  activityType: '限时折扣',
  totalQuantity: 1000,
  description: '',
  icon: 'ios-pricetag',
  backgroundColor: '#ff6b6b'
})

const resetForm = () => {
  promotionForm.id = undefined
  promotionForm.name = ''
  promotionForm.type = 'discount'
  promotionForm.activityType = '限时折扣'
  promotionForm.totalQuantity = 1000
  promotionForm.description = ''
  promotionForm.icon = 'ios-pricetag'
  promotionForm.backgroundColor = '#ff6b6b'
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
  editTitle: '编辑活动',
  addTitle: '创建活动',
  onCancelConfirm: resetForm
})

const formRules = {
  name: [{ required: true, message: '请输入活动名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择活动类型', trigger: 'change' }]
}

const activityTypeMap: Record<string, string> = {
  discount: '限时折扣',
  full_reduction: '满减活动',
  buy_one_get_one: '买赠活动',
  gift: '赠品活动'
}

const getTypeColor = (type: string): string => {
  const colorMap: Record<string, string> = {
    discount: 'red',
    full_reduction: 'blue',
    buy_one_get_one: 'green',
    gift: 'purple'
  }
  return colorMap[type] || 'default'
}

const formatDate = (dateStr: string): string => {
  if (!dateStr) return ''
  return dateStr.split(' ')[0]
}

const handleTypeChange = (value: string) => {
  promotionForm.activityType = activityTypeMap[value] || '限时折扣'
}

const loadPromotionList = async () => {
  loading.value = true
  try {
    const params: Record<string, any> = {
      page: currentPage.value,
      pageSize: pageSize.value
    }
    if (searchForm.keyword) params.keyword = searchForm.keyword
    if (searchForm.status !== null) params.status = searchForm.status
    if (searchForm.type) params.type = searchForm.type

    const res = await getPromotionList(params)
    if (res.code === 200) {
      promotionList.value = res.data.list
      setTotal(res.data.total)
    }
  } catch (error) {
    Message.error('活动列表加载失败')
    console.error('活动列表加载失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  loadPromotionList()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = null
  searchForm.type = ''
  currentPage.value = 1
  loadPromotionList()
  Message.info('已重置搜索条件')
}

const handleEdit = (row: PromotionItem) => {
  resetForm()
  
  promotionForm.id = row.id
  promotionForm.name = row.name
  promotionForm.type = row.type
  promotionForm.activityType = row.activityType
  promotionForm.totalQuantity = row.totalQuantity
  promotionForm.description = row.description
  promotionForm.icon = row.icon
  promotionForm.backgroundColor = row.backgroundColor
  dateRange.value = [row.startTime.split(' ')[0], row.endTime.split(' ')[0]]
  
  openEditModal()
}

const handleViewDetail = (row: PromotionItem) => {
  currentDetail.value = row
  showDetailModal.value = true
}

const handleSubmit = () => {
  formRef.value.validate(async (valid: boolean) => {
    if (!valid) return
    
    startSubmit()
    
    try {
      const data = {
        name: promotionForm.name,
        type: promotionForm.type,
        activityType: promotionForm.activityType,
        totalQuantity: promotionForm.totalQuantity,
        description: promotionForm.description,
        icon: promotionForm.icon,
        backgroundColor: promotionForm.backgroundColor,
        startTime: dateRange.value?.[0] ? `${dateRange.value[0]} 00:00:00` : undefined,
        endTime: dateRange.value?.[1] ? `${dateRange.value[1]} 23:59:59` : undefined
      }
      
      let res
      if (isEdit.value && promotionForm.id) {
        res = await updatePromotion(promotionForm.id, data)
      } else {
        res = await createPromotion(data)
      }
      
      if (res.code === 200) {
        finishSubmit(true, isEdit.value ? '活动修改成功' : '活动创建成功')
        loadPromotionList()
        resetForm()
      } else {
        Message.error(res.message || '操作失败')
        finishSubmit(false)
      }
    } catch (error: any) {
      Message.error(error.message || '操作失败')
      finishSubmit(false)
      console.error('活动操作失败:', error)
    }
  })
}

const handleToggleStatus = (row: PromotionItem) => {
  toggleStatus(row, async (item) => {
    try {
      const res = await updatePromotion(item.id, { status: item.status })
      if (res.code === 200) {
        Message.success(item.status === 1 ? '开启成功' : '结束成功')
        loadPromotionList()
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

const handleDelete = (row: PromotionItem) => {
  Modal.confirm({
    title: '删除确认',
    content: `确定要删除促销活动【${row.name}】吗？删除后无法恢复。`,
    onOk: async () => {
      try {
        const res = await deletePromotion(row.id)
        if (res.code === 200) {
          Message.success('删除成功')
          loadPromotionList()
        } else {
          Message.error(res.message || '删除失败')
        }
      } catch (error: any) {
        Message.error(error.message || '删除失败')
        console.error('删除促销活动失败:', error)
      }
    }
  })
}

watch([currentPage, pageSize], () => {
  loadPromotionList()
})

onMounted(() => {
  loadPromotionList()
})
</script>

<style scoped lang="scss">
.promotion-manage {
  width: 100%;
}

.search-section {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
}

.search-form {
  margin-bottom: 16px;
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.search-buttons {
  display: flex;
  gap: 12px;
}

.search-actions {
  display: flex;
  justify-content: flex-end;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.promotion-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.promotion-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  cursor: pointer;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  }
}

.card-header {
  padding: 24px;
  color: #fff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: -50%;
    right: -50%;
    width: 200px;
    height: 200px;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 50%;
  }
}

.card-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0.9;
}

.card-status {
  z-index: 1;
}

.card-body {
  padding: 16px 20px;
  border-bottom: 1px dashed #e8eaed;
}

.promotion-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.promotion-type {
  margin-bottom: 12px;
}

.promotion-info {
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

.card-footer {
  padding: 12px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.promotion-count {
  font-size: 13px;
  color: #666;

  strong {
    color: #333;
    font-weight: 600;
  }
}

.promotion-actions {
  display: flex;
  gap: 8px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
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

@media (max-width: 768px) {
  .search-form {
    .ivu-col {
      margin-bottom: 12px;
    }
  }

  .search-buttons {
    justify-content: flex-start;
  }

  .search-actions {
    justify-content: flex-start;
  }

  .promotion-list {
    grid-template-columns: 1fr;
  }
}
</style>
