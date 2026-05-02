import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import Login from '@/views/login/index.vue'
import Layout from '@/layout/index.vue'
import Dashboard from '@/views/dashboard/index.vue'
import Finance from '@/views/finance/index.vue'
import FoodManage from '@/views/food-manage/index.vue'
import CategoryManage from '@/views/category-manage/index.vue'
import RefundManage from '@/views/refund-manage/index.vue'
import OrderManage from '@/views/order-manage/index.vue'
import StoreManage from '@/views/store-operate/store-manage/index.vue'
import TableManage from '@/views/store-operate/table-manage/index.vue'
import StaffManage from '@/views/store-operate/staff-manage/index.vue'
import CouponManage from '@/views/marketing-manage/coupon-manage/index.vue'
import PromotionManage from '@/views/marketing-manage/promotion-manage/index.vue'
import MemberManage from '@/views/marketing-manage/member-manage/index.vue'
import PermissionManage from '@/views/system-manage/permission-manage/index.vue'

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
        path: 'order-manage',
        name: 'OrderManage',
        component: OrderManage,
        meta: {
          title: '订单管理',
          icon: 'ios-list-box'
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
      },
      {
        path: 'store-operate',
        redirect: '/store-operate/store-manage',
        meta: {
          title: '门店运营',
          icon: 'ios-storefront'
        },
        children: [
          {
            path: 'store-manage',
            name: 'StoreManage',
            component: StoreManage,
            meta: {
              title: '门店管理',
              icon: 'ios-home-outline'
            }
          },
          {
            path: 'table-manage',
            name: 'TableManage',
            component: TableManage,
            meta: {
              title: '桌台管理',
              icon: 'ios-grid'
            }
          },
          {
            path: 'staff-manage',
            name: 'StaffManage',
            component: StaffManage,
            meta: {
              title: '员工管理',
              icon: 'ios-people'
            }
          }
        ]
      },
      {
        path: 'marketing-manage',
        redirect: '/marketing-manage/coupon-manage',
        meta: {
          title: '营销管理',
          icon: 'ios-pricetags'
        },
        children: [
          {
            path: 'coupon-manage',
            name: 'CouponManage',
            component: CouponManage,
            meta: {
              title: '优惠券',
              icon: 'ios-pricetag'
            }
          },
          {
            path: 'promotion-manage',
            name: 'PromotionManage',
            component: PromotionManage,
            meta: {
              title: '促销活动',
              icon: 'ios-gift'
            }
          },
          {
            path: 'member-manage',
            name: 'MemberManage',
            component: MemberManage,
            meta: {
              title: '会员管理',
              icon: 'ios-people'
            }
          }
        ]
      },
      {
        path: 'system-manage',
        redirect: '/system-manage/permission-manage',
        meta: {
          title: '系统管理',
          icon: 'ios-settings'
        },
        children: [
          {
            path: 'permission-manage',
            name: 'PermissionManage',
            component: PermissionManage,
            meta: {
              title: '权限管理',
              icon: 'ios-key'
            }
          }
        ]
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
