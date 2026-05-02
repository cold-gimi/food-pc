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

const mockCategoryData = [
  { id: 1, name: '川菜', description: '经典川菜系列，麻辣鲜香', sort: 1, status: 1, createdAt: '2024-01-15 10:30:00' },
  { id: 2, name: '粤菜', description: '清淡可口，注重原味', sort: 2, status: 1, createdAt: '2024-01-15 10:35:00' },
  { id: 3, name: '湘菜', description: '香辣可口，下饭神器', sort: 3, status: 1, createdAt: '2024-01-15 10:40:00' },
  { id: 4, name: '鲁菜', description: '历史悠久，技法丰富', sort: 4, status: 0, createdAt: '2024-01-15 10:45:00' },
  { id: 5, name: '苏菜', description: '清新雅丽，刀工精细', sort: 5, status: 1, createdAt: '2024-01-15 10:50:00' },
  { id: 6, name: '浙菜', description: '清香脆嫩，注重原味', sort: 6, status: 1, createdAt: '2024-01-15 10:55:00' },
  { id: 7, name: '闽菜', description: '鲜香清淡，注重汤品', sort: 7, status: 1, createdAt: '2024-01-15 11:00:00' },
  { id: 8, name: '徽菜', description: '重油重色，讲究火功', sort: 8, status: 0, createdAt: '2024-01-15 11:05:00' }
]

let categoryData = [...mockCategoryData]

