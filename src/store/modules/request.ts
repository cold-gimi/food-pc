import { Module } from 'vuex'

interface RequestState {
  loading: boolean
  error: string | null
  requestCount: number
  pendingRequests: Map<string, boolean>
}

const requestModule: Module<RequestState, any> = {
  namespaced: true,
  state: {
    loading: false,
    error: null,
    requestCount: 0,
    pendingRequests: new Map()
  },
  getters: {
    isLoading: (state) => state.loading,
    hasError: (state) => !!state.error,
    errorMessage: (state) => state.error,
    pendingRequestCount: (state) => state.requestCount
  },
  mutations: {
    START_REQUEST(state, requestKey: string) {
      if (!state.pendingRequests.has(requestKey)) {
        state.pendingRequests.set(requestKey, true)
        state.requestCount++
        state.loading = true
      }
    },
    FINISH_REQUEST(state, requestKey: string) {
      if (state.pendingRequests.has(requestKey)) {
        state.pendingRequests.delete(requestKey)
        state.requestCount--
        if (state.requestCount === 0) {
          state.loading = false
        }
      }
    },
    SET_ERROR(state, error: string | null) {
      state.error = error
    },
    CLEAR_ERROR(state) {
      state.error = null
    },
    CANCEL_ALL_REQUESTS(state) {
      state.pendingRequests.clear()
      state.requestCount = 0
      state.loading = false
    }
  },
  actions: {
    startRequest({ commit }, requestKey: string) {
      commit('START_REQUEST', requestKey)
    },
    finishRequest({ commit }, requestKey: string) {
      commit('FINISH_REQUEST', requestKey)
    },
    setError({ commit }, error: string) {
      commit('SET_ERROR', error)
    },
    clearError({ commit }) {
      commit('CLEAR_ERROR')
    },
    cancelAllRequests({ commit }) {
      commit('CANCEL_ALL_REQUESTS')
    }
  }
}

export default requestModule
