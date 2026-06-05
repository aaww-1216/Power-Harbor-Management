<template>
  <div class="system-settings-container">
    <el-card>
      <el-row :gutter="20">
        <el-col :span="6">
          <el-input v-model="searchParams.name" placeholder="请输入姓名" clearable />
        </el-col>
        <el-col :span="6">
          <el-select placeholder="请选择部门" v-model="searchParams.department" clearable>
            <el-option label="全部" value=""></el-option>
            <el-option label="总裁办" value="总裁办"></el-option>
            <el-option label="技术部" value="技术部"></el-option>
            <el-option label="市场部" value="市场部"></el-option>
            <el-option label="维修部" value="维修部"></el-option>
            <el-option label="运营部" value="运营部"></el-option>
            <el-option label="客服部" value="客服部"></el-option>
          </el-select>
        </el-col>
        <el-col :span="6">
          <el-button type="primary" @click="loadData">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-col>
      </el-row>
    </el-card>

    <el-card class="mt">
      <el-table :data="displayList" v-loading="loading" class="mt">
        <el-table-column type="index" label="序号" width="80" />
        <el-table-column prop="account" label="账号" />
        <el-table-column prop="name" label="姓名" />
        <el-table-column prop="phone" label="电话" />
        <el-table-column prop="idNo" label="身份证号" />
        <el-table-column prop="position" label="职位">
          <template #default="scope">
            <el-tag>{{ scope.row.position }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="department" label="部门" />
        <el-table-column prop="pageAuthority" label="页面权限">
          <template #default="scope">
            <el-tag type="success">{{ scope.row.pageAuthority }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="btnAuthority" label="按钮权限">
          <template #default="scope">
            <el-tag type="info">{{ scope.row.btnAuthority }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="opera" label="操作" width="280" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click="settingAuth(scope.row)">
              权限设置
            </el-button>
            <el-button type="danger" size="small" @click="handleDelete(scope.row)">
              删除
            </el-button>
            <el-button type="warning" size="small" @click="handleDisable(scope.row)">
              禁用
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
          class="fr mt mb"
          v-model:current-page="pageInfo.page"
          v-model:page-size="pageInfo.pageSize"
          :page-sizes="[10, 20, 30, 40]"
          :background="true"
          layout="total, sizes, prev, pager, next, jumper"
          :total="totals"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
      />
    </el-card>

    <!-- 权限设置弹窗 -->
    <el-dialog
        :model-value="visible"
        title="权限设置"
        width="600px"
        @close="handleClose"
    >
      <el-card>
        <template #header>
          <div class="card-header">
            <span>页面权限</span>
            <span class="auth-tip">（勾选表示允许访问该页面）</span>
          </div>
        </template>
        <el-tree
            ref="treeRef"
            style="max-width: 600px"
            node-key="url"
            show-checkbox
            :data="treeData"
            :check-on-click-node="true"
            :default-checked-keys="checkedKeys"
        />
      </el-card>

      <el-card class="mt">
        <template #header>
          <div class="card-header">
            <span>按钮权限</span>
            <span class="auth-tip">（勾选表示允许使用该功能）</span>
          </div>
        </template>
        <el-checkbox-group v-model="btnAuthSelected" class="mt">
          <el-checkbox label="全部" value="all" />
          <el-checkbox label="添加" value="add" />
          <el-checkbox label="编辑" value="edit" />
          <el-checkbox label="删除" value="delete" />
        </el-checkbox-group>
      </el-card>

      <template #footer>
                <span class="dialog-footer">
                    <el-button @click="visible = false">取消</el-button>
                    <el-button type="primary" @click="handleConfirm">确认</el-button>
                </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// ==================== 静态数据 ====================
// 页面权限菜单数据（所有菜单）
const fullMenuList = [
  {
    name: "数据看板",
    url: "/dashboard",
    icon: "DataLine"
  },
  {
    name: "充电站管理",
    url: "/chargingstation",
    icon: "Lightning",
    children: [
      { name: "充电站监控", url: "/chargingstation/monitor", icon: "VideoCamera" },
      { name: "营收统计", url: "/chargingstation/revenue", icon: "DataAnalysis" },
      { name: "充电桩管理", url: "/chargingstation/fault", icon: "Warning" }
    ]
  },
  {
    name: "电子地图",
    url: "/map",
    icon: "MapLocation"
  },
  {
    name: "运营管理",
    url: "/operations",
    icon: "Files",
    children: [
      { name: "订单管理", url: "/operations/orders", icon: "DocumentCopy" },
      { name: "订单详情", url: "/operations/detail", icon: "Share" },
      { name: "计费管理", url: "/operations/total", icon: "Money" }
    ]
  },
  {
    name: "报警管理",
    url: "/alarm",
    icon: "Phone"
  },
  {
    name: "会员卡管理",
    url: "/equipment",
    icon: "Magnet"
  },
  {
    name: "招商管理",
    url: "/document",
    icon: "Document"
  },
  {
    name: "系统设置",
    url: "/system",
    icon: "Setting"
  },
  {
    name: "个人中心",
    url: "/personal",
    icon: "User"
  }
]

// 静态用户数据
const staticUserList = [
  { name: "张明", account: "zhangming", phone: "13812345678", idNo: "11010119900307663X", position: "技术经理", department: "技术部", pageAuthority: "admin", btnAuthority: "all" },
  { name: "李芳", account: "lifang", phone: "13923456789", idNo: "310101198505124567", position: "运营经理", department: "运营部", pageAuthority: "manager", btnAuthority: "all" },
  { name: "王伟", account: "wangwei", phone: "13734567890", idNo: "440301199102034567", position: "客服专员", department: "客服部", pageAuthority: "user", btnAuthority: "add" },
  { name: "赵丽", account: "zhaoli", phone: "13645678901", idNo: "510101199303150123", position: "市场经理", department: "市场部", pageAuthority: "admin", btnAuthority: "all" },
  { name: "陈强", account: "chenqiang", phone: "13556789012", idNo: "120101198701234567", position: "维修工程师", department: "维修部", pageAuthority: "manager", btnAuthority: "edit" },
  { name: "孙梅", account: "sunmei", phone: "13467890123", idNo: "350201199405156789", position: "人事专员", department: "总裁办", pageAuthority: "user", btnAuthority: "add" },
  { name: "周涛", account: "zhoutao", phone: "13378901234", idNo: "420106198608204567", position: "技术工程师", department: "技术部", pageAuthority: "user", btnAuthority: "add" },
  { name: "吴迪", account: "wudi", phone: "13289012345", idNo: "320105199112309876", position: "客服经理", department: "客服部", pageAuthority: "manager", btnAuthority: "edit" },
  { name: "郑爽", account: "zhengshuang", phone: "13190123456", idNo: "210103199309184321", position: "运营专员", department: "运营部", pageAuthority: "user", btnAuthority: "add" },
  { name: "林晨", account: "linchen", phone: "13001234567", idNo: "330106199507153219", position: "市场专员", department: "市场部", pageAuthority: "user", btnAuthority: "add" }
]

// 按钮权限映射
const btnAuthMap: Record<string, string[]> = {
  admin: ['all', 'add', 'edit', 'delete'],
  manager: ['add', 'edit'],
  user: ['add']
}

// 页面权限映射对应的菜单列表
const pageAuthMap: Record<string, any[]> = {
  admin: fullMenuList,
  manager: [
    { name: "数据看板", url: "/dashboard", icon: "DataLine" },
    { name: "充电站管理", url: "/chargingstation", icon: "Lightning", children: [
        { name: "充电站监控", url: "/chargingstation/monitor", icon: "VideoCamera" },
        { name: "营收统计", url: "/chargingstation/revenue", icon: "DataAnalysis" },
        { name: "充电桩管理", url: "/chargingstation/fault", icon: "Warning" }
      ] },
    { name: "电子地图", url: "/map", icon: "MapLocation" },
    { name: "运营管理", url: "/operations", icon: "Files", children: [
        { name: "订单管理", url: "/operations/orders", icon: "DocumentCopy" },
        { name: "订单详情", url: "/operations/detail", icon: "Share" },
        { name: "计费管理", url: "/operations/total", icon: "Money" }
      ] },
    { name: "报警管理", url: "/alarm", icon: "Phone" },
    { name: "会员卡管理", url: "/equipment", icon: "Magnet" },
    { name: "个人中心", url: "/personal", icon: "User" }
  ],
  user: [
    { name: "数据看板", url: "/dashboard", icon: "DataLine" },
    { name: "充电站管理", url: "/chargingstation", icon: "Lightning", children: [
        { name: "充电站监控", url: "/chargingstation/monitor", icon: "VideoCamera" },
        { name: "充电桩管理", url: "/chargingstation/fault", icon: "Warning" }
      ] },
    { name: "电子地图", url: "/map", icon: "MapLocation" },
    { name: "报警管理", url: "/alarm", icon: "Phone" },
    { name: "会员卡管理", url: "/equipment", icon: "Magnet" },
    { name: "个人中心", url: "/personal", icon: "User" }
  ]
}

// ==================== 数据状态 ====================
const loading = ref(false)
const searchParams = ref({
  name: "",
  department: ""
})
const pageInfo = ref({
  page: 1,
  pageSize: 10
})

// 用户列表数据
const userList = ref([...staticUserList])

// 过滤后的数据
const filteredList = computed(() => {
  let list = [...userList.value]
  if (searchParams.value.name) {
    list = list.filter(item => item.name.includes(searchParams.value.name))
  }
  if (searchParams.value.department) {
    list = list.filter(item => item.department === searchParams.value.department)
  }
  return list
})

// 分页显示的数据
const displayList = computed(() => {
  const start = (pageInfo.value.page - 1) * pageInfo.value.pageSize
  const end = start + pageInfo.value.pageSize
  return filteredList.value.slice(start, end)
})

const totals = computed(() => filteredList.value.length)

// ==================== 弹窗相关 ====================
const visible = ref(false)
const currentUser = ref<any>(null)
const treeRef = ref()
const checkedKeys = ref<string[]>([])
const btnAuthSelected = ref<string[]>([])

// 树形数据（转换后的菜单）
const treeData = computed(() => transformData(fullMenuList))

// 转换菜单数据为树组件格式
function transformData(nodes: any[]): any[] {
  return nodes.map(node => {
    const newNode: any = {
      label: node.name,
      url: node.url
    }
    if (node.children) {
      newNode.children = transformData(node.children)
    }
    return newNode
  })
}

// 收集菜单中的所有URL（扁平化）
function collectUrls(tree: any[]): string[] {
  const urls: string[] = []
  function traverse(node: any) {
    if (node.url && !node.children) {
      urls.push(node.url)
    }
    if (node.children) {
      node.children.forEach((child: any) => traverse(child))
    }
  }
  tree.forEach(node => traverse(node))
  return urls
}

// 根据页面权限获取菜单URL列表
function getMenuUrlsByAuth(pageAuthority: string): string[] {
  const menuList = pageAuthMap[pageAuthority] || []
  return collectUrls(menuList)
}

// ==================== 事件处理 ====================
const loadData = () => {
  loading.value = true
  // 模拟加载数据
  setTimeout(() => {
    loading.value = false
  }, 300)
}

const resetSearch = () => {
  searchParams.value = { name: "", department: "" }
  pageInfo.value.page = 1
  loadData()
}

const handleSizeChange = (val: number) => {
  pageInfo.value.pageSize = val
  pageInfo.value.page = 1
}

const handleCurrentChange = (val: number) => {
  pageInfo.value.page = val
}

// 权限设置
const settingAuth = (row: any) => {
  currentUser.value = row

  // 根据当前用户的页面权限获取对应的菜单URL
  const pageUrls = getMenuUrlsByAuth(row.pageAuthority)
  checkedKeys.value = pageUrls

  // 获取按钮权限
  btnAuthSelected.value = [...(btnAuthMap[row.btnAuthority] || [])]

  visible.value = true
}

// 提交权限设置
const handleConfirm = () => {
  const selectedPageKeys = treeRef.value?.getCheckedKeys() || []
  const selectedBtnKeys = btnAuthSelected.value

  // 根据选中的URL判断页面权限类型
  let pageAuthority = 'user'
  const adminUrls = getMenuUrlsByAuth('admin')
  const managerUrls = getMenuUrlsByAuth('manager')

  // 判断选中的菜单与哪个权限的菜单匹配度最高
  if (selectedPageKeys.length === adminUrls.length && selectedPageKeys.every(k => adminUrls.includes(k))) {
    pageAuthority = 'admin'
  } else if (selectedPageKeys.length === managerUrls.length && selectedPageKeys.every(k => managerUrls.includes(k))) {
    pageAuthority = 'manager'
  } else {
    pageAuthority = 'user'
  }

  // 判断按钮权限类型
  let btnAuthority = 'user'
  if (selectedBtnKeys.includes('all') && selectedBtnKeys.includes('add') && selectedBtnKeys.includes('edit') && selectedBtnKeys.includes('delete')) {
    btnAuthority = 'admin'
  } else if (selectedBtnKeys.includes('add') && selectedBtnKeys.includes('edit')) {
    btnAuthority = 'manager'
  } else if (selectedBtnKeys.includes('add')) {
    btnAuthority = 'user'
  }

  // 更新用户数据
  if (currentUser.value) {
    const index = userList.value.findIndex(u => u.account === currentUser.value.account)
    if (index !== -1) {
      userList.value[index] = {
        ...userList.value[index],
        pageAuthority,
        btnAuthority
      }
    }
  }

  ElMessage.success('权限设置成功')
  visible.value = false
  loadData()
}

const handleClose = () => {
  visible.value = false
  currentUser.value = null
}

// 删除用户
const handleDelete = (row: any) => {
  ElMessageBox.confirm(`确定要删除用户"${row.name}"吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = userList.value.findIndex(u => u.account === row.account)
    if (index !== -1) {
      userList.value.splice(index, 1)
    }
    ElMessage.success('删除成功')
    loadData()
  }).catch(() => {})
}

// 禁用/启用用户
const handleDisable = (row: any) => {
  ElMessageBox.confirm(`确定要${row.disabled ? '启用' : '禁用'}用户"${row.name}"吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = userList.value.findIndex(u => u.account === row.account)
    if (index !== -1) {
      userList.value[index] = {
        ...userList.value[index],
        disabled: !userList.value[index].disabled
      }
    }
    ElMessage.success(row.disabled ? '已启用' : '已禁用')
    loadData()
  }).catch(() => {})
}
</script>

<style scoped>
.system-settings-container {
  padding: 20px;
}

.mt {
  margin-top: 20px;
}

.mb {
  margin-bottom: 20px;
}

.fr {
  float: right;
}

.card-header {
  font-weight: 600;
  font-size: 16px;
}

.auth-tip {
  font-size: 12px;
  color: #909399;
  font-weight: normal;
  margin-left: 10px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

:deep(.el-table) {
  font-size: 13px;
}

:deep(.el-card__body) {
  padding: 20px;
}
</style>