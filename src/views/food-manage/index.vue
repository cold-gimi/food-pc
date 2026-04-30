<template>
  <div class="food-manage">
    <div class="search-section">
      <div class="search-form">
        <Row :gutter="16">
          <Col :span="6">
            <div class="form-item">
              <span class="form-label">分类</span>
              <Select v-model="searchForm.category" placeholder="请选择分类" clearable style="width: 100%">
                <Option v-for="item in categoryList" :key="item.value" :value="item.value">
                  {{ item.label }}
                </Option>
              </Select>
            </div>
          </Col>
          <Col :span="6">
            <div class="form-item">
              <span class="form-label">状态</span>
              <Select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 100%">
                <Option :value="1">上架</Option>
                <Option :value="0">下架</Option>
              </Select>
            </div>
          </Col>
          <Col :span="6">
            <div class="form-item">
              <span class="form-label">标签</span>
              <Select v-model="searchForm.tag" placeholder="请选择标签" clearable style="width: 100%">
                <Option v-for="item in tagList" :key="item.value" :value="item.value">
                  {{ item.label }}
                </Option>
              </Select>
            </div>
          </Col>
          <Col :span="6">
            <div class="form-item">
              <span class="form-label">菜品名称</span>
              <Input
                v-model="searchForm.keyword"
                placeholder="请输入菜品名称"
                clearable
              >
                <Button slot="append" icon="ios-search" @click="handleSearch"></Button>
              </Input>
            </div>
          </Col>
        </Row>
      </div>
      <div class="search-actions">
        <Button type="primary" icon="ios-search" @click="handleSearch">搜索</Button>
        <Button icon="ios-refresh" @click="handleReset">重置</Button>
        <Button icon="ios-sync" @click="handleSync">同步门店</Button>
        <Button type="success" icon="ios-add" @click="openAddModal">添加菜品</Button>
      </div>
    </div>

    <div class="food-list">
      <div v-for="food in foodList" :key="food.id" class="food-card">
        <div class="card-image">
          <img :src="food.image" :alt="food.name" />
          <div v-if="food.category === 1" class="tag hot">热门</div>
          <div v-else-if="food.category === 2" class="tag new">新品</div>
        </div>
        <div class="card-content">
          <div class="food-name">{{ food.name }}</div>
          <div class="food-desc">{{ food.description }}</div>
          <div class="food-tags">
            <Tag :color="getCategoryColor(food.category)" size="small">
              {{ getCategoryName(food.category) }}
            </Tag>
            <Tag v-if="food.stock > 0" color="green" size="small">
              库存 {{ food.stock }}
            </Tag>
            <Tag v-else color="red" size="small">
              售罄
            </Tag>
          </div>
        </div>
        <div class="card-footer">
          <div class="food-price">
            <span class="price-symbol">¥</span>
            <span class="price-value">{{ food.price }}</span>
          </div>
          <div class="food-actions">
            <Button size="small" icon="ios-create" @click="handleEdit(food)">编辑</Button>
            <Button
              :type="food.status === 1 ? 'default' : 'success'"
              size="small"
              :icon="food.status === 1 ? 'ios-remove-circle' : 'ios-checkmark-circle'"
              @click="handleToggleStatus(food)"
            >
              {{ food.status === 1 ? '下架' : '上架' }}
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
      :title="isEdit ? '编辑菜品' : '添加菜品'"
      width="700px"
      @on-ok="handleSubmit"
      @on-cancel="handleCancel"
      :mask-closable="false"
    >
      <Form
        :model="foodForm"
        :rules="formRules"
        :label-width="80"
        ref="formRef"
      >
        <Row :gutter="20">
          <Col :span="12">
            <FormItem label="菜品名称" prop="name">
              <Input v-model="foodForm.name" placeholder="请输入菜品名称" />
            </FormItem>
          </Col>
          <Col :span="12">
            <FormItem label="分类" prop="category">
              <Select v-model="foodForm.category" placeholder="请选择分类" style="width: 100%">
                <Option v-for="item in categoryList" :key="item.value" :value="item.value">
                  {{ item.label }}
                </Option>
              </Select>
            </FormItem>
          </Col>
        </Row>
        <Row :gutter="20">
          <Col :span="12">
            <FormItem label="售价" prop="price">
              <InputNumber v-model="foodForm.price" :min="0" :precision="2" placeholder="请输入售价" style="width: 100%" />
            </FormItem>
          </Col>
          <Col :span="12">
            <FormItem label="库存" prop="stock">
              <InputNumber v-model="foodForm.stock" :min="0" placeholder="请输入库存数量" style="width: 100%" />
            </FormItem>
          </Col>
        </Row>
        <FormItem label="菜品描述" prop="description">
          <Input v-model="foodForm.description" type="textarea" :rows="3" placeholder="请输入菜品描述" />
        </FormItem>
        <FormItem label="菜品图片">
          <div class="image-upload">
            <div v-if="foodForm.image" class="image-preview">
              <img :src="foodForm.image" alt="菜品图片" />
              <div class="image-actions">
                <Button size="small" @click="clearImage">更换图片</Button>
              </div>
            </div>
            <div v-else class="image-placeholder">
              <Icon type="ios-camera" :size="40" />
              <div>点击上传图片</div>
              <input type="file" accept="image/*" @change="handleImageUpload" class="file-input" />
            </div>
          </div>
        </FormItem>
        <Row :gutter="20">
          <Col :span="12">
            <FormItem label="状态">
              <RadioGroup v-model="foodForm.status">
                <Radio :label="1">上架</Radio>
                <Radio :label="0">下架</Radio>
              </RadioGroup>
            </FormItem>
          </Col>
        </Row>
      </Form>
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
  getFoodList,
  createFood,
  updateFood,
  deleteFood,
  type FoodItem
} from '@/api/food'

