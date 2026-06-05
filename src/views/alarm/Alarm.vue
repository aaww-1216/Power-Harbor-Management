<template>
  <div class="alarm-container">
    <!-- 告警等级筛选卡片 -->
    <el-card class="filter-card">
      <el-radio-group v-model="selectedLevel" size="large">
        <el-radio-button :value="1">严重告警</el-radio-button>
        <el-radio-button :value="2">紧急告警</el-radio-button>
        <el-radio-button :value="3">重要告警</el-radio-button>
        <el-radio-button :value="4">一般告警</el-radio-button>
      </el-radio-group>
    </el-card>

    <!-- 告警列表 -->
    <el-card
        v-for="item in filteredAlarmList"
        :key="item.equNo"
        class="alarm-card mt"
    >
      <el-alert
          :title="`${item.address}充电站充电异常！`"
          type="warning"
          show-icon
          class="alert-header"
      />

      <el-descriptions direction="vertical" :column="4" border>
        <el-descriptions-item
            v-for="(val, key) in item"
            :label="getLabel(key)"
            :key="key"
        >
          <!-- 告警级别标签渲染 -->
          <el-tag
              v-if="key === 'level'"
              :type="getLevelTagType(val)"
          >
            {{ getLevelText(val) }}
          </el-tag>

          <!-- 状态链接渲染 -->
          <el-link
              v-else-if="key === 'status'"
              type="danger"
          >
            {{ getStatusText(val) }}
          </el-link>

          <!-- 普通字段渲染 -->
          <span v-else>{{ val }}</span>
        </el-descriptions-item>

        <!-- 操作按钮区域 -->
        <el-descriptions-item label="操作">
          <el-button
              type="primary"
              @click="openDrawer(item)"
          >
            {{ getButtonText(item.status) }}
          </el-button>
        </el-descriptions-item>
      </el-descriptions>
    </el-card>

    <!-- 空状态提示 -->
    <el-empty
        v-if="filteredAlarmList.length === 0"
        description="暂无该等级的告警信息"
        class="empty-state"
    />

    <!-- 抽屉：任务指派/催办/查看 -->
    <el-drawer
        v-model="drawerVisible"
        :title="drawerTitle"
        size="50%"
        destroy-on-close
    >
      <div class="drawer-content">
        <!-- 分步步骤条 -->
        <el-steps :active="currentStep" align-center finish-status="success" class="steps-bar">
          <el-step v-for="(step, index) in steps" :key="index" :title="step.title" />
        </el-steps>

        <!-- 第一步：基本信息 -->
        <div v-if="currentStep === 0" class="step-content mt">
          <el-form
              :model="formData.basicInfo"
              :rules="basicInfoRules"
              ref="form1Ref"
              label-width="100px"
          >
            <el-form-item label="姓名" prop="name">
              <el-input v-model="formData.basicInfo.name" placeholder="请输入姓名" />
            </el-form-item>
            <el-form-item label="电话" prop="tel">
              <el-input v-model="formData.basicInfo.tel" placeholder="请输入电话" />
            </el-form-item>
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="formData.basicInfo.email" placeholder="请输入邮箱" />
            </el-form-item>
            <el-form-item label="工号" prop="no">
              <el-input v-model="formData.basicInfo.no" placeholder="请输入工号" />
            </el-form-item>
            <el-form-item label="是否加急">
              <el-switch v-model="formData.basicInfo.urgent" />
            </el-form-item>
            <el-form-item label="其他选项">
              <el-checkbox-group v-model="formData.basicInfo.other">
                <el-checkbox value="换设备">更换设备</el-checkbox>
                <el-checkbox value="仅维修">仅维修</el-checkbox>
                <el-checkbox value="需拍照片">需拍照片</el-checkbox>
                <el-checkbox value="需报备">需报备</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item label="其他备注信息">
              <el-input
                  type="textarea"
                  v-model="formData.basicInfo.remark"
                  placeholder="请输入备注信息"
              />
            </el-form-item>
          </el-form>
        </div>

        <!-- 第二步：审批信息 -->
        <div v-if="currentStep === 1" class="step-content mt">
          <el-form
              :model="formData.approval"
              :rules="approvalRules"
              ref="form2Ref"
              label-width="100px"
          >
            <el-form-item label="审批部门" prop="department">
              <el-select
                  placeholder="请选择审批部门"
                  v-model="formData.approval.department"
                  style="width: 100%"
              >
                <el-option label="总裁办" value="总裁办" />
                <el-option label="运营部" value="运营部" />
                <el-option label="维修部" value="维修部" />
                <el-option label="市场部" value="市场部" />
                <el-option label="财务部" value="财务部" />
              </el-select>
            </el-form-item>
            <el-form-item label="抄送部门" prop="ccDepartment">
              <el-select
                  placeholder="请选择抄送部门"
                  v-model="formData.approval.ccDepartment"
                  style="width: 100%"
              >
                <el-option label="总裁办" value="总裁办" />
                <el-option label="运营部" value="运营部" />
                <el-option label="维修部" value="维修部" />
                <el-option label="市场部" value="市场部" />
                <el-option label="财务部" value="财务部" />
                <el-option label="无" value="无" />
              </el-select>
            </el-form-item>
            <el-form-item label="期望完成时间" prop="deadline">
              <el-date-picker
                  v-model="formData.approval.deadline"
                  type="date"
                  placeholder="请选择日期"
                  style="width: 100%"
                  value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-form>
        </div>

        <!-- 第三步：负责人信息 -->
        <div v-if="currentStep === 2" class="step-content mt">
          <el-form
              :model="formData.leader"
              :rules="leaderRules"
              ref="form3Ref"
              label-width="100px"
          >
            <el-form-item label="负责人姓名" prop="name">
              <el-input v-model="formData.leader.name" placeholder="请输入负责人姓名" />
            </el-form-item>
            <el-form-item label="负责人电话" prop="tel">
              <el-input v-model="formData.leader.tel" placeholder="请输入负责人电话" />
            </el-form-item>
            <el-form-item label="负责人部门" prop="department">
              <el-input v-model="formData.leader.department" placeholder="请输入负责人部门" />
            </el-form-item>
          </el-form>
        </div>

        <!-- 步骤按钮 -->
        <div class="step-buttons mt">
          <el-button @click="prevStep" v-if="currentStep > 0">上一步</el-button>
          <el-button type="primary" @click="nextStep">
            {{ currentStep === steps.length - 1 ? '提交' : '下一步' }}
          </el-button>
        </div>

        <!-- 催办/查看场景下的额外提示 -->
        <el-result
            v-if="currentAlarm && currentAlarm.status !== 1"
            icon="warning"
            :title="`设备编号：${currentAlarm.equNo}`"
            :sub-title="getResultSubTitle(currentAlarm)"
            class="result-tip"
        >
          <template #extra>
            <el-button type="primary" @click="drawerVisible = false">我已知晓</el-button>
          </template>
        </el-result>
      </div>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'

