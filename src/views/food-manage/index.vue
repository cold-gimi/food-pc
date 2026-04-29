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
                <Option value="1">上架</Option>
                <Option value="0">下架</Option>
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
                v-model="searchForm.name"
                placeholder="请输入菜品名称"
                clearable
                @on-search="handleSearch"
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
        <Button type="success" icon="ios-add" @click="handleAdd">添加菜品</Button>
      </div>
    </div>

    <div class="food-list">
      <div v-for="food in foodList" :key="food.id" class="food-card">
        <div class="card-image">
          <img :src="food.image" :alt="food.name" />
          <div v-if="food.isHot" class="tag hot">热门</div>
          <div v-else-if="food.isNew" class="tag new">新品</div>
        </div>
        <div class="card-content">
          <div class="food-name">{{ food.name }}</div>
          <div class="food-desc">{{ food.description }}</div>
          <div class="food-tags">
            <Tag v-for="tag in food.tags" :key="tag" :color="getTagColor(tag)" size="small">
              {{ tag }}
            </Tag>
          </div>
          <div class="food-emojis">
            <span v-for="emoji in food.emojis" :key="emoji">{{ emoji }}</span>
          </div>
        </div>
        <div class="card-footer">
          <div class="food-price">
            <span class="price-symbol">¥</span>
            <span class="price-value">{{ food.price }}</span>
            <span v-if="food.originalPrice" class="original-price">¥{{ food.originalPrice }}</span>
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
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { Message, Modal } from 'view-ui-plus'

const categoryList = [
  { value: '1', label: '川菜' },
  { value: '2', label: '粤菜' },
  { value: '3', label: '湘菜' },
  { value: '4', label: '鲁菜' },
  { value: '5', label: '苏菜' },
  { value: '6', label: '浙菜' },
  { value: '7', label: '闽菜' },
  { value: '8', label: '徽菜' }
]

const tagList = [
  { value: '1', label: '招牌菜' },
  { value: '2', label: '热门推荐' },
  { value: '3', label: '新品上市' },
  { value: '4', label: '限时特惠' },
  { value: '5', label: '厨师推荐' }
]

const searchForm = reactive({
  category: '',
  status: '',
  tag: '',
  name: ''
})

const currentPage = ref(1)
const pageSize = ref(12)
const total = ref(25)

