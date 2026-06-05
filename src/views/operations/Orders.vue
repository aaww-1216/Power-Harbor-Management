<template>
  <div class="order-management">
    <!-- 搜索卡片 -->
    <el-card class="search-card">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-input v-model="searchParams.orderNo" placeholder="请输入订单号" clearable />
        </el-col>
        <el-col :span="6">
          <el-select v-model="searchParams.status" placeholder="订单状态" clearable>
            <el-option :value="undefined" label="全部" />
            <el-option :value="2" label="进行中" />
            <el-option :value="3" label="已完成" />
            <el-option :value="4" label="异常" />
          </el-select>
        </el-col>
        <el-col :span="6">
          <el-input v-model="searchParams.equipmentNo" placeholder="设备编号" clearable />
        </el-col>
        <el-col :span="6">
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-col>
        <el-col :span="6" class="mt-20">
          <el-input v-model="searchParams.siteName" placeholder="请输入站点名称" clearable />
        </el-col>
        <el-col :span="6" class="mt-20">
          <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              value-format="YYYY-MM-DD"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              @change="handleDateChange" />
        </el-col>
      </el-row>
    </el-card>

    <!-- 操作卡片 -->
    <el-card class="mt-20">
      <el-button
          type="danger"
          :disabled="selectedOrders.length === 0"
          @click="handleBatchDelete">
        批量删除
      </el-button>
      <el-button
          type="primary"
          :disabled="selectedOrders.length === 0"
          icon="Download"
          @click="exportToExcel">
        导出订单数据到Excel
      </el-button>
    </el-card>

    <!-- 表格卡片 -->
    <el-card class="mt-20">
      <el-table
          :data="orderList"
          v-loading="loading"
          @selection-change="handleSelectionChange"
          border>
        <el-table-column type="selection" width="55" />
        <el-table-column type="index" label="序号" width="80" />
        <el-table-column prop="orderNo" label="订单号" min-width="180" />
        <el-table-column prop="equipmentNo" label="设备编号" min-width="140" />
        <el-table-column prop="orderDate" label="订单日期" width="120" />
        <el-table-column prop="startTime" label="开始时间" width="100" />
        <el-table-column prop="endTime" label="结束时间" width="100" />
        <el-table-column prop="amount" label="金额(元)" width="100" />
        <el-table-column prop="payMethod" label="支付方式" width="100" />
        <el-table-column prop="status" label="订单状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleViewDetail(row.orderNo)">
              详情
            </el-button>
            <el-button type="danger" size="small" @click="handleSingleDelete(row.orderNo)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页组件 -->
      <el-pagination
          class="pagination"
          v-model:current-page="pagination.pageNum"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :background="true"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange" />
    </el-card>

    <!-- 详情弹窗 -->
    <el-dialog v-model="detailVisible" title="订单详情" width="600px">
      <el-descriptions :column="2" border v-if="currentDetail">
        <el-descriptions-item label="订单号">{{ currentDetail.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="设备编号">{{ currentDetail.equipmentNo }}</el-descriptions-item>
        <el-descriptions-item label="订单日期">{{ currentDetail.orderDate }}</el-descriptions-item>
        <el-descriptions-item label="站点名称">{{ currentDetail.siteName }}</el-descriptions-item>
        <el-descriptions-item label="开始时间">{{ currentDetail.startTime }}</el-descriptions-item>
        <el-descriptions-item label="结束时间">{{ currentDetail.endTime }}</el-descriptions-item>
        <el-descriptions-item label="订单金额">{{ currentDetail.amount }} 元</el-descriptions-item>
        <el-descriptions-item label="支付方式">{{ currentDetail.payMethod }}</el-descriptions-item>
        <el-descriptions-item label="订单状态">
          <el-tag :type="getStatusType(currentDetail.status)">
            {{ getStatusText(currentDetail.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="充电量">约 {{ Math.round(currentDetail.amount * 0.8) }} 度</el-descriptions-item>
        <el-descriptions-item label="服务费">{{ (currentDetail.amount * 0.1).toFixed(2) }} 元</el-descriptions-item>
        <el-descriptions-item label="停车费">{{ (currentDetail.amount * 0.05).toFixed(2) }} 元</el-descriptions-item>
        <el-descriptions-item label="电费">{{ (currentDetail.amount * 0.85).toFixed(2) }} 元</el-descriptions-item>
        <el-descriptions-item label="收费信息" :span="2">电费+服务费+停车费，高峰时段费用2.3元/度，停车费2元/小时</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">无</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// ==================== 类型定义 ====================
interface OrderItem {
  orderNo: string
  equipmentNo: string
  orderDate: string
  startTime: string
  endTime: string
  amount: number
  payMethod: string
  status: 2 | 3 | 4
  siteName: string
}

interface SearchParams {
  orderNo: string
  status: number | undefined
  equipmentNo: string
  siteName: string
  startDate: string
  endDate: string
}

// ==================== 状态定义 ====================
const loading = ref(false)
const orderList = ref<OrderItem[]>([])
const selectedOrders = ref<OrderItem[]>([])
const total = ref(0)
const dateRange = ref<[string, string] | null>(null)
const detailVisible = ref(false)
const currentDetail = ref<OrderItem | null>(null)

const pagination = reactive({
  pageNum: 1,
  pageSize: 10
})

const searchParams = ref<SearchParams>({
  orderNo: '',
  status: undefined,
  equipmentNo: '',
  siteName: '',
  startDate: '',
  endDate: ''
})

// ==================== 模拟数据 ====================
const allMockOrders: OrderItem[] = (() => {
  const orders: OrderItem[] = []
  const payMethods = ['微信支付', '支付宝', '银联卡', '余额']
  const sites = ['北京西单充电站', '上海浦东充电站', '广州天河充电站', '深圳南山充电站', '杭州西湖充电站']

  for (let i = 1; i <= 87; i++) {
    const orderDate = new Date(2025, 4, (i % 28) + 1)
    const startHour = 6 + (i % 14)
    const endHour = startHour + (i % 4) + 1

    orders.push({
      orderNo: `ORD${String(i).padStart(6, '0')}`,
      equipmentNo: `EQ${String(1000 + i).slice(1)}`,
      orderDate: `${orderDate.getFullYear()}-${String(orderDate.getMonth() + 1).padStart(2, '0')}-${String(orderDate.getDate()).padStart(2, '0')}`,
      startTime: `${String(startHour).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}:00`,
      endTime: `${String(endHour).padStart(2, '0')}:${String((i * 17) % 60).padStart(2, '0')}:00`,
      amount: +(Math.random() * 200 + 15).toFixed(2),
      payMethod: payMethods[i % payMethods.length],
      status: [2, 3, 3, 3, 4][i % 5] as 2 | 3 | 4,
      siteName: sites[i % sites.length]
    })
  }
  return orders
})()

// 获取过滤后的数据
const getFilteredOrders = () => {
  return allMockOrders.filter(order => {
    if (searchParams.value.orderNo && !order.orderNo.includes(searchParams.value.orderNo)) return false
    if (searchParams.value.status !== undefined && order.status !== searchParams.value.status) return false
    if (searchParams.value.equipmentNo && !order.equipmentNo.includes(searchParams.value.equipmentNo)) return false
    if (searchParams.value.siteName && !order.siteName.includes(searchParams.value.siteName)) return false
    if (searchParams.value.startDate && order.orderDate < searchParams.value.startDate) return false
    if (searchParams.value.endDate && order.orderDate > searchParams.value.endDate) return false
    return true
  })
}

// 加载数据（模拟接口）
const loadData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 300))
    const filtered = getFilteredOrders()
    total.value = filtered.length
    const start = (pagination.pageNum - 1) * pagination.pageSize
    const end = start + pagination.pageSize
    orderList.value = filtered.slice(start, end)
  } finally {
    loading.value = false
  }
}

// ==================== 事件处理 ====================
const handleSearch = () => {
  pagination.pageNum = 1
  loadData()
}

const handleReset = () => {
  searchParams.value = {
    orderNo: '',
    status: undefined,
    equipmentNo: '',
    siteName: '',
    startDate: '',
    endDate: ''
  }
  dateRange.value = null
  pagination.pageNum = 1
  loadData()
}

const handleDateChange = (val: [string, string] | null) => {
  if (val) {
    searchParams.value.startDate = val[0]
    searchParams.value.endDate = val[1]
  } else {
    searchParams.value.startDate = ''
    searchParams.value.endDate = ''
  }
  pagination.pageNum = 1
  loadData()
}

const handleSelectionChange = (selection: OrderItem[]) => {
  selectedOrders.value = selection
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  loadData()
}

const handleCurrentChange = (page: number) => {
  pagination.pageNum = page
  loadData()
}

// 单条删除
const handleSingleDelete = async (orderNo: string) => {
  try {
    await ElMessageBox.confirm('确认删除该订单吗？删除后不可恢复。', '提示', {
      confirmButtonText: '确认删除',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const index = allMockOrders.findIndex(o => o.orderNo === orderNo)
    if (index !== -1) {
      allMockOrders.splice(index, 1)
    }
    ElMessage.success('删除成功')
    loadData()
  } catch {
    // 取消删除
  }
}

// 批量删除
const handleBatchDelete = async () => {
  const orderNos = selectedOrders.value.map(item => item.orderNo)
  try {
    await ElMessageBox.confirm(`确认删除选中的 ${orderNos.length} 条订单吗？删除后不可恢复。`, '提示', {
      confirmButtonText: '确认删除',
      cancelButtonText: '取消',
      type: 'warning'
    })

    for (let i = allMockOrders.length - 1; i >= 0; i--) {
      if (orderNos.includes(allMockOrders[i].orderNo)) {
        allMockOrders.splice(i, 1)
      }
    }
    ElMessage.success(`成功删除 ${orderNos.length} 条订单`)
    selectedOrders.value = []
    pagination.pageNum = 1
    loadData()
  } catch {
    // 取消删除
  }
}

// 导出Excel（使用原生Blob方式，无需xlsx库）
const exportToExcel = () => {
  const exportData = selectedOrders.value.map(item => ({
    '订单号': item.orderNo,
    '设备编号': item.equipmentNo,
    '订单日期': item.orderDate,
    '开始时间': item.startTime,
    '结束时间': item.endTime,
    '金额(元)': item.amount,
    '支付方式': item.payMethod,
    '订单状态': getStatusText(item.status),
    '站点名称': item.siteName
  }))

  // 将数据转换为CSV格式
  const headers = Object.keys(exportData[0] || {})
  const csvRows = []
  csvRows.push(headers.join(','))

  for (const row of exportData) {
    const values = headers.map(header => {
      const val = row[header as keyof typeof row]
      return `"${String(val).replace(/"/g, '""')}"`
    })
    csvRows.push(values.join(','))
  }

  const csvString = csvRows.join('\n')
  const blob = new Blob(['\uFEFF' + csvString], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.href = url
  link.setAttribute('download', `订单数据_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)

  ElMessage.success('导出成功')
}

// 查看详情
const handleViewDetail = (orderNo: string) => {
  const order = allMockOrders.find(o => o.orderNo === orderNo)
  if (order) {
    currentDetail.value = order
    detailVisible.value = true
  }
}

// ==================== 辅助方法 ====================
const getStatusType = (status: number) => {
  const map: Record<number, string> = { 2: 'success', 3: 'primary', 4: 'danger' }
  return map[status] || 'info'
}

const getStatusText = (status: number) => {
  const map: Record<number, string> = { 2: '进行中', 3: '已完成', 4: '异常' }
  return map[status] || '未知'
}

// ==================== 生命周期 ====================
onMounted(() => {
  loadData()
})
</script>

<style scoped>
.order-management {
  padding: 20px;
}

.mt-20 {
  margin-top: 20px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.search-card :deep(.el-card__body) {
  padding-bottom: 10px;
}
</style>