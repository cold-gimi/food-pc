<template>
  <div class="layout">
    <!-- 左侧侧边栏 -->
    <div :class="['sidebar', { collapsed: isCollapsed }]">
      <!-- 左侧顶部标题 -->
      <div class="sidebar-header">
        <div class="logo">
          <span v-if="!isCollapsed" class="title">点餐管理系统</span>
            <Icon v-else type="ios-water" />
        </div>
      </div>
      <!-- 左侧菜单 -->
      <div class="sidebar-menu">
        <Menu :active-name="activeMenu" theme="light" width="auto" :collapsed="isCollapsed">
          <template v-for="item in menuList" :key="item.path">
            <Submenu v-if="item.children" :name="item.path">
              <template #title>
                <Icon :type="item.icon" />
                <span>{{ item.title }}</span>
              </template>
              <MenuItem v-for="child in item.children" :key="child.path" :name="child.path" :to="child.path">
                <Icon :type="child.icon" />
                <span>{{ child.title }}</span>
              </MenuItem>
            </Submenu>
            <MenuItem v-else :name="item.path" :to="item.path">
              <Icon :type="item.icon" />
              <span>{{ item.title }}</span>
            </MenuItem>
          </template>
        </Menu>
      </div>
    </div>

    <!-- 右侧内容区 -->
    <div class="main-content">
      <!-- Header -->
      <header class="header">
        <!-- Header 左侧：折叠功能和面包屑 -->
        <div class="header-left">
          <Button type="text" @click="toggleCollapse" class="collapse-btn">
            <Icon :type="isCollapsed ? 'ios-menu' : 'ios-menu-outline'" size="20" />
          </Button>
          <Breadcrumb class="breadcrumb">
            <BreadcrumbItem v-for="(item, index) in breadcrumbs" :key="index" :to="item.path">
              {{ item.title }}
            </BreadcrumbItem>
          </Breadcrumb>
        </div>

        <!-- Header 右侧：门店切换、通知、全屏、登录信息 -->
        <div class="header-right">
          <!-- 门店切换 -->
          <Dropdown class="store-selector" @on-click="handleStoreChange">
            <Button type="text">
              <Icon type="ios-home" />
              <span>{{ currentStore }}</span>
              <Icon type="ios-arrow-down" />
            </Button>
            <template #list>
              <DropdownMenu>
                <DropdownItem v-for="store in storeList" :key="store.id" :name="store.id">
                  {{ store.name }}
                </DropdownItem>
              </DropdownMenu>
            </template>
          </Dropdown>

          <!-- 通知图标 -->
          <Badge :count="notificationCount" class="notification-badge">
            <Button type="text" @click="showNotifications">
              <Icon type="ios-notifications" size="18" />
            </Button>
          </Badge>

          <!-- 全屏图标 -->
          <Button type="text" @click="toggleFullscreen" class="fullscreen-btn">
            <Icon :type="isFullscreen ? 'ios-contract' : 'ios-expand'" size="18" />
          </Button>

          <!-- 登录信息 -->
          <Dropdown class="user-dropdown" @on-click="handleUserAction">
            <Button type="text">
              <Avatar icon="ios-person" size="small" />
              <span class="username">{{ username }}</span>
              <Icon type="ios-arrow-down" />
            </Button>
            <template #list>
              <DropdownMenu>
                <DropdownItem name="profile">个人中心</DropdownItem>
                <DropdownItem name="settings">系统设置</DropdownItem>
                <DropdownItem divided name="logout">退出登录</DropdownItem>
              </DropdownMenu>
            </template>
          </Dropdown>
        </div>
      </header>

      <!-- 内容容器 -->
      <div class="content-container">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter, type RouteRecordNormalized } from 'vue-router'
import { Message, Modal } from 'view-ui-plus'

const route = useRoute()
const router = useRouter()

// 菜单折叠状态
const isCollapsed = ref(false)

// 全屏状态
const isFullscreen = ref(false)

// 当前选中的菜单
const activeMenu = computed(() => route.path)

// 用户名
const username = ref('管理员')

// 通知数量
const notificationCount = ref(5)

// 当前门店
const currentStore = ref('总店')

// 门店列表
const storeList = [
  { id: 1, name: '总店' },
  { id: 2, name: '分店一' },
  { id: 3, name: '分店二' },
  { id: 4, name: '分店三' }
]

// 菜单列表
const menuList = [
  { path: '/dashboard', title: '首页', icon: 'ios-home' },
  { path: '/food-manage', title: '菜品管理', icon: 'ios-restaurant' },
  { path: '/category-manage', title: '分类管理', icon: 'ios-list' },
  { path: '/finance', title: '财务中心', icon: 'ios-cash' },
  { path: '/refund-manage', title: '退费管理', icon: 'ios-return-left' },
  { 
    path: '/store-operate', 
    title: '门店运营', 
    icon: 'ios-storefront',
    children: [
      { path: '/store-operate/store-manage', title: '门店管理', icon: 'ios-home-outline' },
      { path: '/store-operate/table-manage', title: '桌台管理', icon: 'ios-grid' },
      { path: '/store-operate/staff-manage', title: '员工管理', icon: 'ios-people' }
    ]
  }
]

// 面包屑
const breadcrumbs = computed(() => {
  const matched = route.matched
  const result: { title: string; path: string }[] = []

  matched.forEach((record: RouteRecordNormalized, index: number) => {
    // 获取路由的 meta 标题
    const title = record.meta?.title as string
    if (title) {
      result.push({
        title,
        path: index === matched.length - 1 ? '' : record.path
      })
    }
  })

  // 如果没有匹配到任何面包屑，默认显示首页
  if (result.length === 0) {
    result.push({ title: '首页', path: '' })
  }

  return result
})