const foodList = ref([
  {
    id: 1,
    name: '宫保鸡丁',
    description: '经典川菜，鸡丁配花生米，口感丰富，麻辣鲜香',
    price: 38,
    originalPrice: 48,
    status: 1,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E7%BE%8E%E9%A3%9F%E5%86%99%E7%9C%9F%E6%9E%AA%E5%86%99%E7%9A%84%E5%AE%AB%E4%BF%9D%E9%B8%A1%E4%B8%81%EF%BC%8C%E8%89%B2%E6%B3%BD%E9%B2%9C%E8%89%B3%EF%BC%8C%E6%94%BE%E5%9C%A8%E7%99%BD%E8%89%B2%E7%9A%84%E9%93%AD%E7%93%B7%E4%B8%AD%EF%BC%8C%E8%83%8C%E6%99%AF%E6%98%AF%E5%AE%B4%E4%B8%93%E6%A1%8C%E9%9D%A2&image_size=square_hd',
    tags: ['招牌菜', '热门推荐'],
    emojis: ['🌶️', '😋', '🔥'],
    isHot: true,
    isNew: false
  },
  {
    id: 2,
    name: '麻婆豆腐',
    description: '传统川菜，豆腐嫩滑，麻辣鲜香，回味无穷',
    price: 28,
    originalPrice: null,
    status: 1,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E7%BE%8E%E9%A3%9F%E5%86%99%E7%9C%9F%E6%9E%AA%E5%86%99%E7%9A%84%E9%BA%BB%E5%A9%86%E8%B1%86%E8%85%90%EF%BC%8C%E8%89%B2%E6%B3%BD%E9%B2%9C%E8%89%B3%EF%BC%8C%E6%94%BE%E5%9C%A8%E7%99%BD%E8%89%B2%E7%9A%84%E9%93%AD%E7%93%B7%E4%B8%AD%EF%BC%8C%E8%83%8C%E6%99%AF%E6%98%AF%E5%AE%B4%E4%B8%93%E6%A1%8C%E9%9D%A2&image_size=square_hd',
    tags: ['招牌菜', '厨师推荐'],
    emojis: ['🌶️', '😋'],
    isHot: false,
    isNew: false
  },
  {
    id: 3,
    name: '水煮鱼',
    description: '鲜嫩鱼片，麻辣汤底，香气扑鼻，口感丰富',
    price: 68,
    originalPrice: 88,
    status: 1,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E7%BE%8E%E9%A3%9F%E5%86%99%E7%9C%9F%E6%9E%AA%E5%86%99%E7%9A%84%E6%B0%B4%E7%85%AE%E9%B1%BC%EF%BC%8C%E8%89%B2%E6%B3%BD%E9%B2%9C%E8%89%B3%EF%BC%8C%E6%94%BE%E5%9C%A8%E7%99%BD%E8%89%B2%E7%9A%84%E9%93%AD%E7%93%B7%E4%B8%AD%EF%BC%8C%E8%83%8C%E6%99%AF%E6%98%AF%E5%AE%B4%E4%B8%93%E6%A1%8C%E9%9D%A2&image_size=square_hd',
    tags: ['热门推荐', '限时特惠'],
    emojis: ['🐟', '🔥', '😋'],
    isHot: true,
    isNew: false
  },
  {
    id: 4,
    name: '糖醋里脊',
    description: '酸甜可口，外酥里嫩，经典粤菜，老少皆宜',
    price: 45,
    originalPrice: null,
    status: 1,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E7%BE%8E%E9%A3%9F%E5%86%99%E7%9C%9F%E6%9E%AA%E5%86%99%E7%9A%84%E7%B3%96%E9%86%8B%E9%87%8C%E8%84%8A%EF%BC%8C%E8%89%B2%E6%B3%BD%E9%B2%9C%E8%89%B3%EF%BC%8C%E6%94%BE%E5%9C%A8%E7%99%BD%E8%89%B2%E7%9A%84%E9%93%AD%E7%93%B7%E4%B8%AD%EF%BC%8C%E8%83%8C%E6%99%AF%E6%98%AF%E5%AE%B4%E4%B8%93%E6%A1%8C%E9%9D%A2&image_size=square_hd',
    tags: ['招牌菜', '新品上市'],
    emojis: ['🍖', '😋', '👨‍🍳'],
    isHot: false,
    isNew: true
  },
  {
    id: 5,
    name: '回锅肉',
    description: '肥而不腻，香气四溢，经典川菜，下饭神器',
    price: 42,
    originalPrice: null,
    status: 0,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E7%BE%8E%E9%A3%9F%E5%86%99%E7%9C%9F%E6%9E%AA%E5%86%99%E7%9A%84%E5%9B%9E%E9%94%85%E8%82%89%EF%BC%8C%E8%89%B2%E6%B3%BD%E9%B2%9C%E8%89%B3%EF%BC%8C%E6%94%BE%E5%9C%A8%E7%99%BD%E8%89%B2%E7%9A%84%E9%93%AD%E7%93%B7%E4%B8%AD%EF%BC%8C%E8%83%8C%E6%99%AF%E6%98%AF%E5%AE%B4%E4%B8%93%E6%A1%8C%E9%9D%A2&image_size=square_hd',
    tags: ['招牌菜', '厨师推荐'],
    emojis: ['🥓', '🌶️', '😋'],
    isHot: false,
    isNew: false
  },
  {
    id: 6,
    name: '清蒸鲈鱼',
    description: '鲜嫩可口，原汁原味，健康美味，营养丰富',
    price: 88,
    originalPrice: 108,
    status: 1,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E7%BE%8E%E9%A3%9F%E5%86%99%E7%9C%9F%E6%9E%AA%E5%86%99%E7%9A%84%E6%B8%85%E8%92%B8%E9%B2%88%E9%B1%BC%EF%BC%8C%E8%89%B2%E6%B3%BD%E9%B2%9C%E8%89%B3%EF%BC%8C%E6%94%BE%E5%9C%A8%E7%99%BD%E8%89%B2%E7%9A%84%E9%93%AD%E7%93%B7%E4%B8%AD%EF%BC%8C%E8%83%8C%E6%99%AF%E6%98%AF%E5%AE%B4%E4%B8%93%E6%A1%8C%E9%9D%A2&image_size=square_hd',
    tags: ['热门推荐', '限时特惠'],
    emojis: ['🐟', '🍽️', '💚'],
    isHot: false,
    isNew: true
  },
  {
    id: 7,
    name: '红烧肉',
    description: '入口即化，肥而不腻，经典名菜，回味无穷',
    price: 58,
    originalPrice: null,
    status: 1,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E7%BE%8E%E9%A3%9F%E5%86%99%E7%9C%9F%E6%9E%AA%E5%86%99%E7%9A%84%E7%BA%A2%E7%83%A7%E8%82%89%EF%BC%8C%E8%89%B2%E6%B3%BD%E9%B2%9C%E8%89%B3%EF%BC%8C%E6%94%BE%E5%9C%A8%E7%99%BD%E8%89%B2%E7%9A%84%E9%93%AD%E7%93%B7%E4%B8%AD%EF%BC%8C%E8%83%8C%E6%99%AF%E6%98%AF%E5%AE%B4%E4%B8%93%E6%A1%8C%E9%9D%A2&image_size=square_hd',
    tags: ['招牌菜', '热门推荐'],
    emojis: ['🥩', '🔥', '😋'],
    isHot: true,
    isNew: false
  },
  {
    id: 8,
    name: '宫保虾仁',
    description: '虾仁鲜嫩，花生酥脆，麻辣鲜香，口感丰富',
    price: 68,
    originalPrice: 78,
    status: 1,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E7%BE%8E%E9%A3%9F%E5%86%99%E7%9C%9F%E6%9E%AA%E5%86%99%E7%9A%84%E5%AE%AB%E4%BF%9D%E8%99%BE%E4%BB%81%EF%BC%8C%E8%89%B2%E6%B3%BD%E9%B2%9C%E8%89%B3%EF%BC%8C%E6%94%BE%E5%9C%A8%E7%99%BD%E8%89%B2%E7%9A%84%E9%93%AD%E7%93%B7%E4%B8%AD%EF%BC%8C%E8%83%8C%E6%99%AF%E6%98%AF%E5%AE%B4%E4%B8%93%E6%A1%8C%E9%9D%A2&image_size=square_hd',
    tags: ['招牌菜', '厨师推荐'],
    emojis: ['🦐', '🌶️', '😋'],
    isHot: false,
    isNew: true
  }
])

