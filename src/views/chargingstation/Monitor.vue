<script setup lang="ts">

</script>

<template>
  <!-- 查询区域 -->
  <el-card>
    <el-row :gutter="20">
      <el-col :span="6">
        <el-input v-model="formParams.input" placeholder="请输入站点名称、id">
          <template #append>
            <el-select v-model="select" style="width: 115px">
              <el-option label="按名称查询" value="name" />
              <el-option label="按ID查询" value="id" />
            </el-select>
          </template>
        </el-input>
      </el-col>
      <el-col :span="6">
        <el-select v-model="formParams.status" placeholder="充电站状态">
          <el-option :value="1" label="全部"></el-option>
          <el-option :value="2" label="使用中"></el-option>
          <el-option :value="3" label="空闲中"></el-option>
          <el-option :value="4" label="维护中"></el-option>
          <el-option :value="5" label="待维修"></el-option>
        </el-select>
      </el-col>
      <el-col :span="6">
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </el-col>
    </el-row>
  </el-card>

  <!-- 统计区域 -->
  <el-card class="mt">
    <el-row>
      <el-col :span="6">
        <el-statistic title="累计充电量(度)" :value="statistics.totalPower" />
      </el-col>
      <el-col :span="6">
        <el-statistic title="累计充电次数(次)" :value="statistics.totalCount"></el-statistic>
      </el-col>
      <el-col :span="6">
        <el-statistic title="服务区域(个)" :value="statistics.serviceArea" />
      </el-col>
      <el-col :span="6">
        <el-statistic title="累计效益(元)" :value="statistics.totalRevenue"></el-statistic>
      </el-col>
    </el-row>
  </el-card>

  <!-- 操作区域 -->
  <el-card class="mt">
    <el-button type="primary" @click="handleAdd">
      <el-icon style="margin-right: 5px">
        <Plus />
      </el-icon>
      新增充电站
    </el-button>
  </el-card>

  <!-- 表格区域 -->
  <el-card class="mt">
    <el-table :data="tableData" style="width: 100%" v-loading="loading">
      <el-table-column type="index" width="60" label="序号" />
      <el-table-column prop="name" label="站点名称" width="200" />
      <el-table-column prop="id" label="站点id" />
      <el-table-column prop="city" label="所属城市" />
      <el-table-column prop="fast" label="快充数" />
      <el-table-column prop="slow" label="慢充数" />
      <el-table-column prop="status" label="状态">
        <template #default="scope">
          <el-tag v-if="scope.row.status == 2" type="primary">使用中</el-tag>
          <el-tag v-else-if="scope.row.status == 3" type="success">空闲中</el-tag>
          <el-tag v-else-if="scope.row.status == 4" type="warning">维护中</el-tag>
          <el-tag v-else-if="scope.row.status == 5" type="danger">待维修</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="now" label="正在充电" />
      <el-table-column prop="fault" label="故障数" />
      <el-table-column prop="person" label="站点负责人" />
      <el-table-column prop="tel" label="负责人电话" />
      <el-table-column label="操作" width="200">
        <template #default="scope">
          <el-button type="primary" size="small" @click="handleEdit(scope.row)">编辑</el-button>
          <el-popconfirm title="确定要删除吗" @confirm="handleDelete(scope.row)">
            <template #reference>
              <el-button type="danger" size="small">删除</el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页区域 -->
    <el-pagination
        class="fr mt mb"
        v-model:current-page="pageInfo.page"
        v-model:page-size="pageInfo.pageSize"
        :page-sizes="[10, 20, 30, 40]"
        :background="true"
        layout="total, sizes, prev, pager, next, jumper"
        :total="totals"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange" />
  </el-card>

  <!-- 新增/编辑弹窗 -->
  <el-dialog
      :title="dialogTitle"
      v-model="dialogVisible"
      width="600px"
      @close="handleDialogClose"
  >
    <el-form :model="formData" :rules="formRules" ref="formRef" label-width="120px">
      <el-form-item label="站点名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入站点名称" />
      </el-form-item>
      <el-form-item label="站点ID" prop="id">
        <el-input v-model="formData.id" placeholder="请输入站点ID" :disabled="dialogTitle === '编辑充电站'" />
      </el-form-item>
      <el-form-item label="所属城市" prop="city">
        <el-input v-model="formData.city" placeholder="请输入所属城市" />
      </el-form-item>
      <el-form-item label="快充数" prop="fast">
        <el-input-number v-model="formData.fast" :min="0" :max="200" />
      </el-form-item>
      <el-form-item label="慢充数" prop="slow">
        <el-input-number v-model="formData.slow" :min="0" :max="200" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="formData.status" placeholder="请选择状态">
          <el-option label="使用中" :value="2" />
          <el-option label="空闲中" :value="3" />
          <el-option label="维护中" :value="4" />
          <el-option label="待维修" :value="5" />
        </el-select>
      </el-form-item>
      <el-form-item label="正在充电" prop="now">
        <el-input-number v-model="formData.now" :min="0" />
      </el-form-item>
      <el-form-item label="故障数" prop="fault">
        <el-input-number v-model="formData.fault" :min="0" />
      </el-form-item>
      <el-form-item label="站点负责人" prop="person">
        <el-input v-model="formData.person" placeholder="请输入负责人姓名" />
      </el-form-item>
      <el-form-item label="负责人电话" prop="tel">
        <el-input v-model="formData.tel" placeholder="请输入联系电话" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="handleSubmit">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

