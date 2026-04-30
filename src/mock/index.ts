import Mock from 'mockjs'

const { Random } = Mock

Mock.setup({
  timeout: '200-600'
})

Mock.mock(/\/api\/login/, 'post', (options) => {
  const body = JSON.parse(options.body)
  if (body.username === 'admin' && body.password === '123456') {
    return Mock.mock({
      code: 200,
      message: '登录成功',
      data: {
        token: Random.string(32),
        userInfo: {
          id: 1,
          name: '管理员',
          avatar: Random.image('100x100', '#4A7BF7', 'Admin'),
          role: 'admin'
        }
      }
    })
  }
  return Mock.mock({
    code: 401,
    message: '用户名或密码错误',
    data: null
  })
})

Mock.mock(/\/api\/user\/info/, 'get', () => {
  return Mock.mock({
    code: 200,
    message: '获取成功',
    data: {
      id: 1,
      name: '管理员',
      avatar: Random.image('100x100', '#4A7BF7', 'Admin'),
      role: 'admin',
      email: Random.email(),
      phone: /^1[3-9]\d{9}$/
    }
  })
})

Mock.mock(/\/api\/dashboard\/stats/, 'get', () => {
  return Mock.mock({
    code: 200,
    message: '获取成功',
    data: {
      todayOrders: Random.integer(100, 500),
      todayRevenue: Random.float(10000, 50000, 2, 2),
      totalUsers: Random.integer(1000, 5000),
      pendingOrders: Random.integer(10, 50)
    }
  })
})

Mock.mock(/\/api\/food\/list/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')

  const list = Mock.mock({
    [`list|${pageSize}`]: [{
      'id|+1': (page - 1) * pageSize + 1,
      name: Random.ctitle(2, 10),
      'price|10-100': 1,
      'category|1-10': 1,
      'status|1': [0, 1],
      'stock|0-100': 1,
      description: Random.csentence(10, 30),
      image: Random.image('200x200', Random.color(), Random.ctitle(2, 4)),
      createdAt: Random.datetime('yyyy-MM-dd HH:mm:ss')
    }]
  })

  return Mock.mock({
    code: 200,
    message: '获取成功',
    data: {
      list: list.list,
      total: 50,
      page,
      pageSize
    }
  })
})

Mock.mock(/\/api\/food\/\d+/, 'get', (options) => {
  const id = options.url.match(/\/api\/food\/(\d+)/)?.[1]
  return Mock.mock({
    code: 200,
    message: '获取成功',
    data: {
      id: parseInt(id || '1'),
      name: Random.ctitle(2, 10),
      price: Random.float(10, 100, 2, 2),
      category: Random.integer(1, 10),
      status: Random.integer(0, 1),
      stock: Random.integer(0, 100),
      description: Random.csentence(10, 30),
      image: Random.image('200x200', Random.color(), Random.ctitle(2, 4)),
      createdAt: Random.datetime('yyyy-MM-dd HH:mm:ss')
    }
  })
})

Mock.mock(/\/api\/food/, 'post', () => {
  return Mock.mock({
    code: 200,
    message: '添加成功',
    data: {
      id: Random.integer(1, 100)
    }
  })
})

Mock.mock(/\/api\/food\/\d+/, 'put', () => {
  return Mock.mock({
    code: 200,
    message: '更新成功',
    data: null
  })
})

Mock.mock(/\/api\/food\/\d+/, 'delete', () => {
  return Mock.mock({
    code: 200,
    message: '删除成功',
    data: null
  })
})

Mock.mock(/\/api\/category\/list/, 'get', () => {
  return Mock.mock({
    code: 200,
    message: '获取成功',
    data: Mock.mock({
      'list|5-10': [{
        'id|+1': 1,
        name: Random.ctitle(2, 6),
        'sort|0-100': 1,
        'status|1': [0, 1],
        createdAt: Random.datetime('yyyy-MM-dd HH:mm:ss')
      }]
    }).list
  })
})

Mock.mock(/\/api\/order\/list/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')

  const list = Mock.mock({
    [`list|${pageSize}`]: [{
      'id|+1': (page - 1) * pageSize + 1,
      orderNo: () => 'ORD' + Random.datetime('yyyyMMddHHmmss'),
      'totalAmount|100-5000': 1,
      'status|1': ['pending', 'processing', 'completed', 'cancelled', 'refunded'],
      customerName: Random.cname(),
      customerPhone: /^1[3-9]\d{9}$/,
      tableNo: Random.integer(1, 20),
      'items|1-5': [{
        name: Random.ctitle(2, 10),
        quantity: Random.integer(1, 5),
        price: Random.float(10, 100, 2, 2)
      }],
      createdAt: Random.datetime('yyyy-MM-dd HH:mm:ss')
    }]
  })

  return Mock.mock({
    code: 200,
    message: '获取成功',
    data: {
      list: list.list,
      total: 100,
      page,
      pageSize
    }
  })
})

