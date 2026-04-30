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
          <MenuItem v-for="item in menuList" :key="item.path" :name="item.path" :to="item.path">
            <Icon :type="item.icon" />
            <span>{{ item.title }}</span>
          </MenuItem>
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
  { path: '/finance', title: '财务中心', icon: 'ios-cash' }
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