// ============ Mock 静态数据 ============
const originalChargingStation = [
  {
    name: "北京西单充电站",
    id: "VXZ10001",
    city: "北京",
    fast: 95,
    slow: 40,
    status: 3,
    now: 10,
    fault: 1,
    person: "张伟",
    tel: 17876554801
  },
  {
    name: "上海陆家嘴充电站",
    id: "VXZ10002",
    city: "上海",
    fast: 90,
    slow: 35,
    status: 2,
    now: 20,
    fault: 2,
    person: "李娜",
    tel: 17876554802
  },
  {
    name: "广州花城广场充电站",
    id: "VXZ10003",
    city: "广州",
    fast: 85,
    slow: 38,
    status: 2,
    now: 5,
    fault: 0,
    person: "王强",
    tel: 17876554803
  },
  {
    name: "深圳大梅沙充电站",
    id: "VXZ10004",
    city: "深圳",
    fast: 80,
    slow: 30,
    status: 3,
    now: 15,
    fault: 1,
    person: "赵敏",
    tel: 17876554804
  },
  {
    name: "成都天府广场充电站",
    id: "VXZ10005",
    city: "成都",
    fast: 88,
    slow: 37,
    status: 5,
    now: 12,
    fault: 2,
    person: "李晓华",
    tel: 17876554805
  },
  {
    name: "西安钟楼充电站",
    id: "VXZ10006",
    city: "西安",
    fast: 82,
    slow: 33,
    status: 4,
    now: 8,
    fault: 0,
    person: "刘伟",
    tel: 17876554806
  },
  {
    name: "杭州西湖充电站",
    id: "VXZ10007",
    city: "杭州",
    fast: 75,
    slow: 29,
    status: 3,
    now: 18,
    fault: 3,
    person: "陈芳",
    tel: 17876554807
  },
  {
    name: "南京夫子庙充电站",
    id: "VXZ10008",
    city: "南京",
    fast: 89,
    slow: 40,
    status: 2,
    now: 22,
    fault: 1,
    person: "黄伟",
    tel: 17876554808
  },
  {
    name: "天津意大利风情区充电站",
    id: "VXZ10009",
    city: "天津",
    fast: 87,
    slow: 36,
    status: 2,
    now: 6,
    fault: 0,
    person: "吴敏",
    tel: 17876554809
  },
  {
    name: "青岛栈桥充电站",
    id: "VXZ10010",
    city: "青岛",
    fast: 91,
    slow: 32,
    status: 3,
    now: 25,
    fault: 1,
    person: "杨杰",
    tel: 17876554810
  },
  {
    name: "武汉黄鹤楼充电站",
    id: "VXZ10011",
    city: "武汉",
    fast: 74,
    slow: 28,
    status: 2,
    now: 11,
    fault: 2,
    person: "周丽",
    tel: 17876554811
  },
  {
    name: "福州三坊七巷充电站",
    id: "VXZ10012",
    city: "福州",
    fast: 76,
    slow: 31,
    status: 4,
    now: 19,
    fault: 1,
    person: "林涛",
    tel: 17876554812
  },
  {
    name: "合肥包公园充电站",
    id: "VXZ10013",
    city: "合肥",
    fast: 70,
    slow: 30,
    status: 2,
    now: 3,
    fault: 0,
    person: "高峰",
    tel: 17876554813
  },
  {
    name: "重庆解放碑充电站",
    id: "VXZ10014",
    city: "重庆",
    fast: 83,
    slow: 34,
    status: 2,
    now: 14,
    fault: 2,
    person: "邓超",
    tel: 17876554814
  },
  {
    name: "桂林漓江充电站",
    id: "VXZ10015",
    city: "桂林",
    fast: 77,
    slow: 29,
    status: 2,
    now: 9,
    fault: 1,
    person: "李曼",
    tel: 17876554815
  },
  {
    name: "苏州园区充电站",
    id: "VXZ10016",
    city: "苏州",
    fast: 80,
    slow: 35,
    status: 2,
    now: 7,
    fault: 0,
    person: "王琦",
    tel: 17876554816
  },
  {
    name: "昆明滇池充电站",
    id: "VXZ10017",
    city: "昆明",
    fast: 79,
    slow: 33,
    status: 3,
    now: 21,
    fault: 1,
    person: "陈超",
    tel: 17876554817
  },
  {
    name: "南宁青秀山充电站",
    id: "VXZ10018",
    city: "南宁",
    fast: 81,
    slow: 36,
    status: 2,
    now: 13,
    fault: 0,
    person: "蔡徐坤",
    tel: 17876554818
  },
  {
    name: "长沙橘子洲头充电站",
    id: "VXZ10019",
    city: "长沙",
    fast: 78,
    slow: 34,
    status: 2,
    now: 4,
    fault: 0,
    person: "李安",
    tel: 17876554819
  },
  {
    name: "哈尔滨中央大街充电站",
    id: "VXZ10020",
    city: "哈尔滨",
    fast: 75,
    slow: 32,
    status: 2,
    now: 23,
    fault: 1,
    person: "林雨",
    tel: 17876554820
  },
  {
    name: "石家庄正定古城充电站",
    id: "VXZ10021",
    city: "石家庄",
    fast: 72,
    slow: 31,
    status: 4,
    now: 16,
    fault: 2,
    person: "郑明",
    tel: 17876554821
  },
  {
    name: "兰州黄河桥充电站",
    id: "VXZ10022",
    city: "兰州",
    fast: 88,
    slow: 38,
    status: 5,
    now: 5,
    fault: 0,
    person: "李伟",
    tel: 17876554822
  },
  {
    name: "济南大明湖充电站",
    id: "VXZ10023",
    city: "济南",
    fast: 93,
    slow: 39,
    status: 3,
    now: 17,
    fault: 1,
    person: "刘洋",
    tel: 17876554823
  },
  {
    name: "沈阳故宫充电站",
    id: "VXZ10024",
    city: "沈阳",
    fast: 76,
    slow: 32,
    status: 4,
    now: 19,
    fault: 1,
    person: "张博",
    tel: 17876554824
  },
  {
    name: "福州西湖充电站",
    id: "VXZ10025",
    city: "福州",
    fast: 79,
    slow: 34,
    status: 2,
    now: 6,
    fault: 0,
    person: "周扬",
    tel: 17876554825
  },
  {
    name: "无锡灵山大佛充电站",
    id: "VXZ10026",
    city: "无锡",
    fast: 85,
    slow: 38,
    status: 3,
    now: 12,
    fault: 1,
    person: "江海",
    tel: 17876554826
  },
  {
    name: "郑州二七广场充电站",
    id: "VXZ10027",
    city: "郑州",
    fast: 84,
    slow: 36,
    status: 3,
    now: 20,
    fault: 2,
    person: "胡丽",
    tel: 17876554827
  },
  {
    name: "大连星海广场充电站",
    id: "VXZ10028",
    city: "大连",
    fast: 82,
    slow: 35,
    status: 2,
    now: 7,
    fault: 0,
    person: "李涛",
    tel: 17876554828
  },
  {
    name: "宁波天一广场充电站",
    id: "VXZ10029",
    city: "宁波",
    fast: 90,
    slow: 40,
    status: 4,
    now: 15,
    fault: 1,
    person: "程伟",
    tel: 17876554829
  },
  {
    name: "贵阳甲秀楼充电站",
    id: "VXZ10030",
    city: "贵阳",
    fast: 81,
    slow: 33,
    status: 2,
    now: 14,
    fault: 2,
    person: "马云",
    tel: 17876554830
  },
  {
    name: "珠海长隆海洋王国充电站",
    id: "VXZ10031",
    city: "珠海",
    fast: 78,
    slow: 36,
    status: 5,
    now: 11,
    fault: 3,
    person: "王超",
    tel: 17876554831
  },
  {
    name: "天津滨海新区充电站",
    id: "VXZ10032",
    city: "天津",
    fast: 92,
    slow: 37,
    status: 2,
    now: 8,
    fault: 0,
    person: "黄华",
    tel: 17876554832
  }
];