Mock.mock(/\/api\/refund\/list/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')

  const list = Mock.mock({
    [`list|${pageSize}`]: [{
      'id|+1': (page - 1) * pageSize + 1,
      refundNo: () => 'RF' + Random.datetime('yyyyMMddHHmmss'),
      orderNo: () => 'ORD' + Random.datetime('yyyyMMddHHmmss'),
      'refundAmount|10-500': 1,
      'status|1': ['pending', 'approved', 'rejected', 'completed'],
      reason: Random.csentence(5, 20),
      customerName: Random.cname(),
      customerPhone: /^1[3-9]\d{9}$/,
      createdAt: Random.datetime('yyyy-MM-dd HH:mm:ss'),
      handledAt: Random.datetime('yyyy-MM-dd HH:mm:ss')
    }]
  })

  return Mock.mock({
    code: 200,
    message: '获取成功',
    data: {
      list: list.list,
      total: 50,
      page,
      pageSize
    }
  })
})

Mock.mock(/\/api\/finance\/overview/, 'get', () => {
  return Mock.mock({
    code: 200,
    message: '获取成功',
    data: {
      todayRevenue: Random.float(10000, 50000, 2, 2),
      weekRevenue: Random.float(50000, 200000, 2, 2),
      monthRevenue: Random.float(200000, 500000, 2, 2),
      totalRevenue: Random.float(1000000, 5000000, 2, 2),
      todayOrders: Random.integer(50, 200),
      weekOrders: Random.integer(300, 1000),
      monthOrders: Random.integer(1000, 3000),
      totalOrders: Random.integer(10000, 50000)
    }
  })
})

Mock.mock(/\/api\/staff\/list/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')

  const list = Mock.mock({
    [`list|${pageSize}`]: [{
      'id|+1': (page - 1) * pageSize + 1,
      name: Random.cname(),
      'gender|1': ['male', 'female'],
      phone: /^1[3-9]\d{9}$/,
      'role|1': ['manager', 'waiter', 'chef', 'cashier'],
      'status|1': [0, 1],
      avatar: Random.image('100x100', Random.color(), Random.last()),
      email: Random.email(),
      address: Random.county(true),
      entryDate: Random.date('yyyy-MM-dd'),
      createdAt: Random.datetime('yyyy-MM-dd HH:mm:ss')
    }]
  })

  return Mock.mock({
    code: 200,
    message: '获取成功',
    data: {
      list: list.list,
      total: 30,
      page,
      pageSize
    }
  })
})

Mock.mock(/\/api\/store\/list/, 'get', () => {
  return Mock.mock({
    code: 200,
    message: '获取成功',
    data: Mock.mock({
      'list|3-5': [{
        'id|+1': 1,
        name: Random.ctitle(2, 8) + '店',
        address: Random.county(true) + Random.street(),
        phone: /^1[3-9]\d{9}$/,
        'status|1': [0, 1],
        'tableCount|10-50': 1,
        'staffCount|5-30': 1,
        createdAt: Random.datetime('yyyy-MM-dd HH:mm:ss')
      }]
    }).list
  })
})

Mock.mock(/\/api\/table\/list/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')

  const list = Mock.mock({
    [`list|${pageSize}`]: [{
      'id|+1': (page - 1) * pageSize + 1,
      tableNo: Random.integer(1, 50),
      'capacity|2-10': 1,
      'status|1': ['available', 'occupied', 'reserved'],
      'area|1': ['一楼大厅', '二楼包厢', '户外区域'],
      description: Random.csentence(5, 15),
      createdAt: Random.datetime('yyyy-MM-dd HH:mm:ss')
    }]
  })

  return Mock.mock({
    code: 200,
    message: '获取成功',
    data: {
      list: list.list,
      total: 50,
      page,
      pageSize
    }
  })
})

