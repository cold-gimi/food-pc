import { createStore } from 'vuex'

export default createStore({
  state: {
    user: {
      name: '管理员',
      avatar: '',
      role: 'admin'
    },
    currentRestaurant: '主店',
    restaurants: ['主店', '分店A', '分店B'],
    notifications: 5
  },
  getters: {
    isLoggedIn: (state) => {
      return state.user.name !== ''
    }
  },
  mutations: {
    SET_USER(state, user) {
      state.user = user
    },
    SET_RESTAURANT(state, restaurant) {
      state.currentRestaurant = restaurant
    },
    SET_NOTIFICATIONS(state, count) {
      state.notifications = count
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
