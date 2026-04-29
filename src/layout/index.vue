<template>
  <Layout class="layout">
    <Header class="layout-header">
      <div class="layout-header-left">
        <Button 
          :type="isCollapsed ? 'primary' : 'default'" 
          :icon="isCollapsed ? 'ios-menu' : 'ios-menu-outline'" 
          class="collapse-btn"
          @click="toggleSidebar"
        />
        <div class="logo">🍽️ 点餐管理系统</div>
        <div class="breadcrumb-wrapper">
          <Breadcrumb>
            <BreadcrumbItem to="/dashboard">
              <Icon type="ios-home" />
              <span>首页</span>
            </BreadcrumbItem>
            <BreadcrumbItem v-if="currentPageTitle !== '首页'">
              <Icon :type="currentPageIcon" />
              <span>{{ currentPageTitle }}</span>
            </BreadcrumbItem>
          </Breadcrumb>
        </div>
        <Input
          v-model="searchValue"
          placeholder="搜索菜单..."
          prefix="ios-search"
          class="search-box"
          @on-search="handleSearch"
        />
      </div>
      <div class="layout-header-right">
        <Select v-model="currentRestaurant" style="width: 140px" @on-change="handleRestaurantChange">
          <Option v-for="restaurant in restaurants" :key="restaurant" :value="restaurant">
            {{ restaurant }}
          </Option>
        </Select>
        <Badge :count="notificationsCount" :offset="[-6, -4]">
          <Button icon="ios-notifications" shape="circle" ghost @click="showNotificationModal = true" />
        </Badge>
        <Dropdown trigger="click">
          <Button icon="ios-person" ghost>
            {{ user.name }}
            <Icon type="ios-arrow-down" />
          </Button>
          <DropdownMenu slot="list">
            <DropdownItem icon="ios-person" @click="showProfileModal = true">
              个人信息
            </DropdownItem>
            <DropdownItem icon="ios-settings" @click="showLayoutSetting = true">
              布局设置
            </DropdownItem>
            <DropdownItem divided icon="ios-log-out" @click="handleLogout">
              退出登录
            </DropdownItem>
          </DropdownMenu>
        </Dropdown>
      </div>
    </Header>
    <Modal
      v-model="showNotificationModal"
      title="通知中心"
      width="500"
      :scrollable="true"
    >
      <div class="notification-list">
        <div
          v-for="notification in notificationList"
          :key="notification.id"
          class="notification-item"
          :class="{ 'unread': !notification.read }"
        >
          <div class="notification-title">{{ notification.title }}</div>
          <div class="notification-content">{{ notification.content }}</div>
          <div class="notification-time">{{ notification.time }}</div>
        </div>
        <div v-if="notificationList.length === 0" class="notification-empty">
          暂无通知
        </div>
      </div>
    </Modal>
    <Modal
      v-model="showProfileModal"
      title="个人信息"
      width="400"
    >
      <div class="profile-info">
        <div class="profile-item">
          <span class="profile-label">用户名：</span>
          <span class="profile-value">{{ user.name }}</span>
        </div>
        <div class="profile-item">
          <span class="profile-label">角色：</span>
          <span class="profile-value">{{ user.role === 'admin' ? '管理员' : '普通用户' }}</span>
        </div>
      </div>
    </Modal>
    <Modal
      v-model="showLayoutSetting"
      title="布局设置"
      width="400"
    >
      <div class="layout-setting">
        <div class="setting-item">
          <div class="setting-label">侧边栏宽度：</div>
          <div class="setting-control">
            <Slider v-model="sidebarWidth" :min="180" :max="300" :step="10" />
            <span class="slider-value">{{ sidebarWidth }}px</span>
          </div>
        </div>
        <div class="setting-item">
          <div class="setting-label">主题颜色：</div>
          <div class="setting-control">
            <RadioGroup v-model="themeColor">
              <Radio label="#667eea">蓝色主题</Radio>
              <Radio label="#f56565">红色主题</Radio>
              <Radio label="#48bb78">绿色主题</Radio>
            </RadioGroup>
          </div>
        </div>
      </div>
      <div slot="footer">
        <Button @click="handleResetLayout">重置默认</Button>
        <Button type="primary" @click="handleSaveLayout">保存设置</Button>
      </div>
    </Modal>
    <Layout>
      <Sider 
        :width="isCollapsed ? 64 : sidebarWidth" 
        :collapsed-width="64"
        :collapsed="isCollapsed"
        class="sidebar"
        :class="{ 'sidebar-collapsed': isCollapsed }"
      >
        <Menu
          :active-name="activeMenu"
          :open-names="['dashboard']"
          theme="light"
          :width="isCollapsed ? 64 : sidebarWidth"
          :collapsed="isCollapsed"
          @on-select="handleMenuSelect"
        >
          <MenuItem name="dashboard" to="/dashboard">
            <Icon type="ios-home" />
            <span v-show="!isCollapsed">首页</span>
          </MenuItem>
          <MenuItem name="finance" to="/finance">
            <Icon type="ios-cash" />
            <span v-show="!isCollapsed">财务中心</span>
          </MenuItem>
          <MenuItem name="food-manage" to="/food-manage">
            <Icon type="ios-restaurant" />
            <span v-show="!isCollapsed">菜品管理</span>
          </MenuItem>
          <MenuItem name="category-manage" to="/category-manage">
            <Icon type="ios-list" />
            <span v-show="!isCollapsed">分类管理</span>
          </MenuItem>
        </Menu>
      </Sider>
      <Content class="layout-content">
        <router-view />
      </Content>
    </Layout>
  </Layout>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { Message, Modal } from 'view-ui-plus'

