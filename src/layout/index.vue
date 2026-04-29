<template>
  <Layout class="layout">
    <Header class="layout-header">
      <div class="layout-header-left">
        <div class="logo">🍽️ 点餐管理系统</div>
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
        <Badge :count="notifications" :offset="[-6, -4]">
          <Button icon="ios-notifications" shape="circle" ghost @click="handleNotification" />
        </Badge>
        <Dropdown>
          <Button icon="ios-person" ghost>
            {{ user.name }}
            <Icon type="ios-arrow-down" />
          </Button>
          <DropdownMenu slot="list">
            <DropdownItem icon="ios-person">个人中心</DropdownItem>
            <DropdownItem icon="ios-settings">设置</DropdownItem>
            <DropdownItem divided icon="ios-log-out" @click="handleLogout">
              退出登录
            </DropdownItem>
          </DropdownMenu>
        </Dropdown>
      </div>
    </Header>
    <Layout>
      <Sider width="200" class="sidebar">
        <Menu
          :active-name="activeMenu"
          :open-names="['dashboard']"
          theme="light"
          width="200"
          @on-select="handleMenuSelect"
        >
          <MenuItem name="dashboard" to="/dashboard">
            <Icon type="ios-home" />
            首页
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
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { Message, Modal } from 'view-ui-plus'

const route = useRoute()
const router = useRouter()
const store = useStore()

const searchValue = ref('')
const activeMenu = ref(route.path)

const user = computed(() => store.state.user)
const currentRestaurant = computed({
  get: () => store.state.currentRestaurant,
  set: (val) => store.commit('SET_RESTAURANT', val)
})
const restaurants = computed(() => store.state.restaurants)
const notifications = computed(() => store.state.notifications)

const handleSearch = () => {
  if (searchValue.value) {
    Message.info(`搜索: ${searchValue.value}`)
  }
}

const handleRestaurantChange = (value: string) => {
  store.dispatch('switchRestaurant', value)
  Message.success(`已切换到: ${value}`)
}

const handleNotification = () => {
  Message.info(`您有 ${notifications.value} 条未读通知`)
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

.ivu-menu-item {
  height: 50px;
  line-height: 50px;
}

.ivu-menu-item-active {
  background: #f0f5ff !important;
  color: #667eea !important;
  border-right: 3px solid #667eea;
}

.ivu-menu-item:hover {
  background: #f0f5ff !important;
}
</style>