interface FoodForm {
  id?: number
  name: string
  category: number
  price: number
  stock: number
  description: string
  image: string
  status: number
}

const loading = ref(false)
const foodList = ref<FoodItem[]>([])

const {
  currentPage,
  pageSize,
  total,
  handlePageChange,
  handlePageSizeChange,
  setTotal
} = usePagination(12, 0)

const { handleToggleStatus: toggleStatus } = useToggleStatus({
  enableAction: '上架',
  disableAction: '下架'
})

const categoryList = [
  { value: 1, label: '川菜' },
  { value: 2, label: '粤菜' },
  { value: 3, label: '湘菜' },
  { value: 4, label: '鲁菜' },
  { value: 5, label: '苏菜' },
  { value: 6, label: '浙菜' },
  { value: 7, label: '闽菜' },
  { value: 8, label: '徽菜' }
]

const tagList = [
  { value: '1', label: '招牌菜' },
  { value: '2', label: '热门推荐' },
  { value: '3', label: '新品上市' },
  { value: '4', label: '限时特惠' },
  { value: '5', label: '厨师推荐' }
]

const searchForm = reactive({
  category: null as number | null,
  status: null as number | null,
  tag: '',
  keyword: ''
})

const foodForm = reactive<FoodForm>({
  name: '',
  category: 1,
  price: 0,
  stock: 0,
  description: '',
  image: '',
  status: 1
})

const resetForm = () => {
  foodForm.id = undefined
  foodForm.name = ''
  foodForm.category = 1
  foodForm.price = 0
  foodForm.stock = 0
  foodForm.description = ''
  foodForm.image = ''
  foodForm.status = 1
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
  editTitle: '编辑菜品',
  addTitle: '添加菜品',
  onCancelConfirm: resetForm
})

const formRules = {
  name: [{ required: true, message: '请输入菜品名称', trigger: 'blur' }],
  category: [{ required: true, type: 'number', message: '请选择分类', trigger: 'change' }],
  price: [{ required: true, type: 'number', min: 0, message: '请输入有效的售价', trigger: 'blur' }],
  description: [{ required: true, message: '请输入菜品描述', trigger: 'blur' }]
}

const getCategoryName = (category: number) => {
  const item = categoryList.find(c => c.value === category)
  return item ? item.label : '未知'
}

const getCategoryColor = (category: number) => {
  const colorMap: Record<number, string> = {
    1: 'red',
    2: 'blue',
    3: 'orange',
    4: 'green',
    5: 'cyan',
    6: 'gold',
    7: 'purple',
    8: 'default'
  }
  return colorMap[category] || 'default'
}

const getDefaultImage = () => {
  return 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E7%BE%8E%E9%A3%9F%E5%86%99%E7%9C%9F%E6%9E%AA%E5%86%99%E7%9A%84%E7%B2%BE%E7%BE%8E%E8%8F%9C%E5%93%81%EF%BC%8C%E8%89%B2%E6%B3%BD%E9%B2%9C%E8%89%B3%EF%BC%8C%E6%94%BE%E5%9C%A8%E7%99%BD%E8%89%B2%E7%9A%84%E9%93%AD%E7%93%B7%E4%B8%AD%EF%BC%8C%E8%83%8C%E6%99%AF%E6%98%AF%E5%AE%B4%E4%B8%93%E6%A1%8C%E9%9D%A2&image_size=square_hd'
}