// ---------- 类型定义 ----------
interface AlarmItem {
  description: string
  address: string
  equNo: string
  level: number      // 1严重 2紧急 3一般
  time: string
  code: number
  status: number     // 1待指派 2处理中 3处理异常
}

// 后端提供的静态告警数据（直接使用您提供的数据）
const alarmListData: AlarmItem[] = [
  {
    description: "充电桩拿不下来",
    address: "北京市东城区",
    equNo: "CD1001",
    level: 1,
    time: "2024-09-15 09:33:24",
    code: 10023,
    status: 1,
  },
  {
    description: "电动车无法充电",
    address: "上海市浦东新区",
    equNo: "CD1002",
    level: 2,
    time: "2024-09-16 10:15:00",
    code: 10024,
    status: 2,
  },
  {
    description: "充电结束未通知",
    address: "广州市天河区",
    equNo: "CD1003",
    level: 3,
    time: "2024-09-17 11:28:45",
    code: 10025,
    status: 1,
  },
  {
    description: "设备显示屏故障",
    address: "深圳市南山区",
    equNo: "CD1004",
    level: 1,
    time: "2024-09-18 14:05:12",
    code: 10026,
    status: 1,
  },
  {
    description: "无法启动充电",
    address: "重庆市渝中区",
    equNo: "CD1005",
    level: 2,
    time: "2024-09-19 08:43:09",
    code: 10027,
    status: 2,
  },
  {
    description: "充电枪接触不良",
    address: "杭州市西湖区",
    equNo: "CD1006",
    level: 3,
    time: "2024-09-20 13:17:38",
    code: 10028,
    status: 3,
  },
  {
    description: "设备漏电报警",
    address: "成都市武侯区",
    equNo: "CD1007",
    level: 1,
    time: "2024-09-21 07:26:55",
    code: 10029,
    status: 2,
  },
]

// ---------- 字段映射表 ----------
const fieldLabelMap: Record<string, string> = {
  description: '故障描述',
  address: '设备地址',
  equNo: '设备号',
  status: '当前状态',
  time: '故障时间',
  level: '告警级别',
  code: '故障代码',
}

const getLabel = (key: string): string => {
  return fieldLabelMap[key] || key
}

// ---------- 辅助函数 ----------
const getLevelText = (level: number): string => {
  const map: Record<number, string> = { 1: '严重', 2: '紧急', 3: '一般' }
  return map[level] || '未知'
}

const getLevelTagType = (level: number): 'danger' | 'warning' | 'info' => {
  const map: Record<number, 'danger' | 'warning' | 'info'> = { 1: 'danger', 2: 'warning', 3: 'info' }
  return map[level] || 'info'
}

const getStatusText = (status: number): string => {
  const map: Record<number, string> = { 1: '待指派', 2: '处理中', 3: '处理异常' }
  return map[status] || '未知'
}

const getButtonText = (status: number): string => {
  const map: Record<number, string> = { 1: '指派', 2: '催办', 3: '查看' }
  return map[status] || '查看'
}