const getTagColor = (tag: string) => {
  const colorMap: Record<string, string> = {
    '招牌菜': 'blue',
    '热门推荐': 'red',
    '新品上市': 'green',
    '限时特惠': 'orange',
    '厨师推荐': 'cyan'
  }
  return colorMap[tag] || 'default'
}

const handleSearch = () => {
  Message.info('正在搜索...')
  currentPage.value = 1
}

const handleReset = () => {
  searchForm.category = ''
  searchForm.status = ''
  searchForm.tag = ''
  searchForm.name = ''
  currentPage.value = 1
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

const handleAdd = () => {
  Message.info('添加菜品功能')
}

const handleEdit = (food: any) => {
  Message.info(`编辑菜品: ${food.name}`)
}

const handleToggleStatus = (food: any) => {
  const action = food.status === 1 ? '下架' : '上架'
  Modal.confirm({
    title: `${action}确认`,
    content: `确定要${action}菜品【${food.name}】吗？`,
    onOk: () => {
      food.status = food.status === 1 ? 0 : 1
      Message.success(`${action}成功`)
    }
  })
}

const handlePageChange = (page: number) => {
  currentPage.value = page
}

const handlePageSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
}
</script>

<style scoped>
.food-manage {
  width: 100%;
  padding: 20px;
}

.search-section {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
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
  color: #666;
}

.search-actions {
  display: flex;
  justify-content: flex-start;
  gap: 12px;
}

.food-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.food-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.food-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.card-image {
  position: relative;
  width: 100%;
  height: 180px;
  overflow: hidden;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.food-card:hover .card-image img {
  transform: scale(1.05);
}

.tag {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  color: #fff;
}

.tag.hot {
  background: linear-gradient(135deg, #ff6b6b, #ee5a24);
}

.tag.new {
  background: linear-gradient(135deg, #4ecdc4, #44a08d);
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
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.food-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 10px;
}

.food-emojis {
  display: flex;
  gap: 6px;
  font-size: 16px;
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
  gap: 4px;
}

.price-symbol {
  font-size: 14px;
  color: #ff6b6b;
  font-weight: 500;
}

.price-value {
  font-size: 20px;
  color: #ff6b6b;
  font-weight: 700;
}

.original-price {
  font-size: 12px;
  color: #999;
  text-decoration: line-through;
  margin-left: 4px;
}

.food-actions {
  display: flex;
  gap: 8px;
}

.pagination-container {
  display: flex;
  justify-content: center;
  padding: 20px 0;
}
</style>