// 统计数据
const statistics = computed(() => {
  const allData = originalChargingStation;
  // 累计充电量（快充数+慢充数之和）
  const totalPower = allData.reduce((sum, item) => sum + (item.fast + item.slow), 0);
  // 累计充电次数（正在充电数之和）
  const totalCount = allData.reduce((sum, item) => sum + item.now, 0);
  // 服务区域（去重城市数量）
  const serviceArea = new Set(allData.map(item => item.city)).size;
  // 累计效益（模拟计算：充电量 * 1.5元/度）
  const totalRevenue = Math.floor(totalPower * 1.5);

  return {
    totalPower,
    totalCount,
    serviceArea,
    totalRevenue
  };
});

// ============ 查询相关 ============
const formParams = reactive({
  input: "",
  status: 1
})
const select = ref("name")
const tableData = ref<any[]>([])
const loading = ref(false)
const totals = ref(0)
const pageInfo = reactive({
  page: 1,
  pageSize: 10
})

// 获取列表数据（模拟接口调用）
const loadData = async () => {
  loading.value = true

  // 模拟延迟
  await new Promise(resolve => setTimeout(resolve, 300))

  // 数据过滤
  let filteredData = [...originalChargingStation]

  // 按条件筛选
  if (formParams.status !== 1) {
    filteredData = filteredData.filter(item => item.status === formParams.status)
  }

  if (formParams.input) {
    if (select.value === 'name') {
      filteredData = filteredData.filter(item => item.name.includes(formParams.input))
    } else if (select.value === 'id') {
      filteredData = filteredData.filter(item => item.id === formParams.input)
    }
  }

  // 分页
  totals.value = filteredData.length
  const start = (pageInfo.page - 1) * pageInfo.pageSize
  const end = start + pageInfo.pageSize
  tableData.value = filteredData.slice(start, end)

  loading.value = false
}