// ---------- 响应式数据 ----------
const selectedLevel = ref<number>(1)
const drawerVisible = ref(false)
const currentAlarm = ref<AlarmItem | null>(null)
const currentStep = ref<number>(0)

// 表单 refs
const form1Ref = ref<FormInstance>()
const form2Ref = ref<FormInstance>()
const form3Ref = ref<FormInstance>()

// 分步步骤配置
const steps = [
  { title: '基本信息' },
  { title: '审批信息' },
  { title: '负责人信息' }
]

// 表单数据
const formData = ref({
  basicInfo: {
    name: '',
    tel: '',
    email: '',
    no: '',
    other: [] as string[],
    urgent: false,
    remark: ''
  },
  approval: {
    department: '',
    ccDepartment: '',
    deadline: ''
  },
  leader: {
    name: '',
    tel: '',
    department: ''
  }
})

// 表单校验规则
const basicInfoRules: FormRules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  tel: [
    { required: true, message: '请输入电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  no: [{ required: true, message: '请输入工号', trigger: 'blur' }]
}

const approvalRules: FormRules = {
  department: [{ required: true, message: '请选择审批部门', trigger: 'change' }],
  deadline: [{ required: true, message: '请选择期望完成时间', trigger: 'change' }]
}

const leaderRules: FormRules = {
  name: [{ required: true, message: '请输入负责人姓名', trigger: 'blur' }],
  tel: [
    { required: true, message: '请输入负责人电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  department: [{ required: true, message: '请输入负责人部门', trigger: 'blur' }]
}

// ---------- 计算属性 ----------
const filteredAlarmList = computed(() => {
  return alarmListData.filter(item => item.level === selectedLevel.value)
})

const drawerTitle = computed(() => {
  if (!currentAlarm.value) return '任务处理'
  const status = currentAlarm.value.status
  if (status === 1) return '报警任务指派'
  if (status === 2) return '任务催办'
  return '任务详情查看'
})

// ---------- 分步表单方法 ----------
const nextStep = async () => {
  // 校验当前步骤的表单
  if (currentStep.value === 0) {
    if (!form1Ref.value) return
    await form1Ref.value.validate((valid) => {
      if (valid) {
        if (currentStep.value < steps.length - 1) {
          currentStep.value++
        } else {
          handleSubmit()
        }
      }
    })
  } else if (currentStep.value === 1) {
    if (!form2Ref.value) return
    await form2Ref.value.validate((valid) => {
      if (valid) {
        if (currentStep.value < steps.length - 1) {
          currentStep.value++
        } else {
          handleSubmit()
        }
      }
    })
  } else if (currentStep.value === 2) {
    if (!form3Ref.value) return
    await form3Ref.value.validate((valid) => {
      if (valid) {
        handleSubmit()
      }
    })
  }
}

const prevStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--
  }
}

// ---------- 其他方法 ----------
const openDrawer = (item: AlarmItem) => {
  currentAlarm.value = item
  drawerVisible.value = true
  currentStep.value = 0
  resetFormData()
}

const resetFormData = () => {
  formData.value = {
    basicInfo: { name: '', tel: '', email: '', no: '', other: [], urgent: false, remark: '' },
    approval: { department: '', ccDepartment: '', deadline: '' },
    leader: { name: '', tel: '', department: '' }
  }
  // 清除校验状态
  form1Ref.value?.clearValidate()
  form2Ref.value?.clearValidate()
  form3Ref.value?.clearValidate()
}

const getResultSubTitle = (alarm: AlarmItem): string => {
  if (alarm.status === 2) {
    return `该任务已催促2次，请抓紧处理`
  }
  if (alarm.status === 3) {
    return `该任务处理异常，请重新指派`
  }
  return ''
}

const handleSubmit = () => {
  console.log('提交的表单数据：', formData.value)
  console.log('当前告警设备：', currentAlarm.value)
  ElMessage.success('操作成功')
  drawerVisible.value = false
}
</script>

<style lang="scss" scoped>
.alarm-container {
  padding: 20px;

  .filter-card {
    margin-bottom: 20px;

    :deep(.el-card__body) {
      padding: 16px 20px;
    }
  }

  .alarm-card {
    margin-bottom: 20px;
    transition: all 0.3s;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .alert-header {
      margin-bottom: 20px;
    }
  }

  .empty-state {
    margin-top: 60px;
  }
}

.drawer-content {
  padding: 0 20px;

  .steps-bar {
    margin-bottom: 24px;
  }

  .step-content {
    min-height: 400px;
  }

  .step-buttons {
    display: flex;
    justify-content: center;
    gap: 16px;
    margin-top: 24px;
    padding-top: 20px;
    border-top: 1px solid #ebeef5;
  }

  .result-tip {
    margin-top: 30px;
    padding-top: 20px;
    border-top: 1px solid #ebeef5;
  }
}

.mt {
  margin-top: 16px;
}
</style>