interface Notification {
  id: number
  title: string
  content: string
  time: string
  read: boolean
}

const route = useRoute()
const router = useRouter()
const store = useStore()

const searchValue = ref('')
const activeMenu = ref(route.path)
const showNotificationModal = ref(false)
const showProfileModal = ref(false)
const showLayoutSetting = ref(false)
const sidebarWidth = ref(200)
const themeColor = ref('#667eea')
const isCollapsed = ref(false)

const user = computed(() => store.state.user)
const currentRestaurant = computed({
  get: () => store.state.currentRestaurant,
  set: (val) => store.commit('SET_RESTAURANT', val)
})
const restaurants = computed(() => store.state.restaurants)
const notificationList = computed(() => store.state.notificationList || [])
const notificationsCount = computed(() => {
  return notificationList.value.filter((n: Notification) => !n.read).length
})

const currentPageTitle = computed(() => {
  const pathMap: Record<string, string> = {
    '/dashboard': '首页',
    '/finance': '财务中心',
    '/food-manage': '菜品管理',
    '/category-manage': '分类管理'
  }
  return pathMap[route.path] || '首页'
})

const currentPageIcon = computed(() => {
  const pathMap: Record<string, string> = {
    '/dashboard': 'ios-home',
    '/finance': 'ios-cash',
    '/food-manage': 'ios-restaurant',
    '/category-manage': 'ios-list'
  }
  return pathMap[route.path] || 'ios-home'
})

const toggleSidebar = () => {
  isCollapsed.value = !isCollapsed.value
}

const handleSearch = () => {
  if (searchValue.value) {
    Message.info(`搜索: ${searchValue.value}`)
  }
}

const handleRestaurantChange = (value: string) => {
  store.dispatch('switchRestaurant', value)
  Message.success(`已切换到: ${value}`)
}

const handleMenuSelect = (name: string) => {
  activeMenu.value = name
}

const handleLogout = () => {
  Modal.confirm({
    title: '确认退出',
    content: '确定要退出登录吗？',
    onOk: () => {
      store.dispatch('logout')
      router.push('/login')
      Message.success('已退出登录')
    }
  })
}

const handleSaveLayout = () => {
  localStorage.setItem('sidebarWidth', String(sidebarWidth.value))
  localStorage.setItem('themeColor', themeColor.value)
  showLayoutSetting.value = false
  Message.success('布局设置已保存')
}

const handleResetLayout = () => {
  sidebarWidth.value = 200
  themeColor.value = '#667eea'
  localStorage.removeItem('sidebarWidth')
  localStorage.removeItem('themeColor')
  Message.info('已恢复默认设置')
}

watch(showNotificationModal, (val) => {
  if (val) {
    store.commit('MARK_NOTIFICATIONS_READ')
  }
})
</script>

