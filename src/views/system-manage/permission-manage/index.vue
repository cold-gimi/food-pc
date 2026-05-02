<template>
  <div class="permission-manage">
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon roles">
          <Icon type="ios-people" size="24" />
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.totalRoles }}</div>
          <div class="stat-label">角色总数</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon menus">
          <Icon type="ios-menu" size="24" />
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.totalMenus }}</div>
          <div class="stat-label">权限菜单</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon buttons">
          <Icon type="ios-cube" size="24" />
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.totalButtons }}</div>
          <div class="stat-label">权限按钮</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon staff">
          <Icon type="ios-person" size="24" />
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.activeStaff }}</div>
          <div class="stat-label">在职员工</div>
        </div>
      </div>
    </div>

    <div class="main-container">
      <div class="left-panel">
        <div class="panel-header">
          <span class="panel-title">角色列表</span>
          <Button type="primary" icon="ios-add" size="small" @click="openCreateRoleModal">新建</Button>
        </div>
        <div class="role-list">
          <div
            v-for="role in roleList"
            :key="role.id"
            :class="['role-item', { active: selectedRole?.id === role.id }]"
            @click="selectRole(role)"
          >
            <div class="role-header">
              <div class="role-avatar" :style="{ background: role.color }">
                <Icon type="ios-people" size="18" />
              </div>
              <div class="role-info">
                <div class="role-name">{{ role.name }}</div>
                <div class="role-desc">{{ role.description }}</div>
              </div>
            </div>
            <div class="role-footer">
              <Tag v-if="role.isSystem" color="warning" size="small">系统内置</Tag>
              <span class="member-count">
                <Icon type="ios-people" size="14" />
                {{ role.memberCount }}人
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="right-panel" v-if="selectedRole">
        <div class="role-detail-header">
          <div class="role-info-section">
            <div class="role-avatar-large" :style="{ background: selectedRole.color }">
              <Icon type="ios-people" size="28" />
            </div>
            <div class="role-detail-info">
              <h4 class="role-detail-name">{{ selectedRole.name }}</h4>
              <div class="role-tags">
                <Tag v-if="selectedRole.isSystem" color="warning">系统内置</Tag>
                <Tag color="primary">{{ selectedRole.memberCount }}人使用</Tag>
                <Tag color="default">管理平台所有功能，无任何权限限制</Tag>
              </div>
            </div>
          </div>
          <div class="role-actions">
            <Button type="default" icon="ios-people" @click="openMemberModal">查看成员</Button>
            <Button type="default" icon="ios-create" @click="openEditRoleModal">编辑角色</Button>
          </div>
        </div>

        <div class="permission-progress">
          <div class="progress-header">
            <span class="progress-label">权限覆盖率</span>
            <span class="progress-value">100% ({{ selectedRole.menuCount }}/{{ selectedRole.menuCount }}项)</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: '100%' }"></div>
          </div>
        </div>

        <div class="permission-section">
          <div class="permission-header">
            <span class="section-title">菜单 & 按钮权限</span>
            <div class="permission-actions">
              <Input
                v-model="searchKeyword"
                placeholder="搜索菜单..."
                prefix="ios-search"
                style="width: 200px"
                size="small"
              />
              <Checkbox v-model="selectAll" @on-change="handleSelectAll">全选</Checkbox>
            </div>
          </div>

          <div class="permission-tree">
            <template
              v-for="item in filteredPermissions"
              :key="item.id"
            >
              <div
                class="menu-item"
              >
                <div class="menu-header">
                  <Checkbox
                    v-model="checkedItems[item.id]"
                    :indeterminate="isIndeterminate(item)"
                    @on-change="(val) => togglePermission(item, val)"
                  >
                    <span class="menu-name">
                      <Icon v-if="item.icon" :type="item.icon" />
                      {{ item.name }}
                    </span>
                  </Checkbox>
                  <span class="menu-stats" v-if="item.type === 'menu'">
                    {{ getChildMenuCount(item) }}个菜单 · {{ getChildButtonCount(item) }}个按钮
                  </span>
                </div>
                <div 
                  class="sub-menu-list" 
                  v-if="hasMenuChildren(item)"
                >
                  <div
                    v-for="child in item.children"
                    :key="child.id"
                    class="sub-menu-item"
                  >
                    <div class="sub-menu-header">
                      <Checkbox
                        v-if="child.type === 'menu'"
                        v-model="checkedItems[child.id]"
                        :indeterminate="isIndeterminate(child)"
                        @on-change="(val) => togglePermission(child, val)"
                      >
                        <span class="sub-menu-name">
                          <Icon v-if="child.icon" :type="child.icon" />
                          {{ child.name }}
                        </span>
                      </Checkbox>
                      <Checkbox
                        v-else
                        v-model="checkedItems[child.id]"
                        @on-change="(val) => togglePermission(child, val)"
                      >
                        {{ child.name }}
                      </Checkbox>
                    </div>
                    <div 
                      class="button-list" 
                      v-if="hasButtonChildren(child)"
                    >
                      <Checkbox
                        v-for="btn in child.children"
                        :key="btn.id"
                        v-model="checkedItems[btn.id]"
                        @on-change="(val) => togglePermission(btn, val)"
                      >
                        {{ btn.name }}
                      </Checkbox>
                    </div>
                  </div>
                </div>
                <div 
                  class="button-list" 
                  v-if="hasOnlyButtonChildren(item)"
                >
                  <Checkbox
                    v-for="button in item.children"
                    :key="button.id"
                    v-model="checkedItems[button.id]"
                    @on-change="(val) => togglePermission(button, val)"
                  >
                    {{ button.name }}
                  </Checkbox>
                </div>
              </div>
            </template>
          </div>
        </div>

        <div class="permission-footer">
          <div class="footer-tip">
            <Icon type="ios-information-circle" />
            权限修改后立即生效，请谨慎操作
          </div>
          <div class="footer-actions">
            <Button @click="resetPermissions">取消修改</Button>
            <Button type="primary" @click="savePermissions">保存权限</Button>
          </div>
        </div>
      </div>

      <div class="right-panel empty-panel" v-else>
        <div class="empty-content">
          <Icon type="ios-people" size="64" color="#ccc" />
          <p>请选择一个角色查看详情</p>
        </div>
      </div>
    </div>

    <Modal
      v-model="showRoleModal"
      :title="isEditRole ? '编辑角色' : '新建角色'"
      width="520px"
      @on-ok="handleRoleSubmit"
      :mask-closable="false"
    >
      <Form
        :model="roleForm"
        :rules="roleFormRules"
        :label-width="80"
        ref="roleFormRef"
      >
        <FormItem label="角色名称" prop="name">
          <Input v-model="roleForm.name" placeholder="请输入角色名称" />
        </FormItem>
        <FormItem label="角色编码" prop="code">
          <Input v-model="roleForm.code" placeholder="请输入角色编码（如：admin）" />
        </FormItem>
        <FormItem label="角色描述" prop="description">
          <Input
            v-model="roleForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入角色描述"
          />
        </FormItem>
        <FormItem label="角色颜色">
          <div class="color-picker-wrapper">
            <div
              v-for="color in colorOptions"
              :key="color"
              :class="['color-option', { active: roleForm.color === color }]"
              :style="{ background: color }"
              @click="roleForm.color = color"
            />
          </div>
        </FormItem>
      </Form>
      <div class="form-tip">
        <Icon type="ios-information-circle" />
        <span class="tip-text">创建后可在右侧权限树中精细配置菜单和按钮权限。</span>
      </div>
    </Modal>

    <Modal
      v-model="showMemberModal"
      title="角色成员"
      width="800px"
      :footer-hide="true"
    >
      <div class="member-modal-content">
        <div class="member-modal-header">
          <h5 class="modal-subtitle">当前成员</h5>
          <Button type="primary" size="small" icon="ios-add" @click="openAddMemberModal">新增成员</Button>
        </div>

        <div class="member-list-section">
          <div class="member-list-header">
            <div class="col-avatar">头像</div>
            <div class="col-name">姓名</div>
            <div class="col-phone">手机号</div>
            <div class="col-status">状态</div>
            <div class="col-action">操作</div>
          </div>
          <div
            v-for="member in roleMembers"
            :key="member.id"
            class="member-list-item"
          >
            <div class="col-avatar">
              <Avatar :size="36">
                {{ member.name.charAt(0) }}
              </Avatar>
            </div>
            <div class="col-name">{{ member.name }}</div>
            <div class="col-phone">{{ member.phone }}</div>
            <div class="col-status">
              <Tag :color="member.status === 1 ? 'green' : 'default'">
                {{ member.status === 1 ? '在职' : '离职' }}
              </Tag>
            </div>
            <div class="col-action">
              <Button type="text" size="small" class="remove-btn" @click="removeMember(member)">
                <Icon type="ios-close-circle" />
                移除
              </Button>
            </div>
          </div>
          <div v-if="roleMembers.length === 0" class="empty-members">
            <p>暂无成员</p>
          </div>
        </div>
      </div>
    </Modal>

    <Modal
      v-model="showAddMemberModal"
      title="新增成员"
      width="600px"
      @on-ok="handleAddMembers"
    >
      <div class="add-member-content">
        <div class="search-section">
          <Input
            v-model="memberSearchKeyword"
            placeholder="搜索员工姓名或手机号"
            prefix="ios-search"
            style="width: 300px"
            @on-enter="searchAvailableMembers"
          />
          <Button type="primary" @click="searchAvailableMembers">搜索</Button>
        </div>

        <div class="available-members-list">
          <div class="list-header">
            <Checkbox v-model="selectAllMembers" @on-change="handleSelectAllMembers">全选</Checkbox>
            <span class="selected-count">已选择 {{ selectedMembers.length }} 人</span>
          </div>
          <div
            v-for="member in availableMembers"
            :key="member.id"
            class="member-option"
          >
            <Checkbox
              :value="isMemberSelected(member.id)"
              @on-change="(val) => toggleMemberSelection(member, val)"
            >
              <div class="member-info">
                <Avatar :size="28">{{ member.name.charAt(0) }}</Avatar>
                <div class="member-detail">
                  <span class="member-name">{{ member.name }}</span>
                  <span class="member-phone">{{ member.phone }}</span>
                </div>
              </div>
            </Checkbox>
          </div>
        </div>
      </div>
    </Modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { Message, Modal } from 'view-ui-plus'