const mockMenuData = [
  { id: 1, path: '/dashboard', title: '首页', icon: 'ios-home', sort: 1, status: 1, parentId: null, createdAt: '2024-01-01 00:00:00' },
  { id: 2, path: '/food-manage', title: '菜品管理', icon: 'ios-restaurant', sort: 2, status: 1, parentId: null, createdAt: '2024-01-01 00:00:00' },
  { id: 3, path: '/category-manage', title: '分类管理', icon: 'ios-list', sort: 3, status: 1, parentId: null, createdAt: '2024-01-01 00:00:00' },
  { id: 4, path: '/finance', title: '财务中心', icon: 'ios-cash', sort: 4, status: 1, parentId: null, createdAt: '2024-01-01 00:00:00' },
  { id: 5, path: '/refund-manage', title: '退费管理', icon: 'ios-return-left', sort: 5, status: 1, parentId: null, createdAt: '2024-01-01 00:00:00' },
  { id: 6, path: '/store-operate', title: '门店运营', icon: 'ios-storefront', sort: 6, status: 1, parentId: null, createdAt: '2024-01-01 00:00:00' },
  { id: 7, path: '/store-operate/store-manage', title: '门店管理', icon: 'ios-home-outline', sort: 1, status: 1, parentId: 6, createdAt: '2024-01-01 00:00:00' },
  { id: 8, path: '/store-operate/table-manage', title: '桌台管理', icon: 'ios-grid', sort: 2, status: 1, parentId: 6, createdAt: '2024-01-01 00:00:00' },
  { id: 9, path: '/store-operate/staff-manage', title: '员工管理', icon: 'ios-people', sort: 3, status: 1, parentId: 6, createdAt: '2024-01-01 00:00:00' },
  { id: 10, path: '/menu-manage', title: '菜单管理', icon: 'ios-menu', sort: 7, status: 1, parentId: null, createdAt: '2024-01-01 00:00:00' }
]

let menuData = [...mockMenuData]

const buildMenuTree = (menus: typeof mockMenuData, parentId: number | null = null): any[] => {
  return menus
    .filter(menu => menu.parentId === parentId && menu.status === 1)
    .sort((a, b) => a.sort - b.sort)
    .map(menu => {
      const children = buildMenuTree(menus, menu.id)
      return {
        ...menu,
        children: children.length > 0 ? children : undefined
      }
    })
}

Mock.mock(/\/api\/menu\/list/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const keyword = url.searchParams.get('keyword') || ''
  const status = url.searchParams.get('status')

  let filteredMenus = [...menuData]
  
  if (keyword) {
    filteredMenus = filteredMenus.filter(menu => 
      menu.title.includes(keyword) || menu.path.includes(keyword)
    )
  }
  
  if (status !== null && status !== undefined && status !== '') {
    filteredMenus = filteredMenus.filter(menu => menu.status === parseInt(status))
  }

  const total = filteredMenus.length
  const start = (page - 1) * pageSize
  const list = filteredMenus.slice(start, start + pageSize)

  return Mock.mock({
    code: 200,
    message: '获取成功',
    data: {
      list,
      total,
      page,
      pageSize
    }
  })
})

Mock.mock(/\/api\/menu\/tree/, 'get', () => {
  const tree = buildMenuTree(menuData)
  return Mock.mock({
    code: 200,
    message: '获取成功',
    data: tree
  })
})

Mock.mock(/\/api\/menu\/\d+/, 'get', (options) => {
  const idMatch = options.url.match(/\/api\/menu\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0
  const menu = menuData.find(m => m.id === id)

  if (menu) {
    return Mock.mock({
      code: 200,
      message: '获取成功',
      data: menu
    })
  }

  return Mock.mock({
    code: 404,
    message: '菜单不存在',
    data: null
  })
})

Mock.mock(/\/api\/menu$/, 'post', (options) => {
  const body = JSON.parse(options.body)
  const newMenu = {
    id: Math.max(...menuData.map(m => m.id)) + 1,
    path: body.path || '',
    title: body.title || '',
    icon: body.icon || 'ios-document',
    sort: body.sort || 1,
    status: body.status ?? 1,
    parentId: body.parentId || null,
    createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19)
  }
  menuData.push(newMenu)

  return Mock.mock({
    code: 200,
    message: '添加成功',
    data: { id: newMenu.id }
  })
})

Mock.mock(/\/api\/menu\/\d+/, 'put', (options) => {
  const idMatch = options.url.match(/\/api\/menu\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0
  const body = JSON.parse(options.body)
  const index = menuData.findIndex(m => m.id === id)

  if (index !== -1) {
    menuData[index] = {
      ...menuData[index],
      ...body,
      id: menuData[index].id
    }
    return Mock.mock({
      code: 200,
      message: '更新成功',
      data: null
    })
  }

  return Mock.mock({
    code: 404,
    message: '菜单不存在',
    data: null
  })
})

Mock.mock(/\/api\/menu\/\d+/, 'delete', (options) => {
  const idMatch = options.url.match(/\/api\/menu\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0
  
  const hasChildren = menuData.some(m => m.parentId === id)
  if (hasChildren) {
    return Mock.mock({
      code: 400,
      message: '存在子菜单，无法删除',
      data: null
    })
  }

  const index = menuData.findIndex(m => m.id === id)
  if (index !== -1) {
    menuData.splice(index, 1)
    return Mock.mock({
      code: 200,
      message: '删除成功',
      data: null
    })
  }

  return Mock.mock({
    code: 404,
    message: '菜单不存在',
    data: null
  })
})

export default Mock