<style scoped>
.layout {
  height: 100vh;
}

.ivu-layout-header {
  height: 64px;
  line-height: 64px;
  padding: 0 !important;
}

.layout-header-left {
  display: flex;
  align-items: center;
}

.logo {
  font-size: 18px;
  font-weight: bold;
  margin-right: 20px;
  display: flex;
  align-items: center;
  height: 64px;
}

.ivu-btn-ghost {
  border-color: #e8eaed;
  color: #666;
}

.ivu-btn-ghost:hover {
  border-color: #667eea;
  color: #667eea;
}

.ivu-menu-light {
  border-right: none;
}

.ivu-menu-item-active {
  background: #f0f5ff !important;
  color: #667eea !important;
  border-right: 3px solid #667eea;
}

.ivu-menu-item:hover {
  background: #f0f5ff !important;
}

.notification-list {
  max-height: 400px;
  overflow-y: auto;
}

.notification-item {
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background 0.2s;
}

.notification-item:hover {
  background: #fafafa;
}

.notification-item.unread {
  background: #f0f5ff;
}

.notification-item.unread .notification-title::before {
  content: '';
  display: inline-block;
  width: 6px;
  height: 6px;
  background: #ff4d4f;
  border-radius: 50%;
  margin-right: 8px;
}

.notification-title {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.notification-content {
  font-size: 13px;
  color: #666;
  margin-bottom: 4px;
  line-height: 1.5;
}

.notification-time {
  font-size: 12px;
  color: #999;
}

.notification-empty {
  text-align: center;
  padding: 40px;
  color: #999;
}

.profile-info {
  padding: 20px 0;
}

.profile-item {
  margin-bottom: 16px;
  font-size: 14px;
}

.profile-label {
  color: #666;
  margin-right: 8px;
}

.profile-value {
  color: #333;
  font-weight: 500;
}

.layout-setting {
  padding: 10px 0;
}

.setting-item {
  margin-bottom: 24px;
}

.setting-label {
  font-size: 14px;
  color: #333;
  margin-bottom: 12px;
  font-weight: 500;
}

.setting-control {
  display: flex;
  align-items: center;
  gap: 12px;
}

.slider-value {
  min-width: 60px;
  text-align: center;
  font-size: 14px;
  color: #666;
}

:deep(.ivu-radio-wrapper) {
  display: block;
  margin-bottom: 8px;
  height: 28px;
  line-height: 28px;
}

.collapse-btn {
  margin-right: 16px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  transition: all 0.3s;
}

.collapse-btn:hover {
  background: #f0f5ff;
}

.breadcrumb-wrapper {
  margin-right: 20px;
}

.breadcrumb-wrapper :deep(.ivu-breadcrumb) {
  font-size: 14px;
}

.breadcrumb-wrapper :deep(.ivu-breadcrumb-item) {
  display: flex;
  align-items: center;
  gap: 4px;
}

.breadcrumb-wrapper :deep(.ivu-breadcrumb-item a) {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #667eea;
}

.breadcrumb-wrapper :deep(.ivu-breadcrumb-item:last-child) {
  color: #333;
  font-weight: 500;
}

.breadcrumb-wrapper :deep(.ivu-breadcrumb-item-separator) {
  margin: 0 8px;
  color: #999;
}

.sidebar {
  transition: width 0.3s ease;
}

.sidebar-collapsed {
  width: 64px !important;
  min-width: 64px !important;
  max-width: 64px !important;
  flex: 0 0 64px !important;
}

.sidebar-collapsed :deep(.ivu-menu) {
  width: 64px !important;
}

.sidebar-collapsed :deep(.ivu-menu-item) {
  padding: 0 !important;
  justify-content: center;
  text-align: center;
}

.sidebar-collapsed :deep(.ivu-menu-item .ivu-icon) {
  margin-right: 0 !important;
  font-size: 18px;
}

.sidebar-collapsed :deep(.ivu-menu-item-active) {
  border-right: none !important;
  border-left: 3px solid #667eea;
}

.layout-header-left {
  display: flex;
  align-items: center;
  gap: 0;
}

.layout-header-left .logo {
  margin-right: 20px;
}

.layout-header-left .breadcrumb-wrapper {
  margin-right: 20px;
}
</style>
