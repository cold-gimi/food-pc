import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    user: {
      name: '管理员',
      avatar: '',
      role: 'admin'
    },
    currentRestaurant: {
      id: 1,
      name: '总店'
    },
    restaurants: [
      { id: 1, name: '总店' },
      { id: 2, name: '分店一' },
      { id: 3, name: '分店二' }
    ],
    notifications: [
      { id: 1, title: '新订单提醒', content: '您有一个新订单待处理', time: '10分钟前', read: false },
      { id: 2, title: '库存预警', content: '番茄库存不足，请及时补充', time: '1小时前', read: false },
      { id: 3, title: '系统更新', content: '系统将于今晚进行维护更新', time: '2小时前', read: true }
    ],
    menuList: [
      {
        id: 1,
        name: '首页',
        icon: 'ios-home',
        path: '/dashboard'
      },
      {
        id: 2,
        name: '订单管理',
        icon: 'ios-list-box',
        path: '/orders'
      },
      {
        id: 3,
        name: '菜单管理',
        icon: 'ios-restaurant',
        path: '/menu'
      },
      {
        id: 4,
        name: '桌台管理',
        icon: 'ios-tablet-portrait',
        path: '/tables'
      },
      {
        id: 5,
        name: '会员管理',
        icon: 'ios-people',
        path: '/members'
      },
      {
        id: 6,
        name: '数据统计',
        icon: 'ios-stats',
        path: '/statistics'
      },
      {
        id: 7,
        name: '系统设置',
        icon: 'ios-settings',
        path: '/settings'
      }
    ],
    activeMenu: '/dashboard'
  },
  getters: {
    unreadCount: state => {
      return state.notifications.filter(n => !n.read).length
    }
  },
  mutations: {
    SET_CURRENT_RESTAURANT(state, restaurant) {
      state.currentRestaurant = restaurant
    },
    SET_ACTIVE_MENU(state, path) {
      state.activeMenu = path
    },
    MARK_NOTIFICATION_READ(state, id) {
      const notification = state.notifications.find(n => n.id === id)
      if (notification) {
        notification.read = true
      }
    },
    LOGOUT(state) {
      localStorage.removeItem('isLoggedIn')
      localStorage.removeItem('user')
    },
    LOGIN(state, user) {
      state.user = user || { name: '管理员', avatar: '', role: 'admin' }
      localStorage.setItem('isLoggedIn', 'true')
      localStorage.setItem('user', JSON.stringify(state.user))
    }
  },
  actions: {
    switchRestaurant({ commit }, restaurant) {
      commit('SET_CURRENT_RESTAURANT', restaurant)
    },
    switchMenu({ commit }, path) {
      commit('SET_ACTIVE_MENU', path)
    },
    markNotificationRead({ commit }, id) {
      commit('MARK_NOTIFICATION_READ', id)
    },
    logout({ commit }) {
      commit('LOGOUT')
    },
    login({ commit }, user) {
      commit('LOGIN', user)
    }
  },
  modules: {
  }
})