const loadFoodList = async () => {
  loading.value = true
  try {
    const params: Record<string, any> = {
      page: currentPage.value,
      pageSize: pageSize.value
    }
    if (searchForm.category !== null) params.category = searchForm.category
    if (searchForm.status !== null) params.status = searchForm.status
    if (searchForm.keyword) params.keyword = searchForm.keyword

    const res = await getFoodList(params)
    if (res.code === 200) {
      foodList.value = res.data.list
      setTotal(res.data.total)
    }
  } catch (error) {
    Message.error('菜品列表加载失败')
    console.error('菜品列表加载失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  loadFoodList()
  Message.info('正在搜索...')
}

const handleReset = () => {
  searchForm.category = null
  searchForm.status = null
  searchForm.tag = ''
  searchForm.keyword = ''
  currentPage.value = 1
  loadFoodList()
  Message.info('已重置搜索条件')
}

const handleSync = () => {
  Modal.confirm({
    title: '同步确认',
    content: '确定要将菜品数据同步到所有门店吗？',
    onOk: () => {
      Message.success('同步成功')
    }
  })
}

const handleEdit = (row: FoodItem) => {
  resetForm()
  
  foodForm.id = row.id
  foodForm.name = row.name
  foodForm.category = row.category
  foodForm.price = row.price
  foodForm.stock = row.stock
  foodForm.description = row.description
  foodForm.image = row.image
  foodForm.status = row.status
  
  openEditModal()
}

const handleSubmit = () => {
  formRef.value.validate(async (valid: boolean) => {
    if (!valid) return
    
    startSubmit()
    
    try {
      const data = {
        name: foodForm.name,
        category: foodForm.category,
        price: foodForm.price,
        stock: foodForm.stock,
        description: foodForm.description,
        image: foodForm.image || getDefaultImage(),
        status: foodForm.status
      }
      
      let res
      if (isEdit.value && foodForm.id) {
        res = await updateFood(foodForm.id, data)
      } else {
        res = await createFood(data)
      }
      
      if (res.code === 200) {
        finishSubmit(true, isEdit.value ? '菜品修改成功' : '菜品添加成功')
        loadFoodList()
        resetForm()
      } else {
        Message.error(res.message || '操作失败')
        finishSubmit(false)
      }
    } catch (error: any) {
      Message.error(error.message || '操作失败')
      finishSubmit(false)
      console.error('菜品操作失败:', error)
    }
  })
}

const handleToggleStatus = (row: FoodItem) => {
  toggleStatus(row, async (item) => {
    try {
      const res = await updateFood(item.id, { status: item.status })
      if (res.code === 200) {
        Message.success(item.status === 1 ? '上架成功' : '下架成功')
        loadFoodList()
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

const handleImageUpload = (event: Event) => {
  const input = event.target as HTMLInputElement
  if (input.files && input.files[0]) {
    const reader = new FileReader()
    reader.onload = (e) => {
      foodForm.image = e.target?.result as string
    }
    reader.readAsDataURL(input.files[0])
  }
}

const clearImage = () => {
  foodForm.image = ''
}

watch([currentPage, pageSize], () => {
  loadFoodList()
})

onMounted(() => {
  loadFoodList()
})
</script>

<style scoped lang="scss">
.food-manage {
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

.search-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.food-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.food-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  
  &:hover {
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    transform: translateY(-4px);
  }
}

.card-image {
  position: relative;
  width: 100%;
  height: 180px;
  overflow: hidden;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.3s ease;
  }
  
  &:hover img {
    transform: scale(1.05);
  }
  
  .tag {
    position: absolute;
    top: 12px;
    right: 12px;
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
    
    &.hot {
      background: linear-gradient(135deg, #ff6b6b 0%, #ff8e8e 100%);
      color: #fff;
    }
    
    &.new {
      background: linear-gradient(135deg, #4ecdc4 0%, #7fdbda 100%);
      color: #fff;
    }
  }
}

.card-content {
  padding: 16px;
}

.food-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.food-desc {
  font-size: 13px;
  color: #666;
  margin-bottom: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.food-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-top: 1px solid #f0f0f0;
}

.food-price {
  display: flex;
  align-items: baseline;
  gap: 2px;
}

.price-symbol {
  font-size: 14px;
  font-weight: 600;
  color: #ff4d4f;
}

.price-value {
  font-size: 20px;
  font-weight: 700;
  color: #ff4d4f;
}

.food-actions {
  display: flex;
  gap: 8px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.image-upload {
  display: flex;
  gap: 16px;
}

.image-preview {
  position: relative;
  width: 120px;
  height: 120px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #e8e8e8;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
  .image-actions {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 8px;
    background: rgba(0, 0, 0, 0.5);
    text-align: center;
  }
}

.image-placeholder {
  width: 120px;
  height: 120px;
  border: 1px dashed #d9d9d9;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #bfbfbf;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  
  &:hover {
    border-color: #1890ff;
    color: #1890ff;
  }
  
  .file-input {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
  }
}

.delete-name {
  font-weight: 600;
  color: #ff4d4f;
}
</style>