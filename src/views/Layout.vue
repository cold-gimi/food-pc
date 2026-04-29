<template>
  <div class="layout-container">
    <Layout>
      <Sider
        :width="200"
        :collapsible="collapsible"
        v-model="collapsed"
        :trigger="null"
      >
        <div class="sider-logo">
          <Icon type="ios-restaurant" :size="collapsed ? 28 : 32" color="#fff" />
          <span v-if="!collapsed" class="logo-text">点餐系统</span>
        </div>
        
        <Menu
          :active-name="activeMenu"
          :open-names="openNames"
          theme="dark"
          width="auto"
          @on-select="handleMenuSelect"
        >
          <MenuItem v-for="item in menuList" :key="item.id" :name="item.path">
            <Icon :type="item.icon" />
            <span>{{ item.name }}</span>
          </MenuItem>
        </Menu>
      </Sider>
      
      <Layout>
        <Header class="header">
          <div class="header-left">
            <div class="collapse-btn" @click="toggleCollapse">
              <Icon :type="collapsed ? 'ios-menu' : 'ios-arrow-back'" size="24" />
            </div>
            
            <div class="search-box">
              <Input
                v-model="searchKeyword"
                placeholder="搜索菜单..."
                size="large"
                style="width: 280px"
                prefix="ios-search"
              >
              </Input>
            </div>
          </div>
          
          <div class="header-right">
            <div class="restaurant-select">
              <Select
                v-model="currentRestaurantId"
                size="large"
                style="width: 150px"
                @on-change="handleRestaurantChange"
              >
                <Option
                  v-for="item in restaurants"
                  :key="item.id"
                  :value="item.id"
                  :label="item.name"
                >
                  <Icon type="ios-home" style="margin-right: 5px" />
                  {{ item.name }}
                </Option>
              </Select>
            </div>
            
            <div class="notification-btn" @click="showNotifications = !showNotifications">
              <Badge :count="unreadCount" :overflow-count="99">
                <Icon type="ios-notifications" size="24" />
              </Badge>
              
              <Dropdown
                v-model="showNotifications"
                placement="bottom-end"
                trigger="custom"
              >
                <div class="notification-dropdown">
                  <div class="notification-header">
                    <span>通知中心</span>
                    <span class="mark-all" @click="handleMarkAll">全部已读</span>
                  </div>
                  <div class="notification-list">
                    <div
                      v-for="item in notifications"
                      :key="item.id"
                      class="notification-item"
                      :class="{ unread: !item.read }"
                      @click="handleReadNotification(item)"
                    >
                      <div class="notification-icon">
                        <Icon :type="item.read ? 'ios-done-all' : 'ios-notifications'" />
                      </div>
                      <div class="notification-content">
                        <div class="notification-title">{{ item.title }}</div>
                        <div class="notification-time">{{ item.time }}</div>
                      </div>
                    </div>
                  </div>
                  <div class="notification-footer">
                    <span @click="handleViewAll">查看全部 <Icon type="ios-arrow-forward" /></span>
                  </div>
                </div>
              </Dropdown>
            </div>
            
            <div class="user-dropdown">
              <Dropdown trigger="click" placement="bottom-end">
                <div class="user-info">
                  <Avatar size="32" icon="ios-person" />
                  <span class="user-name">{{ user.name }}</span>
                  <Icon type="ios-arrow-down" size="12" />
                </div>
                
                <DropdownMenu slot="list">
                  <DropdownItem name="profile">
                    <Icon type="ios-person" /> 个人中心
                  </DropdownItem>
                  <DropdownItem name="settings">
                    <Icon type="ios-settings" /> 系统设置
                  </DropdownItem>
                  <DropdownItem divided name="logout" @click="handleLogout">
                    <Icon type="ios-log-out" /> 退出登录
                  </DropdownItem>
                </DropdownMenu>
              </Dropdown>
            </div>
          </div>
        </Header>
        
        <Content class="content">
          <router-view />
        </Content>
      </Layout>
    </Layout>
  </div>
</template>

<script>
import { mapState, mapGetters } from 'vuex'

export default {
  name: 'Layout',
  data() {
    return {
      collapsed: false,
      collapsible: true,
      openNames: [],
      searchKeyword: '',
      showNotifications: false,
      currentRestaurantId: 1
    }
  },
  computed: {
    ...mapState([
      'user',
      'menuList',
      'activeMenu',
      'notifications',
      'restaurants'
    ]),
    ...mapGetters(['unreadCount'])
  },
  methods: {
    toggleCollapse() {
      this.collapsed = !this.collapsed
    },
    handleMenuSelect(name) {
      this.$store.dispatch('switchMenu', name)
      this.$router.push(name)
    },
    handleRestaurantChange(value) {
      const restaurant = this.restaurants.find(r => r.id === value)
      if (restaurant) {
        this.$store.dispatch('switchRestaurant', restaurant)
      }
    },
    handleReadNotification(item) {
      if (!item.read) {
        this.$store.dispatch('markNotificationRead', item.id)
      }
    },
    handleMarkAll() {
      this.notifications.forEach(item => {
        if (!item.read) {
          this.$store.dispatch('markNotificationRead', item.id)
        }
      })
    },
    handleViewAll() {
      this.$Message.info('跳转到通知列表页面')
    },
    handleLogout() {
      this.$Modal.confirm({
        title: '确认退出',
        content: '确定要退出登录吗？',
        onOk: () => {
          this.$store.dispatch('logout')
          this.$router.push('/login')
          this.$Message.success('已退出登录')
        }
      })
    }
  },
  created() {
    this.currentRestaurantId = this.$store.state.currentRestaurant.id
  }
}
</script>

