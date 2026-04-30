import { createStore } from 'vuex'
import requestModule from './modules/request'

interface Notification {
  id: number
  title: string
  content: string
  time: string
  read: boolean
}

export default createStore({
  modules: {
    request: requestModule
  },
  state: {
    user: {
      name: '管理员',
      avatar: '',
      role: 'admin'
    },
    currentRestaurant: '主店',
    restaurants: ['主店', '分店A', '分店B'],
    notificationList: [
      {
        id: 1,
        title: '新订单提醒',
        content: '您有一个新的订单需要处理，订单号：ORD20240101001',
        time: '2024-01-01 10:30',
        read: false
      },
      {
        id: 2,
        title: '库存预警',
        content: '食材"牛肉"库存不足，请及时补充。当前剩余：10份',
        time: '2024-01-01 09:15',
        read: false
      },
      {
        id: 3,
        title: '系统更新通知',
        content: '系统将于今晚22:00进行维护升级，预计持续2小时，请提前保存数据。',
        time: '2024-01-01 08:00',
        read: true
      },
      {
        id: 4,
        title: '员工入职提醒',
        content: '新员工"张三"已入职，请分配相关权限。',
        time: '2023-12-31 16:20',
        read: true
      },
      {
        id: 5,
        title: '月度报表已生成',
        content: '12月份销售报表已生成，请到报表中心查看详情。',
        time: '2023-12-31 10:00',
        read: true
      }
    ] as Notification[]
  },
  getters: {
    isLoggedIn: (state) => {
      return state.user.name !== ''
    },
    unreadNotifications: (state) => {
      return state.notificationList.filter(n => !n.read).length
    }
  },
  mutations: {
    SET_USER(state, user) {
      state.user = user
    },
    SET_RESTAURANT(state, restaurant) {
      state.currentRestaurant = restaurant
    },
    MARK_NOTIFICATIONS_READ(state) {
      state.notificationList.forEach(n => {
        n.read = true
      })
    },
    ADD_NOTIFICATION(state, notification: Notification) {
      state.notificationList.unshift(notification)
    }
  },
  actions: {
    login({ commit }, userData) {
      commit('SET_USER', userData)
      localStorage.setItem('isLoggedIn', 'true')
    },
    logout({ commit }) {
      commit('SET_USER', { name: '', avatar: '', role: '' })
      localStorage.removeItem('isLoggedIn')
    },
    switchRestaurant({ commit }, restaurant) {
      commit('SET_RESTAURANT', restaurant)
    }
  }
})