import {
  getRoleList,
  getPermissionStats,
  getPermissionTree,
  getRolePermissions,
  getRoleMembers,
  createRole,
  updateRole,
  updateRolePermissions,
  addRoleMembers,
  removeRoleMember,
  getAvailableMembers,
  type Role,
  type Permission,
  type RoleMember,
  type PermissionStats
} from '@/api/role'

const stats = reactive<PermissionStats>({
  totalRoles: 0,
  totalMenus: 0,
  totalButtons: 0,
  activeStaff: 0
})

const roleList = ref<Role[]>([])
const selectedRole = ref<Role | null>(null)
const permissionTree = ref<Permission[]>([])
const selectedMenuIds = ref<number[]>([])
const selectedButtonIds = ref<number[]>([])
const searchKeyword = ref('')
const selectAll = ref(false)

const checkedItems = reactive<Record<number, boolean>>({})

const showRoleModal = ref(false)
const isEditRole = ref(false)
const roleFormRef = ref()
const roleForm = reactive({
  id: 0,
  name: '',
  code: '',
  description: '',
  color: '#667eea'
})

const colorOptions = [
  '#667eea',
  '#4ecdc4',
  '#45b7d1',
  '#96ceb4',
  '#ffeaa7',
  '#dfe6e9',
  '#fd79a8',
  '#a29bfe'
]