// 切换菜单折叠
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

// 切换全屏
const toggleFullscreen = () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
    isFullscreen.value = true
  } else {
    document.exitFullscreen()
    isFullscreen.value = false
  }
}

// 显示通知
const showNotifications = () => {
  Message.info('您有 5 条新消息')
}

// 切换门店
const handleStoreChange = (storeId: number) => {
  const store = storeList.find(s => s.id === storeId)
  if (store) {
    currentStore.value = store.name
    Message.success(`已切换到：${store.name}`)
  }
}

// 用户操作
const handleUserAction = (action: string) => {
  switch (action) {
    case 'profile':
      Message.info('进入个人中心')
      break
    case 'settings':
      Message.info('进入系统设置')
      break
    case 'logout':
      Modal.confirm({
        title: '确认退出',
        content: '确定要退出登录吗？',
        onOk: () => {
          localStorage.removeItem('isLoggedIn')
          router.push('/login')
          Message.success('已退出登录')
        }
      })
      break
  }
}

// 监听全屏变化
watch(() => document.fullscreenElement, (val: Element | null) => {
  isFullscreen.value = !!val
})
</script>
<style scoped lang="scss">
.layout {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}

/* 左侧侧边栏 */
.sidebar {
  width: 200px;
  height: 100%;
  background: #ffffff;
  transition: width 0.3s;
  display: flex;
  flex-direction: column;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.05);
}

.sidebar.collapsed {
  width: 64px;
}

/* 侧边栏头部 */
.sidebar-header {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid #e8eaed;
  flex-shrink: 0;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #333;
  padding: 0 16px;
}

.logo :deep(.ivu-icon) {
  color: #2d8cf0;
  flex-shrink: 0;
}

.title {
  font-size: 16px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  color: #333;
}

.sidebar.collapsed .title {
  display: none;
}

/* 侧边栏菜单 */
.sidebar-menu {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
}

.sidebar-menu :deep(.ivu-menu) {
  background: transparent;
}

.sidebar-menu :deep(.ivu-menu-item) {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sidebar-menu :deep(.ivu-menu-light.ivu-menu-vertical .ivu-menu-item-active:not(.ivu-menu-submenu)) {
  background: #e6f7ff;
  color: #2d8cf0;
  border-right: 3px solid #2d8cf0;
}

.sidebar-menu :deep(.ivu-menu-light.ivu-menu-vertical .ivu-menu-item:hover) {
  background: #f5f5f5;
}

.sidebar-menu :deep(.ivu-menu-item span) {
  white-space: nowrap;
}

.sidebar.collapsed .sidebar-menu :deep(.ivu-menu-item span) {
  display: none;
}

/* 右侧内容区 */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #f5f7f9;
}

/* Header */
.header {
  height: 64px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  flex-shrink: 0;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
}

/* Header 左侧 */
.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.collapse-btn {
  padding: 0;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  transition: all 0.3s;
  color: #fff;
}

.collapse-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: scale(1.05);
}

.breadcrumb {
  font-size: 14px;
}

.breadcrumb :deep(.ivu-breadcrumb-item-link) {
  color: rgba(255, 255, 255, 0.8);
  transition: color 0.3s;
}

.breadcrumb :deep(.ivu-breadcrumb-item-link:hover) {
  color: #fff;
}

.breadcrumb :deep(.ivu-breadcrumb-item-separator) {
  color: rgba(255, 255, 255, 0.5);
}

.breadcrumb :deep(.ivu-breadcrumb-item:last-child .ivu-breadcrumb-item-link) {
  color: #fff;
  font-weight: 500;
}

/* Header 右侧 */
.header-right {
  display: flex;
  align-items: center;
  gap: 4px;
}
.ivu-btn {
  margin-left: 10px;
}
.store-selector :deep(.ivu-btn) {
  display: flex;
  align-items: center;
  gap: 6px;
  color: rgba(255, 255, 255, 0.9);
  padding: 6px 12px;
  border-radius: 6px;
  transition: all 0.3s;
}

.store-selector :deep(.ivu-btn) {
  color: #fff;
  background: rgba(255, 255, 255, 0.15);
}

.notification-badge {
  margin: 0 4px;
}

.notification-badge :deep(.ivu-btn) {
  color: rgba(255, 255, 255, 0.9);
  padding: 6px 10px;
  border-radius: 6px;
  transition: all 0.3s;
}

.notification-badge :deep(.ivu-btn) {
  color: #fff;
  background: rgba(255, 255, 255, 0.15);
}

.notification-badge :deep(.ivu-badge-count) {
  top: 2px;
  right: 2px;
  box-shadow: 0 0 0 2px #667eea;
}

.fullscreen-btn {
  color: rgba(255, 255, 255, 0.9);
  padding: 6px 10px;
  border-radius: 6px;
  transition: all 0.3s;
}

.fullscreen-btn {
  color: #fff;
  background: rgba(255, 255, 255, 0.15);
}

.user-dropdown :deep(.ivu-btn) {
  display: flex;
  align-items: center;
  gap: 8px;
  color: rgba(255, 255, 255, 0.9);
  padding: 6px;
  border-radius: 20px;
  transition: all 0.3s;
  background: rgba(255, 255, 255, 0.1);
}

.user-dropdown :deep(.ivu-btn) {
  color: #fff;
  background: rgba(255, 255, 255, 0.2);
}

.user-dropdown :deep(.ivu-avatar) {
  background: rgba(255, 255, 255, 0.3);
}

.username {
  font-size: 14px;
  font-weight: 500;
  margin-left: 10px;
  margin-right: 5px;
}

/* 内容容器 */
.content-container {
  flex: 1;
  overflow: auto;
  padding: 20px;
}
</style>