Mock.mock(/\/api\/category\/list/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const keyword = url.searchParams.get('keyword') || ''
  const status = url.searchParams.get('status')

  let filteredCategories = [...categoryData]
  
  if (keyword) {
    filteredCategories = filteredCategories.filter(category => 
      category.name.includes(keyword) || category.description.includes(keyword)
    )
  }
  
  if (status !== null && status !== undefined && status !== '') {
    filteredCategories = filteredCategories.filter(category => category.status === parseInt(status))
  }

  const total = filteredCategories.length
  const start = (page - 1) * pageSize
  const list = filteredCategories.slice(start, start + pageSize)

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

Mock.mock(/\/api\/category\/\d+/, 'get', (options) => {
  const idMatch = options.url.match(/\/api\/category\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0
  const category = categoryData.find(c => c.id === id)

  if (category) {
    return Mock.mock({
      code: 200,
      message: '获取成功',
      data: category
    })
  }

  return Mock.mock({
    code: 404,
    message: '分类不存在',
    data: null
  })
})

Mock.mock(/\/api\/category$/, 'post', (options) => {
  const body = JSON.parse(options.body)
  const newCategory = {
    id: Math.max(...categoryData.map(c => c.id)) + 1,
    name: body.name || '',
    description: body.description || '',
    sort: body.sort || categoryData.length + 1,
    status: body.status ?? 1,
    createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19)
  }
  categoryData.push(newCategory)

  return Mock.mock({
    code: 200,
    message: '添加成功',
    data: { id: newCategory.id }
  })
})

Mock.mock(/\/api\/category\/\d+/, 'put', (options) => {
  const idMatch = options.url.match(/\/api\/category\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0
  const body = JSON.parse(options.body)
  const index = categoryData.findIndex(c => c.id === id)

  if (index !== -1) {
    categoryData[index] = {
      ...categoryData[index],
      ...body,
      id: categoryData[index].id
    }
    return Mock.mock({
      code: 200,
      message: '更新成功',
      data: null
    })
  }

  return Mock.mock({
    code: 404,
    message: '分类不存在',
    data: null
  })
})

Mock.mock(/\/api\/category\/\d+/, 'delete', (options) => {
  const idMatch = options.url.match(/\/api\/category\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0

  const index = categoryData.findIndex(c => c.id === id)
  if (index !== -1) {
    categoryData.splice(index, 1)
    return Mock.mock({
      code: 200,
      message: '删除成功',
      data: null
    })
  }

  return Mock.mock({
    code: 404,
    message: '分类不存在',
    data: null
  })
})

Mock.mock(/\/api\/order\/list/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const status = url.searchParams.get('status') || ''
  const keyword = url.searchParams.get('keyword') || ''
  const startDate = url.searchParams.get('startDate') || ''
  const endDate = url.searchParams.get('endDate') || ''

  const baseList = Mock.mock({
    [`list|100`]: [{
      'id|+1': 1,
      orderNo: () => 'ORD' + Random.datetime('yyyyMMddHHmmss'),
      'totalAmount|100-5000': 1,
      'discountAmount|0-100': 1,
      'payAmount|100-5000': 1,
      'status|1': ['pending', 'processing', 'completed', 'cancelled', 'refunded'],
      customerName: Random.cname(),
      customerPhone: /^1[3-9]\d{9}$/,
      tableNo: Random.integer(1, 20),
      'guestCount|1-10': 1,
      'payType|1': ['wechat', 'alipay', 'cash', 'member'],
      'items|1-5': [{
        name: Random.ctitle(2, 10),
        quantity: Random.integer(1, 5),
        price: Random.float(10, 100, 2, 2)
      }],
      'remark|0-1': [Random.csentence(5, 20)],
      createdAt: Random.datetime('yyyy-MM-dd HH:mm:ss')
    }]
  })

  let filteredList = [...baseList.list]
  
  if (status) {
    filteredList = filteredList.filter((o: any) => o.status === status)
  }
  
  if (keyword) {
    filteredList = filteredList.filter((o: any) => 
      o.orderNo.toLowerCase().includes(keyword.toLowerCase())
    )
  }

  const total = filteredList.length
  const start = (page - 1) * pageSize
  const list = filteredList.slice(start, start + pageSize)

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

const mockRefundData = [
  { id: 1, refundNo: 'RF202404290001', orderNo: 'ORD202404290001', refundAmount: 1280.00, status: 'pending', reason: '顾客要求退款，菜品不合口味', customerName: '张三', customerPhone: '13800138001', createdAt: '2024-04-29 14:30:00', handledAt: '', rejectReason: '' },
  { id: 2, refundNo: 'RF202404290002', orderNo: 'ORD202404290002', refundAmount: 425.00, status: 'pending', reason: '部分菜品退款，有一道菜没做好', customerName: '李四', customerPhone: '13800138002', createdAt: '2024-04-29 13:20:00', handledAt: '', rejectReason: '' },
  { id: 3, refundNo: 'RF202404290003', orderNo: 'ORD202404290003', refundAmount: 2560.00, status: 'pending', reason: '整单退款，顾客临时有事取消', customerName: '王五', customerPhone: '13800138003', createdAt: '2024-04-29 12:15:00', handledAt: '', rejectReason: '' },
  { id: 4, refundNo: 'RF202404280001', orderNo: 'ORD202404280001', refundAmount: 980.00, status: 'approved', reason: '顾客要求退款', customerName: '周八', customerPhone: '13800138008', createdAt: '2024-04-28 16:30:00', handledAt: '2024-04-28 16:45:00', rejectReason: '' },
  { id: 5, refundNo: 'RF202404280002', orderNo: 'ORD202404280002', refundAmount: 640.00, status: 'approved', reason: '部分菜品退款', customerName: '吴九', customerPhone: '13800138009', createdAt: '2024-04-28 14:20:00', handledAt: '2024-04-28 14:35:00', rejectReason: '' },
  { id: 6, refundNo: 'RF202404260001', orderNo: 'ORD202404260001', refundAmount: 680.00, status: 'rejected', reason: '顾客要求退款', customerName: '褚三', customerPhone: '13800138010', createdAt: '2024-04-26 10:30:00', handledAt: '2024-04-26 11:00:00', rejectReason: '已过退款时效，订单已完成超过48小时' },
  { id: 7, refundNo: 'RF202404250001', orderNo: 'ORD202404250001', refundAmount: 1280.00, status: 'rejected', reason: '菜品口味问题', customerName: '卫四', customerPhone: '13800138011', createdAt: '2024-04-25 14:00:00', handledAt: '2024-04-25 14:30:00', rejectReason: '经核实，顾客已食用大部分菜品，不符合退款条件' }
]

let refundData = [...mockRefundData]

Mock.mock(/\/api\/refund\/list/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const status = url.searchParams.get('status') || ''
  const keyword = url.searchParams.get('keyword') || ''

  let filteredRefunds = [...refundData]
  
  if (status) {
    filteredRefunds = filteredRefunds.filter(refund => refund.status === status)
  }
  
  if (keyword) {
    filteredRefunds = filteredRefunds.filter(refund => 
      refund.orderNo.includes(keyword) || refund.refundNo.includes(keyword) || refund.customerName.includes(keyword)
    )
  }

  const total = filteredRefunds.length
  const start = (page - 1) * pageSize
  const list = filteredRefunds.slice(start, start + pageSize)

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

Mock.mock(/\/api\/refund\/\d+/, 'get', (options) => {
  const idMatch = options.url.match(/\/api\/refund\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0
  const refund = refundData.find(r => r.id === id)

  if (refund) {
    return Mock.mock({
      code: 200,
      message: '获取成功',
      data: refund
    })
  }

  return Mock.mock({
    code: 404,
    message: '退款记录不存在',
    data: null
  })
})

Mock.mock(/\/api\/refund$/, 'post', (options) => {
  const body = JSON.parse(options.body)
  const newRefund = {
    id: Math.max(...refundData.map(r => r.id)) + 1,
    refundNo: 'RF' + new Date().toISOString().replace(/[-T:.Z]/g, '').substring(0, 14),
    orderNo: body.orderNo || '',
    refundAmount: body.refundAmount || 0,
    status: body.status || 'pending',
    reason: body.reason || '',
    customerName: body.customerName || '',
    customerPhone: body.customerPhone || '',
    createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    handledAt: '',
    rejectReason: ''
  }
  refundData.push(newRefund)

  return Mock.mock({
    code: 200,
    message: '添加成功',
    data: { id: newRefund.id }
  })
})

Mock.mock(/\/api\/refund\/\d+/, 'put', (options) => {
  const idMatch = options.url.match(/\/api\/refund\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0
  const body = JSON.parse(options.body)
  const index = refundData.findIndex(r => r.id === id)

  if (index !== -1) {
    refundData[index] = {
      ...refundData[index],
      ...body,
      id: refundData[index].id
    }
    return Mock.mock({
      code: 200,
      message: '更新成功',
      data: null
    })
  }

  return Mock.mock({
    code: 404,
    message: '退款记录不存在',
    data: null
  })
})

Mock.mock(/\/api\/refund\/\d+/, 'delete', (options) => {
  const idMatch = options.url.match(/\/api\/refund\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0

  const index = refundData.findIndex(r => r.id === id)
  if (index !== -1) {
    refundData.splice(index, 1)
    return Mock.mock({
      code: 200,
      message: '删除成功',
      data: null
    })
  }

  return Mock.mock({
    code: 404,
    message: '退款记录不存在',
    data: null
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

const mockStaffData = [
  { id: 1, name: '张三', gender: 'male', phone: '13800138001', role: 'manager', status: 1, avatar: '', email: 'zhangsan@example.com', address: '北京市朝阳区', entryDate: '2023-01-15', createdAt: '2023-01-15 10:00:00' },
  { id: 2, name: '李四', gender: 'female', phone: '13800138002', role: 'waiter', status: 1, avatar: '', email: 'lisi@example.com', address: '北京市海淀区', entryDate: '2023-02-20', createdAt: '2023-02-20 10:00:00' },
  { id: 3, name: '王五', gender: 'male', phone: '13800138003', role: 'chef', status: 1, avatar: '', email: 'wangwu@example.com', address: '北京市西城区', entryDate: '2023-03-10', createdAt: '2023-03-10 10:00:00' },
  { id: 4, name: '赵六', gender: 'female', phone: '13800138004', role: 'cashier', status: 1, avatar: '', email: 'zhaoliu@example.com', address: '北京市东城区', entryDate: '2023-04-05', createdAt: '2023-04-05 10:00:00' },
  { id: 5, name: '钱七', gender: 'male', phone: '13800138005', role: 'waiter', status: 0, avatar: '', email: 'qianqi@example.com', address: '北京市丰台区', entryDate: '2023-05-12', createdAt: '2023-05-12 10:00:00' },
  { id: 6, name: '孙八', gender: 'female', phone: '13800138006', role: 'manager', status: 1, avatar: '', email: 'sunba@example.com', address: '北京市石景山区', entryDate: '2023-06-18', createdAt: '2023-06-18 10:00:00' }
]

let staffData = [...mockStaffData]

Mock.mock(/\/api\/staff\/list/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const keyword = url.searchParams.get('keyword') || ''
  const role = url.searchParams.get('role') || ''
  const status = url.searchParams.get('status')

  let filteredStaff = [...staffData]
  
  if (keyword) {
    filteredStaff = filteredStaff.filter(staff => 
      staff.name.includes(keyword) || staff.phone.includes(keyword)
    )
  }
  
  if (role) {
    filteredStaff = filteredStaff.filter(staff => staff.role === role)
  }
  
  if (status !== null && status !== undefined && status !== '') {
    filteredStaff = filteredStaff.filter(staff => staff.status === parseInt(status))
  }

  const total = filteredStaff.length
  const start = (page - 1) * pageSize
  const list = filteredStaff.slice(start, start + pageSize)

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

Mock.mock(/\/api\/staff\/\d+/, 'get', (options) => {
  const idMatch = options.url.match(/\/api\/staff\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0
  const staff = staffData.find(s => s.id === id)

  if (staff) {
    return Mock.mock({
      code: 200,
      message: '获取成功',
      data: staff
    })
  }

  return Mock.mock({
    code: 404,
    message: '员工不存在',
    data: null
  })
})

Mock.mock(/\/api\/staff$/, 'post', (options) => {
  const body = JSON.parse(options.body)
  const newStaff = {
    id: Math.max(...staffData.map(s => s.id)) + 1,
    name: body.name || '',
    gender: body.gender || 'male',
    phone: body.phone || '',
    role: body.role || 'waiter',
    status: body.status ?? 1,
    avatar: body.avatar || '',
    email: body.email || '',
    address: body.address || '',
    entryDate: body.entryDate || new Date().toISOString().split('T')[0],
    createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19)
  }
  staffData.push(newStaff)

  return Mock.mock({
    code: 200,
    message: '添加成功',
    data: { id: newStaff.id }
  })
})

Mock.mock(/\/api\/staff\/\d+/, 'put', (options) => {
  const idMatch = options.url.match(/\/api\/staff\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0
  const body = JSON.parse(options.body)
  const index = staffData.findIndex(s => s.id === id)

  if (index !== -1) {
    staffData[index] = {
      ...staffData[index],
      ...body,
      id: staffData[index].id
    }
    return Mock.mock({
      code: 200,
      message: '更新成功',
      data: null
    })
  }

  return Mock.mock({
    code: 404,
    message: '员工不存在',
    data: null
  })
})

Mock.mock(/\/api\/staff\/\d+/, 'delete', (options) => {
  const idMatch = options.url.match(/\/api\/staff\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0

  const index = staffData.findIndex(s => s.id === id)
  if (index !== -1) {
    staffData.splice(index, 1)
    return Mock.mock({
      code: 200,
      message: '删除成功',
      data: null
    })
  }

  return Mock.mock({
    code: 404,
    message: '员工不存在',
    data: null
  })
})

const mockStoreData = [
  { id: 1, name: '总店', address: '北京市朝阳区建国路88号', phone: '13800138001', status: 1, tableCount: 60, staffCount: 32, createdAt: '2023-01-01 10:00:00' },
  { id: 2, name: '分店一', address: '上海市浦东新区陆家嘴环路100号', phone: '13800138002', status: 1, tableCount: 45, staffCount: 25, createdAt: '2023-02-15 10:00:00' },
  { id: 3, name: '分店二', address: '广州市天河区天河路385号', phone: '13800138003', status: 0, tableCount: 50, staffCount: 28, createdAt: '2023-03-20 10:00:00' },
  { id: 4, name: '分店三', address: '深圳市南山区科技园南路1号', phone: '13800138004', status: 1, tableCount: 40, staffCount: 22, createdAt: '2023-04-10 10:00:00' }
]

let storeData = [...mockStoreData]

Mock.mock(/\/api\/store\/list/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const keyword = url.searchParams.get('keyword') || ''
  const status = url.searchParams.get('status')

  let filteredStores = [...storeData]
  
  if (keyword) {
    filteredStores = filteredStores.filter(store => 
      store.name.includes(keyword) || store.address.includes(keyword)
    )
  }
  
  if (status !== null && status !== undefined && status !== '') {
    filteredStores = filteredStores.filter(store => store.status === parseInt(status))
  }

  const total = filteredStores.length
  const start = (page - 1) * pageSize
  const list = filteredStores.slice(start, start + pageSize)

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

Mock.mock(/\/api\/store\/\d+/, 'get', (options) => {
  const idMatch = options.url.match(/\/api\/store\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0
  const store = storeData.find(s => s.id === id)

  if (store) {
    return Mock.mock({
      code: 200,
      message: '获取成功',
      data: store
    })
  }

  return Mock.mock({
    code: 404,
    message: '门店不存在',
    data: null
  })
})

Mock.mock(/\/api\/store$/, 'post', (options) => {
  const body = JSON.parse(options.body)
  const newStore = {
    id: Math.max(...storeData.map(s => s.id)) + 1,
    name: body.name || '',
    address: body.address || '',
    phone: body.phone || '',
    status: body.status ?? 1,
    tableCount: body.tableCount || 0,
    staffCount: body.staffCount || 0,
    createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19)
  }
  storeData.push(newStore)

  return Mock.mock({
    code: 200,
    message: '添加成功',
    data: { id: newStore.id }
  })
})

Mock.mock(/\/api\/store\/\d+/, 'put', (options) => {
  const idMatch = options.url.match(/\/api\/store\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0
  const body = JSON.parse(options.body)
  const index = storeData.findIndex(s => s.id === id)

  if (index !== -1) {
    storeData[index] = {
      ...storeData[index],
      ...body,
      id: storeData[index].id
    }
    return Mock.mock({
      code: 200,
      message: '更新成功',
      data: null
    })
  }

  return Mock.mock({
    code: 404,
    message: '门店不存在',
    data: null
  })
})

Mock.mock(/\/api\/store\/\d+/, 'delete', (options) => {
  const idMatch = options.url.match(/\/api\/store\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0

  const index = storeData.findIndex(s => s.id === id)
  if (index !== -1) {
    storeData.splice(index, 1)
    return Mock.mock({
      code: 200,
      message: '删除成功',
      data: null
    })
  }

  return Mock.mock({
    code: 404,
    message: '门店不存在',
    data: null
  })
})

const mockTableData = [
  { id: 1, tableNo: 1, capacity: 4, status: 'available', area: '一楼大厅', description: '靠近窗户的位置', createdAt: '2024-01-01 10:00:00' },
  { id: 2, tableNo: 2, capacity: 6, status: 'occupied', area: '一楼大厅', description: '中心位置', createdAt: '2024-01-01 10:00:00' },
  { id: 3, tableNo: 3, capacity: 4, status: 'available', area: '一楼大厅', description: '安静角落', createdAt: '2024-01-01 10:00:00' },
  { id: 4, tableNo: 4, capacity: 8, status: 'reserved', area: '二楼包厢', description: 'VIP包厢', createdAt: '2024-01-01 10:00:00' },
  { id: 5, tableNo: 5, capacity: 4, status: 'occupied', area: '一楼大厅', description: '靠近吧台', createdAt: '2024-01-01 10:00:00' },
  { id: 6, tableNo: 6, capacity: 6, status: 'available', area: '一楼大厅', description: '家庭聚餐首选', createdAt: '2024-01-01 10:00:00' },
  { id: 7, tableNo: 7, capacity: 2, status: 'available', area: '二楼散桌', description: '情侣专座', createdAt: '2024-01-01 10:00:00' },
  { id: 8, tableNo: 8, capacity: 2, status: 'occupied', area: '二楼散桌', description: '安静位置', createdAt: '2024-01-01 10:00:00' },
  { id: 9, tableNo: 9, capacity: 4, status: 'available', area: '二楼散桌', description: '四人小桌', createdAt: '2024-01-01 10:00:00' },
  { id: 10, tableNo: 10, capacity: 2, status: 'available', area: '二楼散桌', description: '二人世界', createdAt: '2024-01-01 10:00:00' },
  { id: 11, tableNo: 11, capacity: 4, status: 'occupied', area: '二楼散桌', description: '朋友小聚', createdAt: '2024-01-01 10:00:00' },
  { id: 12, tableNo: 12, capacity: 10, status: 'occupied', area: '三楼包厢', description: '豪华包厢A', createdAt: '2024-01-01 10:00:00' },
  { id: 13, tableNo: 13, capacity: 12, status: 'reserved', area: '三楼包厢', description: '豪华包厢B', createdAt: '2024-01-01 10:00:00' },
  { id: 14, tableNo: 14, capacity: 8, status: 'available', area: '三楼包厢', description: '标准包厢', createdAt: '2024-01-01 10:00:00' },
  { id: 15, tableNo: 15, capacity: 16, status: 'available', area: '三楼包厢', description: 'VIP大包厢', createdAt: '2024-01-01 10:00:00' }
]

let tableData = [...mockTableData]

Mock.mock(/\/api\/table\/list/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const status = url.searchParams.get('status') || ''
  const area = url.searchParams.get('area') || ''

  let filteredTables = [...tableData]
  
  if (status) {
    filteredTables = filteredTables.filter(table => table.status === status)
  }
  
  if (area) {
    filteredTables = filteredTables.filter(table => table.area === area)
  }

  const total = filteredTables.length
  const start = (page - 1) * pageSize
  const list = filteredTables.slice(start, start + pageSize)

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

Mock.mock(/\/api\/table\/\d+/, 'get', (options) => {
  const idMatch = options.url.match(/\/api\/table\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0
  const table = tableData.find(t => t.id === id)

  if (table) {
    return Mock.mock({
      code: 200,
      message: '获取成功',
      data: table
    })
  }

  return Mock.mock({
    code: 404,
    message: '桌台不存在',
    data: null
  })
})

Mock.mock(/\/api\/table$/, 'post', (options) => {
  const body = JSON.parse(options.body)
  const newTable = {
    id: Math.max(...tableData.map(t => t.id)) + 1,
    tableNo: body.tableNo || 0,
    capacity: body.capacity || 4,
    status: body.status || 'available',
    area: body.area || '一楼大厅',
    description: body.description || '',
    createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19)
  }
  tableData.push(newTable)

  return Mock.mock({
    code: 200,
    message: '添加成功',
    data: { id: newTable.id }
  })
})

Mock.mock(/\/api\/table\/\d+/, 'put', (options) => {
  const idMatch = options.url.match(/\/api\/table\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0
  const body = JSON.parse(options.body)
  const index = tableData.findIndex(t => t.id === id)

  if (index !== -1) {
    tableData[index] = {
      ...tableData[index],
      ...body,
      id: tableData[index].id
    }
    return Mock.mock({
      code: 200,
      message: '更新成功',
      data: null
    })
  }

  return Mock.mock({
    code: 404,
    message: '桌台不存在',
    data: null
  })
})

Mock.mock(/\/api\/table\/\d+/, 'delete', (options) => {
  const idMatch = options.url.match(/\/api\/table\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0

  const index = tableData.findIndex(t => t.id === id)
  if (index !== -1) {
    tableData.splice(index, 1)
    return Mock.mock({
      code: 200,
      message: '删除成功',
      data: null
    })
  }

  return Mock.mock({
    code: 404,
    message: '桌台不存在',
    data: null
  })
})

const mockMenuData = [
  { id: 1, path: '/dashboard', title: '首页', icon: 'ios-home', sort: 1, status: 1, parentId: null, createdAt: '2024-01-01 00:00:00' },
  { id: 14, path: '/order-manage', title: '订单管理', icon: 'ios-list-box', sort: 2, status: 1, parentId: null, createdAt: '2024-01-01 00:00:00' },
  { id: 2, path: '/food-manage', title: '菜品管理', icon: 'ios-restaurant', sort: 3, status: 1, parentId: null, createdAt: '2024-01-01 00:00:00' },
  { id: 3, path: '/category-manage', title: '分类管理', icon: 'ios-list', sort: 4, status: 1, parentId: null, createdAt: '2024-01-01 00:00:00' },
  { id: 4, path: '/finance', title: '财务中心', icon: 'ios-cash', sort: 5, status: 1, parentId: null, createdAt: '2024-01-01 00:00:00' },
  { id: 5, path: '/refund-manage', title: '退费管理', icon: 'ios-return-left', sort: 6, status: 1, parentId: null, createdAt: '2024-01-01 00:00:00' },
  { id: 6, path: '/store-operate', title: '门店运营', icon: 'ios-storefront', sort: 7, status: 1, parentId: null, createdAt: '2024-01-01 00:00:00' },
  { id: 7, path: '/store-operate/store-manage', title: '门店管理', icon: 'ios-home', sort: 1, status: 1, parentId: 6, createdAt: '2024-01-01 00:00:00' },
  { id: 8, path: '/store-operate/table-manage', title: '桌台管理', icon: 'ios-grid', sort: 2, status: 1, parentId: 6, createdAt: '2024-01-01 00:00:00' },
  { id: 9, path: '/store-operate/staff-manage', title: '员工管理', icon: 'ios-people', sort: 3, status: 1, parentId: 6, createdAt: '2024-01-01 00:00:00' },
  { id: 10, path: '/marketing-manage', title: '营销管理', icon: 'ios-pricetags', sort: 8, status: 1, parentId: null, createdAt: '2024-01-01 00:00:00' },
  { id: 11, path: '/marketing-manage/coupon-manage', title: '优惠券', icon: 'ios-pricetag', sort: 1, status: 1, parentId: 10, createdAt: '2024-01-01 00:00:00' },
  { id: 12, path: '/marketing-manage/promotion-manage', title: '促销活动', icon: 'ios-pricetag', sort: 2, status: 1, parentId: 10, createdAt: '2024-01-01 00:00:00' },
  { id: 13, path: '/marketing-manage/member-manage', title: '会员管理', icon: 'ios-people', sort: 3, status: 1, parentId: 10, createdAt: '2024-01-01 00:00:00' },
  { id: 15, path: '/system-manage', title: '系统管理', icon: 'ios-settings', sort: 9, status: 1, parentId: null, createdAt: '2024-01-01 00:00:00' },
  { id: 16, path: '/system-manage/permission-manage', title: '权限管理', icon: 'ios-key', sort: 1, status: 1, parentId: 15, createdAt: '2024-01-01 00:00:00' }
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

Mock.mock(/\/api\/menu\/tree/, 'get', () => {
  const tree = buildMenuTree(menuData)
  return Mock.mock({
    code: 200,
    message: '获取成功',
    data: tree
  })
})

const mockCouponData = [
  { id: 1, name: '新用户专享满减券', type: 'full_reduction', value: 50, condition: 200, totalQuantity: 1000, usedQuantity: 356, startTime: '2024-04-01 00:00:00', endTime: '2024-06-30 23:59:59', status: 1, description: '新用户专享，满200减50', createdAt: '2024-04-01 10:00:00' },
  { id: 2, name: '会员专属8折券', type: 'discount', value: 8, condition: 0, totalQuantity: 500, usedQuantity: 123, startTime: '2024-04-01 00:00:00', endTime: '2024-05-31 23:59:59', status: 1, description: '会员专属8折优惠，无门槛', createdAt: '2024-04-02 14:00:00' },
  { id: 3, name: '100元代金券', type: 'voucher', value: 100, condition: 0, totalQuantity: 200, usedQuantity: 198, startTime: '2024-04-01 00:00:00', endTime: '2024-04-30 23:59:59', status: 0, description: '100元代金券，无门槛使用', createdAt: '2024-03-20 09:00:00' },
  { id: 4, name: '周末满减券', type: 'full_reduction', value: 30, condition: 150, totalQuantity: 800, usedQuantity: 234, startTime: '2024-04-20 00:00:00', endTime: '2024-05-31 23:59:59', status: 1, description: '周末专享，满150减30', createdAt: '2024-04-15 16:00:00' },
  { id: 5, name: '生日专属券', type: 'voucher', value: 88, condition: 0, totalQuantity: 100, usedQuantity: 45, startTime: '2024-01-01 00:00:00', endTime: '2024-12-31 23:59:59', status: 1, description: '会员生日专享88元代金券', createdAt: '2024-01-01 00:00:00' }
]

let couponData = [...mockCouponData]

Mock.mock(/\/api\/coupon\/stats/, 'get', () => {
  return Mock.mock({
    code: 200,
    message: '获取成功',
    data: {
      totalIssued: couponData.reduce((sum, c) => sum + c.totalQuantity, 0),
      totalUsed: couponData.reduce((sum, c) => sum + c.usedQuantity, 0),
      totalDiscount: 156890.50,
      usageRate: 65.2
    }
  })
})

Mock.mock(/\/api\/coupon\/list/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const keyword = url.searchParams.get('keyword') || ''
  const status = url.searchParams.get('status')
  const type = url.searchParams.get('type') || ''

  let filteredCoupons = [...couponData]
  
  if (keyword) {
    filteredCoupons = filteredCoupons.filter(coupon => 
      coupon.name.includes(keyword) || coupon.description.includes(keyword)
    )
  }
  
  if (status !== null && status !== undefined && status !== '') {
    filteredCoupons = filteredCoupons.filter(coupon => coupon.status === parseInt(status))
  }
  
  if (type) {
    filteredCoupons = filteredCoupons.filter(coupon => coupon.type === type)
  }

  const total = filteredCoupons.length
  const start = (page - 1) * pageSize
  const list = filteredCoupons.slice(start, start + pageSize)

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

Mock.mock(/\/api\/coupon\/\d+/, 'get', (options) => {
  const idMatch = options.url.match(/\/api\/coupon\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0
  const coupon = couponData.find(c => c.id === id)

  if (coupon) {
    return Mock.mock({
      code: 200,
      message: '获取成功',
      data: coupon
    })
  }

  return Mock.mock({
    code: 404,
    message: '优惠券不存在',
    data: null
  })
})

Mock.mock(/\/api\/coupon$/, 'post', (options) => {
  const body = JSON.parse(options.body)
  const newCoupon = {
    id: Math.max(...couponData.map(c => c.id)) + 1,
    name: body.name || '',
    type: body.type || 'full_reduction',
    value: body.value || 0,
    condition: body.condition || 0,
    totalQuantity: body.quantity || 100,
    usedQuantity: 0,
    startTime: body.startTime || new Date().toISOString().replace('T', ' ').substring(0, 19),
    endTime: body.endTime || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().replace('T', ' ').substring(0, 19),
    status: 1,
    description: body.description || '',
    createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19)
  }
  couponData.push(newCoupon)

  return Mock.mock({
    code: 200,
    message: '添加成功',
    data: { id: newCoupon.id }
  })
})

Mock.mock(/\/api\/coupon\/\d+/, 'put', (options) => {
  const idMatch = options.url.match(/\/api\/coupon\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0
  const body = JSON.parse(options.body)
  const index = couponData.findIndex(c => c.id === id)

  if (index !== -1) {
    couponData[index] = {
      ...couponData[index],
      ...body,
      id: couponData[index].id
    }
    return Mock.mock({
      code: 200,
      message: '更新成功',
      data: null
    })
  }

  return Mock.mock({
    code: 404,
    message: '优惠券不存在',
    data: null
  })
})

Mock.mock(/\/api\/coupon\/\d+/, 'delete', (options) => {
  const idMatch = options.url.match(/\/api\/coupon\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0

  const index = couponData.findIndex(c => c.id === id)
  if (index !== -1) {
    couponData.splice(index, 1)
    return Mock.mock({
      code: 200,
      message: '删除成功',
      data: null
    })
  }

  return Mock.mock({
    code: 404,
    message: '优惠券不存在',
    data: null
  })
})

const mockPromotionData = [
  { id: 1, name: '五一劳动节大促销', type: 'discount', activityType: '限时折扣', status: 1, startTime: '2024-05-01 00:00:00', endTime: '2024-05-05 23:59:59', totalQuantity: 5000, usedQuantity: 1234, description: '五一劳动节全场8折优惠', icon: 'ios-pricetag', backgroundColor: '#ff6b6b', createdAt: '2024-04-20 10:00:00' },
  { id: 2, name: '买一送一活动', type: 'buy_one_get_one', activityType: '买赠活动', status: 1, startTime: '2024-04-25 00:00:00', endTime: '2024-05-15 23:59:59', totalQuantity: 1000, usedQuantity: 456, description: '指定菜品买一送一', icon: 'ios-gift', backgroundColor: '#4ecdc4', createdAt: '2024-04-15 14:00:00' },
  { id: 3, name: '满200减50', type: 'full_reduction', activityType: '满减活动', status: 0, startTime: '2024-04-01 00:00:00', endTime: '2024-04-20 23:59:59', totalQuantity: 3000, usedQuantity: 2999, description: '全场满200减50', icon: 'ios-cash', backgroundColor: '#45b7d1', createdAt: '2024-03-25 09:00:00' },
  { id: 4, name: '会员日专属礼品', type: 'gift', activityType: '赠品活动', status: 1, startTime: '2024-04-28 00:00:00', endTime: '2024-04-28 23:59:59', totalQuantity: 500, usedQuantity: 0, description: '会员日当天消费即送精美礼品', icon: 'ios-heart', backgroundColor: '#96ceb4', createdAt: '2024-04-20 16:00:00' }
]

let promotionData = [...mockPromotionData]

Mock.mock(/\/api\/promotion\/list/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const keyword = url.searchParams.get('keyword') || ''
  const status = url.searchParams.get('status')
  const type = url.searchParams.get('type') || ''

  let filteredPromotions = [...promotionData]
  
  if (keyword) {
    filteredPromotions = filteredPromotions.filter(promotion => 
      promotion.name.includes(keyword) || promotion.description.includes(keyword)
    )
  }
  
  if (status !== null && status !== undefined && status !== '') {
    filteredPromotions = filteredPromotions.filter(promotion => promotion.status === parseInt(status))
  }
  
  if (type) {
    filteredPromotions = filteredPromotions.filter(promotion => promotion.type === type)
  }

  const total = filteredPromotions.length
  const start = (page - 1) * pageSize
  const list = filteredPromotions.slice(start, start + pageSize)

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

Mock.mock(/\/api\/promotion\/\d+/, 'get', (options) => {
  const idMatch = options.url.match(/\/api\/promotion\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0
  const promotion = promotionData.find(p => p.id === id)

  if (promotion) {
    return Mock.mock({
      code: 200,
      message: '获取成功',
      data: promotion
    })
  }

  return Mock.mock({
    code: 404,
    message: '活动不存在',
    data: null
  })
})

Mock.mock(/\/api\/promotion$/, 'post', (options) => {
  const body = JSON.parse(options.body)
  const newPromotion = {
    id: Math.max(...promotionData.map(p => p.id)) + 1,
    name: body.name || '',
    type: body.type || 'discount',
    activityType: body.activityType || '限时折扣',
    status: 1,
    startTime: body.startTime || new Date().toISOString().replace('T', ' ').substring(0, 19),
    endTime: body.endTime || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().replace('T', ' ').substring(0, 19),
    totalQuantity: body.totalQuantity || 1000,
    usedQuantity: 0,
    description: body.description || '',
    icon: body.icon || 'ios-pricetag',
    backgroundColor: body.backgroundColor || '#ff6b6b',
    createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19)
  }
  promotionData.push(newPromotion)

  return Mock.mock({
    code: 200,
    message: '添加成功',
    data: { id: newPromotion.id }
  })
})

Mock.mock(/\/api\/promotion\/\d+/, 'put', (options) => {
  const idMatch = options.url.match(/\/api\/promotion\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0
  const body = JSON.parse(options.body)
  const index = promotionData.findIndex(p => p.id === id)

  if (index !== -1) {
    promotionData[index] = {
      ...promotionData[index],
      ...body,
      id: promotionData[index].id
    }
    return Mock.mock({
      code: 200,
      message: '更新成功',
      data: null
    })
  }

  return Mock.mock({
    code: 404,
    message: '活动不存在',
    data: null
  })
})

Mock.mock(/\/api\/promotion\/\d+/, 'delete', (options) => {
  const idMatch = options.url.match(/\/api\/promotion\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0

  const index = promotionData.findIndex(p => p.id === id)
  if (index !== -1) {
    promotionData.splice(index, 1)
    return Mock.mock({
      code: 200,
      message: '删除成功',
      data: null
    })
  }

  return Mock.mock({
    code: 404,
    message: '活动不存在',
    data: null
  })
})

const mockMemberData = [
  { id: 1, name: '张三', phone: '13800138001', level: 'vip', balance: 2580.50, points: 12580, totalConsumption: 8560.00, orderCount: 45, status: 1, avatar: '', email: 'zhangsan@example.com', address: '北京市朝阳区', createdAt: '2023-01-15 10:00:00' },
  { id: 2, name: '李四', phone: '13800138002', level: 'normal', balance: 0, points: 580, totalConsumption: 1250.00, orderCount: 8, status: 1, avatar: '', email: 'lisi@example.com', address: '北京市海淀区', createdAt: '2024-02-20 14:00:00' },
  { id: 3, name: '王五', phone: '13800138003', level: 'svip', balance: 15680.00, points: 85600, totalConsumption: 125600.00, orderCount: 156, status: 1, avatar: '', email: 'wangwu@example.com', address: '北京市西城区', createdAt: '2022-06-10 09:00:00' },
  { id: 4, name: '赵六', phone: '13800138004', level: 'normal', balance: 100.00, points: 250, totalConsumption: 850.00, orderCount: 5, status: 0, avatar: '', email: 'zhaoliu@example.com', address: '北京市东城区', createdAt: '2024-03-05 16:00:00' },
  { id: 5, name: '钱七', phone: '13800138005', level: 'vip', balance: 3500.00, points: 25600, totalConsumption: 35600.00, orderCount: 89, status: 1, avatar: '', email: 'qianqi@example.com', address: '北京市丰台区', createdAt: '2023-08-12 11:00:00' },
  { id: 6, name: '孙八', phone: '13800138006', level: 'normal', balance: 0, points: 120, totalConsumption: 580.00, orderCount: 3, status: 1, avatar: '', email: 'sunba@example.com', address: '北京市石景山区', createdAt: '2024-04-01 10:00:00' }
]

let memberData = [...mockMemberData]

Mock.mock(/\/api\/member\/stats/, 'get', () => {
  return Mock.mock({
    code: 200,
    message: '获取成功',
    data: {
      totalMembers: memberData.length,
      newMembersThisMonth: 3,
      totalConsumption: memberData.reduce((sum, m) => sum + m.totalConsumption, 0),
      totalSavings: memberData.reduce((sum, m) => sum + m.balance, 0),
      normalMembers: memberData.filter(m => m.level === 'normal').length,
      vipMembers: memberData.filter(m => m.level === 'vip').length,
      svipMembers: memberData.filter(m => m.level === 'svip').length
    }
  })
})

Mock.mock(/\/api\/member\/list/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const keyword = url.searchParams.get('keyword') || ''
  const status = url.searchParams.get('status')
  const level = url.searchParams.get('level') || ''

  let filteredMembers = [...memberData]
  
  if (keyword) {
    filteredMembers = filteredMembers.filter(member => 
      member.name.includes(keyword) || member.phone.includes(keyword)
    )
  }
  
  if (status !== null && status !== undefined && status !== '') {
    filteredMembers = filteredMembers.filter(member => member.status === parseInt(status))
  }
  
  if (level) {
    filteredMembers = filteredMembers.filter(member => member.level === level)
  }

  const total = filteredMembers.length
  const start = (page - 1) * pageSize
  const list = filteredMembers.slice(start, start + pageSize)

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

Mock.mock(/\/api\/member\/\d+/, 'get', (options) => {
  const idMatch = options.url.match(/\/api\/member\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0
  const member = memberData.find(m => m.id === id)

  if (member) {
    return Mock.mock({
      code: 200,
      message: '获取成功',
      data: member
    })
  }

  return Mock.mock({
    code: 404,
    message: '会员不存在',
    data: null
  })
})

Mock.mock(/\/api\/member$/, 'post', (options) => {
  const body = JSON.parse(options.body)
  const newMember = {
    id: Math.max(...memberData.map(m => m.id)) + 1,
    name: body.name || '',
    phone: body.phone || '',
    level: body.level || 'normal',
    balance: body.balance || 0,
    points: body.points || 0,
    totalConsumption: body.totalConsumption || 0,
    orderCount: body.orderCount || 0,
    status: 1,
    avatar: body.avatar || '',
    email: body.email || '',
    address: body.address || '',
    createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19)
  }
  memberData.push(newMember)

  return Mock.mock({
    code: 200,
    message: '添加成功',
    data: { id: newMember.id }
  })
})

Mock.mock(/\/api\/member\/\d+/, 'put', (options) => {
  const idMatch = options.url.match(/\/api\/member\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0
  const body = JSON.parse(options.body)
  const index = memberData.findIndex(m => m.id === id)

  if (index !== -1) {
    memberData[index] = {
      ...memberData[index],
      ...body,
      id: memberData[index].id
    }
    return Mock.mock({
      code: 200,
      message: '更新成功',
      data: null
    })
  }

  return Mock.mock({
    code: 404,
    message: '会员不存在',
    data: null
  })
})

Mock.mock(/\/api\/member\/\d+/, 'delete', (options) => {
  const idMatch = options.url.match(/\/api\/member\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0

  const index = memberData.findIndex(m => m.id === id)
  if (index !== -1) {
    memberData.splice(index, 1)
    return Mock.mock({
      code: 200,
      message: '删除成功',
      data: null
    })
  }

  return Mock.mock({
    code: 404,
    message: '会员不存在',
    data: null
  })
})

Mock.mock(/\/api\/member\/batch-import/, 'post', (options) => {
  const body = JSON.parse(options.body)
  const members = body.members || []
  
  members.forEach((member: any) => {
    const newMember = {
      id: Math.max(...memberData.map(m => m.id)) + 1,
      name: member.name || '',
      phone: member.phone || '',
      level: member.level || 'normal',
      balance: member.balance || 0,
      points: member.points || 0,
      totalConsumption: member.totalConsumption || 0,
      orderCount: member.orderCount || 0,
      status: 1,
      avatar: member.avatar || '',
      email: member.email || '',
      address: member.address || '',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19)
    }
    memberData.push(newMember)
  })

  return Mock.mock({
    code: 200,
    message: `批量导入成功，共导入${members.length}条数据`,
    data: null
  })
})

const mockRoleData = [
  { id: 1, name: '超级管理员', code: 'super_admin', description: '管理平台所有功能，无任何权限限制', color: '#667eea', isSystem: true, status: 1, memberCount: 3, menuCount: 38, buttonCount: 142, createdAt: '2024-01-01 10:00:00' },
  { id: 2, name: '运营经理', code: 'operation_manager', description: '数据分析，运营决策', color: '#4ecdc4', isSystem: false, status: 1, memberCount: 5, menuCount: 25, buttonCount: 86, createdAt: '2024-01-15 10:00:00' },
  { id: 3, name: '门店店长', code: 'store_manager', description: '门店事务全权管理', color: '#45b7d1', isSystem: false, status: 1, memberCount: 8, menuCount: 20, buttonCount: 68, createdAt: '2024-02-01 10:00:00' },
  { id: 4, name: '收银员', code: 'cashier', description: '收银结账，基础操作', color: '#96ceb4', isSystem: false, status: 1, memberCount: 6, menuCount: 12, buttonCount: 42, createdAt: '2024-02-15 10:00:00' },
  { id: 5, name: '服务员', code: 'waiter', description: '点单，退台管理', color: '#ffeaa7', isSystem: false, status: 1, memberCount: 4, menuCount: 8, buttonCount: 28, createdAt: '2024-03-01 10:00:00' },
  { id: 6, name: '营销专员', code: 'marketing_specialist', description: '活动配置，会员运营', color: '#dfe6e9', isSystem: false, status: 1, memberCount: 2, menuCount: 15, buttonCount: 52, createdAt: '2024-03-15 10:00:00' }
]

let roleData = [...mockRoleData]

const mockPermissionData = [
  { id: 100, name: '数据中心', code: 'dashboard', type: 'menu' as const, parentId: null, path: '/dashboard', icon: 'ios-stats', sort: 1 },
  { id: 101, name: '查看列表', code: 'dashboard:view', type: 'button' as const, parentId: 100, path: '', icon: '', sort: 1 },
  { id: 102, name: '导出数据', code: 'dashboard:export', type: 'button' as const, parentId: 100, path: '', icon: '', sort: 2 },
  
  { id: 200, name: '订单管理', code: 'order', type: 'menu' as const, parentId: null, path: '/order-manage', icon: 'ios-list-box', sort: 2 },
  { id: 201, name: '订单列表', code: 'order:list', type: 'button' as const, parentId: 200, path: '', icon: '', sort: 1 },
  { id: 202, name: '查看详情', code: 'order:detail', type: 'button' as const, parentId: 200, path: '', icon: '', sort: 2 },
  { id: 203, name: '新建订单', code: 'order:create', type: 'button' as const, parentId: 200, path: '', icon: '', sort: 3 },
  { id: 204, name: '编辑订单', code: 'order:edit', type: 'button' as const, parentId: 200, path: '', icon: '', sort: 4 },
  { id: 205, name: '接单/出餐', code: 'order:confirm', type: 'button' as const, parentId: 200, path: '', icon: '', sort: 5 },
  { id: 206, name: '取消订单', code: 'order:cancel', type: 'button' as const, parentId: 200, path: '', icon: '', sort: 6 },
  { id: 207, name: '导出订单', code: 'order:export', type: 'button' as const, parentId: 200, path: '', icon: '', sort: 7 },
  { id: 208, name: '打印小票', code: 'order:print', type: 'button' as const, parentId: 200, path: '', icon: '', sort: 8 },
  
  { id: 300, name: '退款管理', code: 'refund', type: 'menu' as const, parentId: null, path: '/refund-manage', icon: 'ios-return-left', sort: 3 },
  { id: 301, name: '退款列表', code: 'refund:list', type: 'button' as const, parentId: 300, path: '', icon: '', sort: 1 },
  { id: 302, name: '同意退款', code: 'refund:approve', type: 'button' as const, parentId: 300, path: '', icon: '', sort: 2 },
  { id: 303, name: '拒绝退款', code: 'refund:reject', type: 'button' as const, parentId: 300, path: '', icon: '', sort: 3 },
  { id: 304, name: '查看详情', code: 'refund:detail', type: 'button' as const, parentId: 300, path: '', icon: '', sort: 4 },
  
  { id: 400, name: '商品管理', code: 'food', type: 'menu' as const, parentId: null, path: '/food-manage', icon: 'ios-restaurant', sort: 4 },
  { id: 401, name: '商品列表', code: 'food:list', type: 'button' as const, parentId: 400, path: '', icon: '', sort: 1 },
  { id: 402, name: '新增商品', code: 'food:create', type: 'button' as const, parentId: 400, path: '', icon: '', sort: 2 },
  { id: 403, name: '编辑商品', code: 'food:edit', type: 'button' as const, parentId: 400, path: '', icon: '', sort: 3 },
  { id: 404, name: '删除商品', code: 'food:delete', type: 'button' as const, parentId: 400, path: '', icon: '', sort: 4 },
  { id: 405, name: '上下架', code: 'food:status', type: 'button' as const, parentId: 400, path: '', icon: '', sort: 5 },
  { id: 406, name: '导出商品', code: 'food:export', type: 'button' as const, parentId: 400, path: '', icon: '', sort: 6 },
  
  { id: 500, name: '菜品管理', code: 'category', type: 'menu' as const, parentId: null, path: '/category-manage', icon: 'ios-list', sort: 5 },
  { id: 501, name: '分类列表', code: 'category:list', type: 'button' as const, parentId: 500, path: '', icon: '', sort: 1 },
  { id: 502, name: '新增分类', code: 'category:create', type: 'button' as const, parentId: 500, path: '', icon: '', sort: 2 },
  { id: 503, name: '编辑分类', code: 'category:edit', type: 'button' as const, parentId: 500, path: '', icon: '', sort: 3 },
  { id: 504, name: '删除分类', code: 'category:delete', type: 'button' as const, parentId: 500, path: '', icon: '', sort: 4 },
  { id: 505, name: '排序', code: 'category:sort', type: 'button' as const, parentId: 500, path: '', icon: '', sort: 5 },
  { id: 506, name: '启用禁用', code: 'category:status', type: 'button' as const, parentId: 500, path: '', icon: '', sort: 6 },
  { id: 507, name: '导出分类', code: 'category:export', type: 'button' as const, parentId: 500, path: '', icon: '', sort: 7 }
]

const generateButtonPermissions = (menuId: number, menuCode: string): any[] => {
  return [
    { id: menuId * 100 + 1, name: '查看列表', code: `${menuCode}:list`, type: 'button' as const, parentId: menuId, path: '', icon: '', sort: 1 },
    { id: menuId * 100 + 2, name: '查看详情', code: `${menuCode}:detail`, type: 'button' as const, parentId: menuId, path: '', icon: '', sort: 2 },
    { id: menuId * 100 + 3, name: '新增', code: `${menuCode}:create`, type: 'button' as const, parentId: menuId, path: '', icon: '', sort: 3 },
    { id: menuId * 100 + 4, name: '编辑', code: `${menuCode}:edit`, type: 'button' as const, parentId: menuId, path: '', icon: '', sort: 4 },
    { id: menuId * 100 + 5, name: '删除', code: `${menuCode}:delete`, type: 'button' as const, parentId: menuId, path: '', icon: '', sort: 5 },
    { id: menuId * 100 + 6, name: '导出', code: `${menuCode}:export`, type: 'button' as const, parentId: menuId, path: '', icon: '', sort: 6 }
  ]
}

const buildMenuPermissionTree = (menus: typeof mockMenuData, parentId: number | null = null): any[] => {
  return menus
    .filter(menu => menu.parentId === parentId && menu.status === 1)
    .sort((a, b) => a.sort - b.sort)
    .map(menu => {
      const children = buildMenuPermissionTree(menus, menu.id)
      const buttons = generateButtonPermissions(menu.id, menu.path.replace(/\//g, ':').substring(1) || 'dashboard')
      
      return {
        id: menu.id,
        name: menu.title,
        code: menu.path.replace(/\//g, ':').substring(1) || 'dashboard',
        type: 'menu' as const,
        parentId: menu.parentId,
        path: menu.path,
        icon: menu.icon,
        sort: menu.sort,
        children: children.length > 0 ? children : (buttons.length > 0 ? buttons : undefined)
      }
    })
}

const getAllMenuIds = (tree: any[]): number[] => {
  const ids: number[] = []
  const traverse = (items: any[]) => {
    items.forEach(item => {
      if (item.type === 'menu') {
        ids.push(item.id)
      }
      if (item.children) {
        traverse(item.children)
      }
    })
  }
  traverse(tree)
  return ids
}

const getAllButtonIds = (tree: any[]): number[] => {
  const ids: number[] = []
  const traverse = (items: any[]) => {
    items.forEach(item => {
      if (item.type === 'button') {
        ids.push(item.id)
      }
      if (item.children) {
        traverse(item.children)
      }
    })
  }
  traverse(tree)
  return ids
}

Mock.mock(/\/api\/permission\/stats/, 'get', () => {
  const tree = buildMenuPermissionTree(menuData)
  const menuIds = getAllMenuIds(tree)
  const buttonIds = getAllButtonIds(tree)
  
  return Mock.mock({
    code: 200,
    message: '获取成功',
    data: {
      totalRoles: roleData.length,
      totalMenus: menuIds.length,
      totalButtons: buttonIds.length,
      activeStaff: staffData.filter(s => s.status === 1).length
    }
  })
})

Mock.mock(/\/api\/role\/list/, 'get', (options: any) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page') || '1')
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
  const keyword = url.searchParams.get('keyword') || ''

  let filteredRoles = [...roleData]
  
  if (keyword) {
    filteredRoles = filteredRoles.filter(role => 
      role.name.includes(keyword) || role.code.includes(keyword)
    )
  }

  const total = filteredRoles.length
  const start = (page - 1) * pageSize
  const list = filteredRoles.slice(start, start + pageSize)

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

Mock.mock(/\/api\/role\/\d+/, 'get', (options: any) => {
  const idMatch = options.url.match(/\/api\/role\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0
  const role = roleData.find(r => r.id === id)

  if (role) {
    return Mock.mock({
      code: 200,
      message: '获取成功',
      data: role
    })
  }

  return Mock.mock({
    code: 404,
    message: '角色不存在',
    data: null
  })
})

Mock.mock(/\/api\/role$/, 'post', (options: any) => {
  const body = JSON.parse(options.body)
  const newRole = {
    id: Math.max(...roleData.map(r => r.id)) + 1,
    name: body.name || '',
    code: body.code || '',
    description: body.description || '',
    color: body.color || '#667eea',
    isSystem: false,
    status: 1,
    memberCount: 0,
    menuCount: 0,
    buttonCount: 0,
    createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19)
  }
  roleData.push(newRole)

  return Mock.mock({
    code: 200,
    message: '添加成功',
    data: { id: newRole.id }
  })
})

Mock.mock(/\/api\/role\/\d+/, 'put', (options: any) => {
  const idMatch = options.url.match(/\/api\/role\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0
  const body = JSON.parse(options.body)
  const index = roleData.findIndex(r => r.id === id)

  if (index !== -1) {
    roleData[index] = {
      ...roleData[index],
      ...body,
      id: roleData[index].id
    }
    return Mock.mock({
      code: 200,
      message: '更新成功',
      data: null
    })
  }

  return Mock.mock({
    code: 404,
    message: '角色不存在',
    data: null
  })
})

Mock.mock(/\/api\/role\/\d+/, 'delete', (options: any) => {
  const idMatch = options.url.match(/\/api\/role\/(\d+)/)
  const id = idMatch ? parseInt(idMatch[1]) : 0

  const index = roleData.findIndex(r => r.id === id)
  if (index !== -1) {
    if (roleData[index].isSystem) {
      return Mock.mock({
        code: 400,
        message: '系统内置角色不可删除',
        data: null
      })
    }
    roleData.splice(index, 1)
    return Mock.mock({
      code: 200,
      message: '删除成功',
      data: null
    })
  }

  return Mock.mock({
    code: 404,
    message: '角色不存在',
    data: null
  })
})

Mock.mock(/\/api\/permission\/tree/, 'get', () => {
  const tree = buildMenuPermissionTree(menuData)
  return Mock.mock({
    code: 200,
    message: '获取成功',
    data: tree
  })
})

Mock.mock(/\/api\/role\/\d+\/permissions/, 'get', (options: any) => {
  const idMatch = options.url.match(/\/api\/role\/(\d+)\/permissions/)
  const roleId = idMatch ? parseInt(idMatch[1]) : 0
  const role = roleData.find(r => r.id === roleId)

  if (role) {
    const tree = buildMenuPermissionTree(menuData)
    const menuIds = getAllMenuIds(tree)
    const buttonIds = getAllButtonIds(tree)
    
    return Mock.mock({
      code: 200,
      message: '获取成功',
      data: {
        roleId,
        menuIds,
        buttonIds
      }
    })
  }

  return Mock.mock({
    code: 404,
    message: '角色不存在',
    data: null
  })
})

Mock.mock(/\/api\/role\/\d+\/permissions/, 'put', () => {
  return Mock.mock({
    code: 200,
    message: '权限更新成功',
    data: null
  })
})

const getRoleMembersMock = (roleId: number) => {
  const roleStaffMap: Record<number, number[]> = {
    1: [1, 6],
    2: [2, 3],
    3: [4],
    4: [5]
  }
  const staffIds = roleStaffMap[roleId] || []
  return staffData.filter(s => staffIds.includes(s.id)).map(s => ({
    id: s.id,
    name: s.name,
    phone: s.phone,
    roleId,
    avatar: s.avatar,
    status: s.status
  }))
}

Mock.mock(/\/api\/role\/\d+\/members/, 'get', (options: any) => {
  const idMatch = options.url.match(/\/api\/role\/(\d+)\/members/)
  const roleId = idMatch ? parseInt(idMatch[1]) : 0
  const members = getRoleMembersMock(roleId)

  return Mock.mock({
    code: 200,
    message: '获取成功',
    data: members
  })
})

Mock.mock(/\/api\/role\/\d+\/members$/, 'post', () => {
  return Mock.mock({
    code: 200,
    message: '添加成功',
    data: null
  })
})

Mock.mock(/\/api\/role\/\d+\/members\/\d+/, 'delete', () => {
  return Mock.mock({
    code: 200,
    message: '移除成功',
    data: null
  })
})

Mock.mock(/\/api\/role\/members\/available/, 'get', (options: any) => {
  const url = new URL(options.url, 'http://localhost')
  const keyword = url.searchParams.get('keyword') || ''

  let availableStaff = staffData.filter(s => s.status === 1)
  
  if (keyword) {
    availableStaff = availableStaff.filter(s => 
      s.name.includes(keyword) || s.phone.includes(keyword)
    )
  }

  return Mock.mock({
    code: 200,
    message: '获取成功',
    data: availableStaff.map(s => ({
      id: s.id,
      name: s.name,
      phone: s.phone,
      roleId: 0,
      avatar: s.avatar,
      status: s.status
    }))
  })
})

export default Mock
