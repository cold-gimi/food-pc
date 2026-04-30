import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import Login from '@/views/login/index.vue'
import Layout from '@/layout/index.vue'
import Dashboard from '@/views/dashboard/index.vue'
import Finance from '@/views/finance/index.vue'
import FoodManage from '@/views/food-manage/index.vue'
import CategoryManage from '@/views/category-manage/index.vue'
import RefundManage from '@/views/refund-manage/index.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: Dashboard,
        meta: {
          title: '首页',
          icon: 'ios-home'
        }
      },
      {
        path: 'finance',
        name: 'Finance',
        component: Finance,
        meta: {
          title: '财务中心',
          icon: 'ios-cash'
        }
      },
      {
        path: 'food-manage',
        name: 'FoodManage',
        component: FoodManage,
        meta: {
          title: '菜品管理',
          icon: 'ios-restaurant'
        }
      },
      {
        path: 'category-manage',
        name: 'CategoryManage',
        component: CategoryManage,
        meta: {
          title: '分类管理',
          icon: 'ios-list'
        }
      },
      {
        path: 'refund-manage',
        name: 'RefundManage',
        component: RefundManage,
        meta: {
          title: '退费管理',
          icon: 'ios-return-left'
        }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, _from, next) => {
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true'
  if (to.path === '/login') {
    if (isLoggedIn) {
      next('/dashboard')
    } else {
      next()
    }
  } else {
    if (isLoggedIn) {
      next()
    } else {
      next('/login')
    }
  }
})

export default router