<style lang="scss" scoped>
.layout-container {
  width: 100%;
  height: 100%;
}

.sider-logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  margin-bottom: 10px;
  
  .logo-text {
    margin-left: 10px;
    color: #fff;
    font-size: 18px;
    font-weight: 600;
    letter-spacing: 1px;
  }
}

.ivu-layout-sider {
  box-shadow: 2px 0 8px rgba(0, 21, 41, 0.15);
}

.ivu-menu-dark {
  background: #001529;
  border-right: none;
  
  .ivu-menu-item {
    height: 50px;
    line-height: 50px;
    font-size: 14px;
    
    &:hover {
      background: rgba(255, 255, 255, 0.1);
    }
    
    &.ivu-menu-item-active {
      background: #1890ff !important;
    }
    
    .ivu-icon {
      margin-right: 10px;
      font-size: 18px;
    }
  }
}

.header {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  
  .header-left {
    display: flex;
    align-items: center;
    
    .collapse-btn {
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      border-radius: 6px;
      margin-right: 20px;
      
      &:hover {
        background: #f0f0f0;
      }
      
      .ivu-icon {
        color: #666;
        transition: all 0.3s;
      }
    }
    
    .search-box {
      .ivu-input {
        height: 40px;
        border-radius: 20px;
        background: #f5f7fa;
        border: none;
        
        &:hover,
        &:focus {
          background: #eef1f6;
          box-shadow: none;
        }
        
        .ivu-input-prefix {
          color: #999;
        }
      }
    }
  }
  
  .header-right {
    display: flex;
    align-items: center;
    
    .restaurant-select {
      margin-right: 20px;
      
      .ivu-select {
        height: 40px;
        
        .ivu-select-selection {
          height: 40px;
          border-radius: 8px;
          background: #f5f7fa;
          border: none;
          
          .ivu-select-selected-value {
            line-height: 40px;
          }
        }
      }
    }
    
    .notification-btn {
      position: relative;
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      border-radius: 6px;
      margin-right: 15px;
      
      &:hover {
        background: #f0f0f0;
      }
      
      .ivu-icon {
        color: #666;
      }
      
      .notification-dropdown {
        width: 320px;
        padding: 0;
        
        .notification-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 16px;
          border-bottom: 1px solid #e8e8e8;
          font-size: 14px;
          font-weight: 500;
          
          .mark-all {
            color: #2d8cf0;
            font-size: 12px;
            cursor: pointer;
            
            &:hover {
              text-decoration: underline;
            }
          }
        }
        
        .notification-list {
          max-height: 300px;
          overflow-y: auto;
          
          .notification-item {
            display: flex;
            padding: 12px 16px;
            cursor: pointer;
            border-bottom: 1px solid #f0f0f0;
            
            &:hover {
              background: #fafafa;
            }
            
            &.unread {
              background: rgba(45, 140, 240, 0.03);
            }
            
            .notification-icon {
              width: 36px;
              height: 36px;
              border-radius: 50%;
              background: #e6f7ff;
              display: flex;
              align-items: center;
              justify-content: center;
              margin-right: 12px;
              
              .ivu-icon {
                color: #2d8cf0;
                font-size: 18px;
              }
            }
            
            .notification-content {
              flex: 1;
              
              .notification-title {
                font-size: 13px;
                color: #333;
                line-height: 1.5;
              }
              
              .notification-time {
                font-size: 12px;
                color: #999;
                margin-top: 4px;
              }
            }
          }
        }
        
        .notification-footer {
          padding: 12px 16px;
          text-align: center;
          border-top: 1px solid #e8e8e8;
          font-size: 13px;
          color: #2d8cf0;
          cursor: pointer;
          
          &:hover {
            background: #fafafa;
          }
        }
      }
    }
    
    .user-dropdown {
      .user-info {
        display: flex;
        align-items: center;
        padding: 4px 12px;
        border-radius: 8px;
        cursor: pointer;
        transition: background 0.3s;
        
        &:hover {
          background: #f5f7fa;
        }
        
        .user-name {
          margin: 0 8px;
          font-size: 14px;
          color: #333;
        }
        
        .ivu-icon {
          color: #999;
          transition: transform 0.3s;
        }
      }
    }
  }
}

.content {
  padding: 20px;
  background: #f0f2f5;
  min-height: calc(100vh - 60px);
}

.ivu-badge-count {
  box-shadow: none;
}
</style>