// 查询
const handleSearch = () => {
  pageInfo.page = 1
  loadData()
}

// 重置
const handleReset = () => {
  pageInfo.page = 1
  pageInfo.pageSize = 10
  formParams.input = ""
  formParams.status = 1
  select.value = "name"
  loadData()
}

// 分页大小改变
const handleSizeChange = (size: number) => {
  pageInfo.pageSize = size
  pageInfo.page = 1
  loadData()
}

// 当前页改变
const handleCurrentChange = (page: number) => {
  pageInfo.page = page
  loadData()
}

// ============ 新增/编辑/删除 ============
const dialogVisible = ref(false)
const dialogTitle = ref('新增充电站')
const formRef = ref()
const formData = reactive({
  name: '',
  id: '',
  city: '',
  fast: 0,
  slow: 0,
  status: 2,
  now: 0,
  fault: 0,
  person: '',
  tel: ''
})

const formRules = {
  name: [{ required: true, message: '请输入站点名称', trigger: 'blur' }],
  id: [{ required: true, message: '请输入站点ID', trigger: 'blur' }],
  city: [{ required: true, message: '请输入所属城市', trigger: 'blur' }],
  person: [{ required: true, message: '请输入负责人', trigger: 'blur' }],
  tel: [{ required: true, message: '请输入电话', trigger: 'blur' }]
}

// 新增
const handleAdd = () => {
  dialogTitle.value = '新增充电站'
  dialogVisible.value = true
  // 重置表单
  Object.assign(formData, {
    name: '',
    id: '',
    city: '',
    fast: 0,
    slow: 0,
    status: 2,
    now: 0,
    fault: 0,
    person: '',
    tel: ''
  })
}

// 编辑
const handleEdit = (row: any) => {
  dialogTitle.value = '编辑充电站'
  dialogVisible.value = true
  Object.assign(formData, row)
}

// 删除
const handleDelete = async (row: any) => {
  try {
    // 模拟删除接口调用
    await new Promise(resolve => setTimeout(resolve, 300))
    const index = originalChargingStation.findIndex(item => item.id === row.id)
    if (index !== -1) {
      originalChargingStation.splice(index, 1)
    }
    ElMessage.success('删除成功')
    await loadData()
  } catch (error) {
    ElMessage.error('删除失败')
  }
}

// 提交表单
const handleSubmit = async () => {
  await formRef.value?.validate()

  // 模拟接口调用
  await new Promise(resolve => setTimeout(resolve, 300))

  if (dialogTitle.value === '新增充电站') {
    // 检查ID是否已存在
    if (originalChargingStation.some(item => item.id === formData.id)) {
      ElMessage.error('站点ID已存在')
      return
    }
    originalChargingStation.push({ ...formData })
    ElMessage.success('新增成功')
  } else {
    const index = originalChargingStation.findIndex(item => item.id === formData.id)
    if (index !== -1) {
      originalChargingStation[index] = { ...formData }
    }
    ElMessage.success('编辑成功')
  }

  dialogVisible.value = false
  await loadData()
}

// 关闭弹窗
const handleDialogClose = () => {
  formRef.value?.resetFields()
}

// 页面加载时获取数据
onMounted(() => {
  loadData()
})
</script>

<style scoped>
.mt {
  margin-top: 20px;
}

.mb {
  margin-bottom: 20px;
}

.fr {
  float: right;
}
</style>