const roleFormRules = {
  name: [
    { required: true, message: '请输入角色名称', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入角色编码', trigger: 'blur' }
  ]
}

const showMemberModal = ref(false)
const roleMembers = ref<RoleMember[]>([])

const showAddMemberModal = ref(false)
const memberSearchKeyword = ref('')
const availableMembers = ref<RoleMember[]>([])
const selectedMembers = ref<RoleMember[]>([])
const selectAllMembers = ref(false)

const filteredPermissions = computed(() => {
  if (!searchKeyword.value) {
    return permissionTree.value
  }
  const keyword = searchKeyword.value.toLowerCase()
  return permissionTree.value.filter(p => 
    p.name.toLowerCase().includes(keyword)
  )
})

const loadStats = async () => {
  try {
    const res = await getPermissionStats()
    if (res.code === 200) {
      Object.assign(stats, res.data)
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

const loadRoleList = async () => {
  try {
    const res = await getRoleList({ page: 1, pageSize: 100 })
    if (res.code === 200) {
      roleList.value = res.data.list
    }
  } catch (error) {
    Message.error('加载角色列表失败')
    console.error('加载角色列表失败:', error)
  }
}

const loadPermissionTree = async () => {
  try {
    const res = await getPermissionTree()
    if (res.code === 200) {
      permissionTree.value = res.data
    }
  } catch (error) {
    console.error('加载权限树失败:', error)
  }
}

const getAllChildIds = (item: Permission): number[] => {
  const ids: number[] = [item.id]
  if (item.children) {
    item.children.forEach(child => {
      ids.push(...getAllChildIds(child))
    })
  }
  return ids
}

const loadRolePermissions = async (roleId: number) => {
  try {
    const res = await getRolePermissions(roleId)
    if (res.code === 200) {
      selectedMenuIds.value = [...res.data.menuIds]
      selectedButtonIds.value = [...res.data.buttonIds]
      
      Object.keys(checkedItems).forEach(key => {
        delete checkedItems[parseInt(key)]
      })
      
      const allIds = [...res.data.menuIds, ...res.data.buttonIds]
      allIds.forEach(id => {
        checkedItems[id] = true
      })
      
      updateSelectAllState()
    }
  } catch (error) {
    console.error('加载角色权限失败:', error)
  }
}

const loadRoleMembers = async (roleId: number) => {
  try {
    const res = await getRoleMembers(roleId)
    if (res.code === 200) {
      roleMembers.value = res.data
    }
  } catch (error) {
    console.error('加载角色成员失败:', error)
  }
}

const selectRole = (role: Role) => {
  selectedRole.value = role
  loadRolePermissions(role.id)
}

const openCreateRoleModal = () => {
  isEditRole.value = false
  resetRoleForm()
  showRoleModal.value = true
}

const openEditRoleModal = () => {
  if (!selectedRole.value) return
  isEditRole.value = true
  roleForm.id = selectedRole.value.id
  roleForm.name = selectedRole.value.name
  roleForm.code = selectedRole.value.code
  roleForm.description = selectedRole.value.description
  roleForm.color = selectedRole.value.color
  showRoleModal.value = true
}

const resetRoleForm = () => {
  roleForm.id = 0
  roleForm.name = ''
  roleForm.code = ''
  roleForm.description = ''
  roleForm.color = '#667eea'
}

const handleRoleSubmit = () => {
  roleFormRef.value.validate(async (valid: boolean) => {
    if (!valid) return
    
    try {
      let res
      if (isEditRole.value) {
        res = await updateRole(roleForm.id, {
          name: roleForm.name,
          code: roleForm.code,
          description: roleForm.description,
          color: roleForm.color
        })
      } else {
        res = await createRole({
          name: roleForm.name,
          code: roleForm.code,
          description: roleForm.description,
          color: roleForm.color
        })
      }
      
      if (res.code === 200) {
        Message.success(isEditRole.value ? '角色更新成功' : '角色创建成功')
        showRoleModal.value = false
        loadRoleList()
        loadStats()
        if (isEditRole.value && selectedRole.value) {
          selectedRole.value.name = roleForm.name
          selectedRole.value.code = roleForm.code
          selectedRole.value.description = roleForm.description
          selectedRole.value.color = roleForm.color
        }
      } else {
        Message.error(res.message || '操作失败')
      }
    } catch (error) {
      Message.error('操作失败')
      console.error('角色操作失败:', error)
    }
  })
}

const openMemberModal = async () => {
  if (!selectedRole.value) return
  await loadRoleMembers(selectedRole.value.id)
  showMemberModal.value = true
}

const openAddMemberModal = async () => {
  memberSearchKeyword.value = ''
  selectedMembers.value = []
  selectAllMembers.value = false
  await searchAvailableMembers()
  showAddMemberModal.value = true
}

const searchAvailableMembers = async () => {
  try {
    const res = await getAvailableMembers({ keyword: memberSearchKeyword.value })
    if (res.code === 200) {
      availableMembers.value = res.data
    }
  } catch (error) {
    console.error('搜索可用成员失败:', error)
  }
}

const isMemberSelected = (id: number) => {
  return selectedMembers.value.some(m => m.id === id)
}

const toggleMemberSelection = (member: RoleMember, selected: boolean) => {
  if (selected) {
    if (!isMemberSelected(member.id)) {
      selectedMembers.value.push(member)
    }
  } else {
    selectedMembers.value = selectedMembers.value.filter(m => m.id !== member.id)
  }
  updateSelectAllMembersState()
}

const handleSelectAllMembers = (selected: boolean) => {
  if (selected) {
    selectedMembers.value = [...availableMembers.value]
  } else {
    selectedMembers.value = []
  }
}

const updateSelectAllMembersState = () => {
  selectAllMembers.value = availableMembers.value.length > 0 && 
    selectedMembers.value.length === availableMembers.value.length
}

const handleAddMembers = async () => {
  if (!selectedRole.value || selectedMembers.value.length === 0) return
  
  try {
    const memberIds = selectedMembers.value.map(m => m.id)
    const res = await addRoleMembers(selectedRole.value.id, memberIds)
    if (res.code === 200) {
      Message.success('添加成功')
      showAddMemberModal.value = false
      await loadRoleMembers(selectedRole.value.id)
      loadStats()
    } else {
      Message.error(res.message || '添加失败')
    }
  } catch (error) {
    Message.error('添加失败')
    console.error('添加成员失败:', error)
  }
}

const removeMember = (member: RoleMember) => {
  Modal.confirm({
    title: '移除确认',
    content: `确定要移除成员【${member.name}】吗？`,
    onOk: async () => {
      if (!selectedRole.value) return
      try {
        const res = await removeRoleMember(selectedRole.value.id, member.id)
        if (res.code === 200) {
          Message.success('移除成功')
          roleMembers.value = roleMembers.value.filter(m => m.id !== member.id)
          loadStats()
        } else {
          Message.error(res.message || '移除失败')
        }
      } catch (error) {
        Message.error('移除失败')
        console.error('移除成员失败:', error)
      }
    }
  })
}

const togglePermission = (item: Permission, selected: boolean) => {
  const childIds = getAllChildIds(item)
  
  if (selected) {
    childIds.forEach(id => {
      checkedItems[id] = true
    })
  } else {
    childIds.forEach(id => {
      delete checkedItems[id]
    })
  }
  
  syncSelectedIds()
  updateSelectAllState()
}

const syncSelectedIds = () => {
  selectedMenuIds.value = []
  selectedButtonIds.value = []
  
  const collectIds = (items: Permission[]) => {
    items.forEach(item => {
      if (checkedItems[item.id]) {
        if (item.type === 'menu') {
          selectedMenuIds.value.push(item.id)
        } else {
          selectedButtonIds.value.push(item.id)
        }
      }
      if (item.children) {
        collectIds(item.children)
      }
    })
  }
  
  collectIds(permissionTree.value)
}

const isIndeterminate = (item: Permission): boolean => {
  if (!item.children || item.children.length === 0) {
    return false
  }
  
  const childIds = item.children.map(c => c.id)
  const checkedCount = childIds.filter(id => checkedItems[id]).length
  
  return checkedCount > 0 && checkedCount < childIds.length
}

const hasMenuChildren = (item: Permission): boolean => {
  return item.children ? item.children.some(c => c.type === 'menu') : false
}

const hasButtonChildren = (item: Permission): boolean => {
  return item.children ? item.children.some(c => c.type === 'button') : false
}

const hasOnlyButtonChildren = (item: Permission): boolean => {
  if (!item.children || item.children.length === 0) {
    return false
  }
  return item.children.every(c => c.type === 'button')
}

const getChildMenuCount = (item: Permission): number => {
  if (!item.children) return 0
  
  let count = 0
  item.children.forEach(child => {
    if (child.type === 'menu') {
      count++
    }
  })
  return count
}

const getChildButtonCount = (item: Permission): number => {
  if (!item.children) return 0
  
  let count = 0
  item.children.forEach(child => {
    if (child.type === 'button') {
      count++
    } else if (child.children) {
      count += getChildButtonCount(child)
    }
  })
  return count
}

const handleSelectAll = (selected: boolean) => {
  const getAllIds = (items: Permission[]): number[] => {
    const ids: number[] = []
    items.forEach(item => {
      ids.push(item.id)
      if (item.children) {
        ids.push(...getAllIds(item.children))
      }
    })
    return ids
  }
  
  const allIds = getAllIds(permissionTree.value)
  
  if (selected) {
    allIds.forEach(id => {
      checkedItems[id] = true
    })
  } else {
    allIds.forEach(id => {
      delete checkedItems[id]
    })
  }
  
  syncSelectedIds()
}

const updateSelectAllState = () => {
  const getAllIds = (items: Permission[]): number[] => {
    const ids: number[] = []
    items.forEach(item => {
      ids.push(item.id)
      if (item.children) {
        ids.push(...getAllIds(item.children))
      }
    })
    return ids
  }
  
  const allIds = getAllIds(permissionTree.value)
  const checkedCount = allIds.filter(id => checkedItems[id]).length
  
  selectAll.value = checkedCount === allIds.length && allIds.length > 0
}

const resetPermissions = () => {
  if (selectedRole.value) {
    loadRolePermissions(selectedRole.value.id)
  }
}

const savePermissions = async () => {
  if (!selectedRole.value) return
  
  try {
    const res = await updateRolePermissions(selectedRole.value.id, {
      roleId: selectedRole.value.id,
      menuIds: [...selectedMenuIds.value],
      buttonIds: [...selectedButtonIds.value]
    })
    if (res.code === 200) {
      Message.success('权限保存成功')
    } else {
      Message.error(res.message || '保存失败')
    }
  } catch (error) {
    Message.error('保存失败')
    console.error('保存权限失败:', error)
  }
}

watch([selectedMenuIds, selectedButtonIds], () => {
  updateSelectAllState()
}, { deep: true })

onMounted(() => {
  loadStats()
  loadRoleList()
  loadPermissionTree()
})
</script>

<style scoped lang="scss">
.permission-manage {
  height: 100%;
  display: flex;
  flex-direction: column;

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
    margin-bottom: 20px;

    .stat-card {
      background: #fff;
      border-radius: 12px;
      padding: 20px;
      display: flex;
      align-items: center;
      gap: 16px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);

      .stat-icon {
        width: 48px;
        height: 48px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;

        &.roles {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }

        &.menus {
          background: linear-gradient(135deg, #4ecdc4 0%, #44a08d 100%);
        }

        &.buttons {
          background: linear-gradient(135deg, #45b7d1 0%, #2193b0 100%);
        }

        &.staff {
          background: linear-gradient(135deg, #96ceb4 0%, #56ab91 100%);
        }
      }

      .stat-content {
        .stat-value {
          font-size: 24px;
          font-weight: 700;
          color: #2c3e50;
          line-height: 1.2;
        }

        .stat-label {
          font-size: 13px;
          color: #999;
          margin-top: 4px;
        }
      }
    }
  }

  .main-container {
    flex: 1;
    display: flex;
    gap: 20px;
    min-height: 0;

    .left-panel {
      width: 280px;
      flex-shrink: 0;
      background: #fff;
      border-radius: 12px;
      display: flex;
      flex-direction: column;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);

      .panel-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 16px 20px;
        border-bottom: 1px solid #f0f0f0;

        .panel-title {
          font-size: 14px;
          font-weight: 600;
          color: #2c3e50;
        }
      }

      .role-list {
        flex: 1;
        overflow-y: auto;
        padding: 8px;

        .role-item {
          padding: 12px;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s;
          margin-bottom: 4px;

          &:hover {
            background: #f5f7fa;
          }

          &.active {
            background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
            border: 1px solid rgba(102, 126, 234, 0.3);
          }

          .role-header {
            display: flex;
            gap: 12px;
            margin-bottom: 8px;

            .role-avatar {
              width: 40px;
              height: 40px;
              border-radius: 8px;
              display: flex;
              align-items: center;
              justify-content: center;
              color: #fff;
              flex-shrink: 0;
            }

            .role-info {
              flex: 1;
              min-width: 0;

              .role-name {
                font-size: 14px;
                font-weight: 600;
                color: #2c3e50;
                margin-bottom: 2px;
              }

              .role-desc {
                font-size: 12px;
                color: #999;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
              }
            }
          }

          .role-footer {
            display: flex;
            justify-content: space-between;
            align-items: center;

            .member-count {
              font-size: 12px;
              color: #667eea;
              display: flex;
              align-items: center;
              gap: 4px;
            }
          }
        }
      }
    }

    .right-panel {
      flex: 1;
      background: #fff;
      border-radius: 12px;
      display: flex;
      flex-direction: column;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
      min-height: 0;

      &.empty-panel {
        .empty-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #999;

          p {
            margin-top: 16px;
            font-size: 14px;
          }
        }
      }

      .role-detail-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        padding: 20px;
        border-bottom: 1px solid #f0f0f0;

        .role-info-section {
          display: flex;
          gap: 16px;

          .role-avatar-large {
            width: 56px;
            height: 56px;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #fff;
            flex-shrink: 0;
          }

          .role-detail-info {
            .role-detail-name {
              font-size: 16px;
              font-weight: 600;
              color: #2c3e50;
              margin: 0 0 8px 0;
            }

            .role-tags {
              display: flex;
              gap: 8px;
              flex-wrap: wrap;
            }
          }
        }

        .role-actions {
          display: flex;
          gap: 12px;
        }
      }

      .permission-progress {
        padding: 16px 20px;
        border-bottom: 1px solid #f0f0f0;

        .progress-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;

          .progress-label {
            font-size: 13px;
            color: #666;
          }

          .progress-value {
            font-size: 13px;
            font-weight: 600;
            color: #667eea;
          }
        }

        .progress-bar {
          height: 6px;
          background: #f0f0f0;
          border-radius: 3px;
          overflow: hidden;

          .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
            border-radius: 3px;
            transition: width 0.3s;
          }
        }
      }

      .permission-section {
        flex: 1;
        overflow-y: auto;
        padding: 20px;

        .permission-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;

          .section-title {
            font-size: 14px;
            font-weight: 600;
            color: #2c3e50;
          }

          .permission-actions {
            display: flex;
            align-items: center;
            gap: 16px;
          }
        }

        .permission-tree {
          .menu-item {
            background: #fafbfc;
            border-radius: 8px;
            padding: 16px;
            margin-bottom: 12px;

            .menu-header {
              display: flex;
              justify-content: space-between;
              align-items: center;

              .menu-name {
                font-size: 14px;
                font-weight: 500;
                color: #2c3e50;
                display: flex;
                align-items: center;
                gap: 8px;
              }

              .menu-stats {
                font-size: 12px;
                color: #999;
              }
            }

            .sub-menu-list {
              margin-top: 12px;
              padding-left: 20px;

              .sub-menu-item {
                background: #fff;
                border-radius: 6px;
                padding: 12px;
                margin-bottom: 8px;
                border: 1px solid #e8eaed;

                &:last-child {
                  margin-bottom: 0;
                }

                .sub-menu-header {
                  display: flex;
                  justify-content: space-between;
                  align-items: center;

                  .sub-menu-name {
                    font-size: 13px;
                    font-weight: 500;
                    color: #2c3e50;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                  }
                }
              }
            }

            .button-list {
              margin-top: 12px;
              padding-left: 28px;
              display: flex;
              flex-wrap: wrap;
              gap: 12px;

              :deep(.ivu-checkbox-wrapper) {
                margin-right: 0;
              }
            }
          }
        }
      }

      .permission-footer {
        padding: 16px 20px;
        border-top: 1px solid #f0f0f0;
        display: flex;
        justify-content: space-between;
        align-items: center;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border-bottom-left-radius: 12px;
        border-bottom-right-radius: 12px;

        .footer-tip {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          color: rgba(255, 255, 255, 0.9);
        }

        .footer-actions {
          display: flex;
          gap: 12px;
        }
      }
    }
  }

  .form-tip {
    margin-top: 16px;
    padding: 12px;
    background: #e6f7ff;
    border-radius: 6px;
    display: flex;
    align-items: flex-start;
    gap: 8px;
    color: #2d8cf0;
    font-size: 13px;

    .tip-text {
      color: #2d8cf0;
    }
  }

  .color-picker-wrapper {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;

    .color-option {
      width: 32px;
      height: 32px;
      border-radius: 6px;
      cursor: pointer;
      border: 2px solid transparent;
      transition: all 0.2s;

      &:hover {
        transform: scale(1.1);
      }

      &.active {
        border-color: #2c3e50;
        box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.2);
      }
    }
  }

  .member-modal-content {
    .member-modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      padding-bottom: 16px;
      border-bottom: 1px solid #f0f0f0;

      .modal-subtitle {
        margin: 0;
        font-size: 16px;
        font-weight: 600;
        color: #2c3e50;
      }
    }

    .member-list-section {
      border: 1px solid #e8eaed;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);

      .member-list-header {
        display: grid;
        grid-template-columns: 60px 1fr 1fr 100px 120px;
        padding: 14px 20px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        font-size: 13px;
        font-weight: 600;
        color: #fff;
        align-items: center;

        div {
          text-align: left;
        }

        .col-action {
          text-align: center;
        }
      }

      .member-list-item {
        display: grid;
        grid-template-columns: 60px 1fr 1fr 100px 120px;
        padding: 16px 20px;
        align-items: center;
        border-bottom: 1px solid #f0f0f0;
        transition: all 0.2s;

        &:last-child {
          border-bottom: none;
        }

        &:hover {
          background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%);
        }

        .col-name,
        .col-phone {
          font-size: 14px;
          color: #2c3e50;
          font-weight: 500;
        }

        .col-action {
          text-align: center;

          .remove-btn {
            color: #ed4014;
            padding: 6px 12px;
            border-radius: 6px;
            transition: all 0.2s;
            font-size: 13px;

            &:hover {
              color: #fff;
              background: #ed4014;
            }
          }
        }
      }

      .empty-members {
        padding: 60px 20px;
        text-align: center;
        color: #999;

        .Icon {
          font-size: 48px;
          margin-bottom: 16px;
          color: #ccc;
        }

        p {
          font-size: 14px;
          margin: 0;
        }
      }
    }
  }

  .add-member-content {
    .search-section {
      display: flex;
      gap: 12px;
      margin-bottom: 20px;
      padding: 16px;
      background: #fafbfc;
      border-radius: 12px;
      border: 1px solid #e8eaed;
    }

    .available-members-list {
      max-height: 350px;
      overflow-y: auto;
      border: 1px solid #e8eaed;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);

      .list-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 14px 20px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border-bottom: none;
        border-top-left-radius: 12px;
        border-top-right-radius: 12px;

        .selected-count {
          font-size: 13px;
          color: #fff;
          font-weight: 500;
        }

        :deep(.ivu-checkbox-wrapper) {
          color: #fff;
        }
      }

      .member-option {
        padding: 14px 20px;
        border-bottom: 1px solid #f0f0f0;
        transition: all 0.2s;

        &:last-child {
          border-bottom: none;
        }

        &:hover {
          background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%);
        }

        .member-info {
          display: flex;
          align-items: center;
          gap: 12px;

          .member-detail {
            display: flex;
            flex-direction: column;
            gap: 2px;

            .member-name {
              font-size: 14px;
              font-weight: 600;
              color: #2c3e50;
            }

            .member-phone {
              font-size: 12px;
              color: #999;
            }
          }
        }
      }
    }
  }
}
</style>
