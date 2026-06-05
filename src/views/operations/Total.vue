<template>
  <el-row :gutter="20">
    <el-col :span="6">
      <el-card>
        <el-input style="width: 80%" placeholder="请输入关键词" v-model="filterText" clearable>
          <template #append>
            <el-button icon="Search" />
          </template>
        </el-input>
        <el-tree
            ref="treeRef"
            class="mt"
            :data="treeData"
            :props="defaultProps"
            :filter-node-method="filterNode"
            node-key="id"
            highlight-current
            @node-click="handleNodeClick"
        />
      </el-card>
    </el-col>
    <el-col :span="18">
      <el-card>
        <template #header>
          <div class="card-header">
            <h3>{{ currentSiteName || '请选择站点' }} - 计费模板</h3>
          </div>
        </template>
        <el-form ref="ruleFormRef" :model="ruleForm" :rules="rules" label-width="auto">
          <el-form-item label="模板名称" prop="name">
            <el-input
                v-model="ruleForm.name"
                placeholder="请输入模板名称"
                style="max-width: 200px"
                :disabled="!currentSiteId"
            />
          </el-form-item>

          <div v-for="(timeSlot, index) in ruleForm.timeSlots" :key="index">
            <el-form-item :label="'时间区间' + (index + 1) + ':'">
              <el-col :span="8">
                <el-form-item
                    :prop="'timeSlots.' + index + '.startTime'"
                    :rules="{ required: true, message: '请选择开始时间', trigger: 'change' }"
                >
                  <el-time-picker
                      v-model="timeSlot.startTime"
                      format="HH:mm"
                      value-format="HH:mm"
                      placeholder="开始时间"
                      style="width: 100%"
                      :disabled="!currentSiteId"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="1">
                <span class="ml"></span>
              </el-col>
              <el-col :span="8">
                <el-form-item
                    :prop="'timeSlots.' + index + '.endTime'"
                    :rules="{ required: true, message: '请选择结束时间', trigger: 'change' }"
                >
                  <el-time-picker
                      v-model="timeSlot.endTime"
                      format="HH:mm"
                      value-format="HH:mm"
                      placeholder="结束时间"
                      style="width: 100%"
                      :disabled="!currentSiteId"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="7">
                <el-form-item
                    label="电费"
                    :prop="'timeSlots.' + index + '.electricityFee'"
                    :rules="{ required: true, message: '请输入电费', trigger: 'blur' }"
                >
                  <el-input
                      v-model="timeSlot.electricityFee"
                      placeholder="请输入电费"
                      style="width: 100%"
                      :disabled="!currentSiteId"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="1" class="text-center">
                <el-button
                    v-if="ruleForm.timeSlots.length > 1"
                    type="danger"
                    link
                    @click="removeTimeSlot(index)"
                    :disabled="!currentSiteId"
                >删除</el-button>
              </el-col>
            </el-form-item>
          </div>

          <el-button type="primary" class="mb" @click="addTimeSlot" :disabled="!currentSiteId">添加时间区间</el-button>

          <el-form-item label="服务费" prop="serviceFee">
            <el-input
                v-model="ruleForm.serviceFee"
                placeholder="请输入服务费"
                style="max-width: 200px"
                :disabled="!currentSiteId"
            />
            <span class="form-tip">元/次</span>
          </el-form-item>

          <el-form-item label="停车费" prop="parkingFee">
            <el-input
                v-model="ruleForm.parkingFee"
                placeholder="请输入停车费"
                style="max-width: 200px"
                :disabled="!currentSiteId"
            />
            <span class="form-tip">元/小时</span>
          </el-form-item>

          <el-form-item label="特殊备注" prop="remarks">
            <el-input
                v-model="ruleForm.remarks"
                type="textarea"
                :rows="3"
                placeholder="请输入特殊说明"
                :disabled="!currentSiteId"
            />
          </el-form-item>

          <el-form-item>
            <el-button type="primary" @click="submitForm" :loading="submitting" :disabled="!currentSiteId">创建</el-button>
            <el-button @click="resetForm" :disabled="!currentSiteId">重置</el-button>
            <el-button v-if="currentTemplateId" type="danger" plain @click="deleteTemplate">删除模板</el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </el-col>
  </el-row>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules, TreeInstance } from 'element-plus'

interface TimeSlot {
  startTime: string
  endTime: string
  electricityFee: string
}

interface BillingForm {
  name: string
  timeSlots: TimeSlot[]
  serviceFee: string
  parkingFee: string
  remarks: string
}

interface SiteNode {
  id: string
  label: string
  children?: SiteNode[]
}

interface SavedTemplate {
  id: string
  siteId: string
  siteName: string
  name: string
  timeSlots: TimeSlot[]
  serviceFee: string
  parkingFee: string
  remarks: string
  updateTime: string
}

const filterText = ref('')
const treeRef = ref<TreeInstance>()
const ruleFormRef = ref<FormInstance>()
const submitting = ref(false)
const currentSiteId = ref('')
const currentSiteName = ref('')
const currentTemplateId = ref('')

// 树形数据
const treeData = ref<SiteNode[]>([
  {
    id: 'beijing',
    label: '北京市',
    children: [
      { id: 'beijing_xidan', label: '西单充电站' },
      { id: 'beijing_guomao', label: '国贸充电站' },
      { id: 'beijing_zhongguancun', label: '中关村充电站' }
    ]
  },
  {
    id: 'shanghai',
    label: '上海市',
    children: [
      { id: 'shanghai_pudong', label: '浦东充电站' },
      { id: 'shanghai_hongqiao', label: '虹桥充电站' }
    ]
  },
  {
    id: 'guangzhou',
    label: '广州市',
    children: [
      { id: 'guangzhou_tianhe', label: '天河充电站' },
      { id: 'guangzhou_yuexiu', label: '越秀充电站' }
    ]
  },
  {
    id: 'shenzhen',
    label: '深圳市',
    children: [
      { id: 'shenzhen_nanshan', label: '南山充电站' },
      { id: 'shenzhen_futian', label: '福田充电站' }
    ]
  }
])

const defaultProps = {
  children: 'children',
  label: 'label'
}

// 表单数据
const ruleForm = ref<BillingForm>({
  name: '',
  timeSlots: [
    { startTime: '00:00', endTime: '23:59', electricityFee: '' }
  ],
  serviceFee: '',
  parkingFee: '',
  remarks: ''
})

// 表单验证规则
const rules = reactive<FormRules<BillingForm>>({
  name: [{ required: true, message: '请输入模板名称', trigger: 'blur' }],
  serviceFee: [{ required: true, message: '请输入服务费', trigger: 'blur' }],
  parkingFee: [{ required: true, message: '请输入停车费', trigger: 'blur' }]
})

// 树节点过滤
watch(filterText, (val) => {
  treeRef.value?.filter(val)
})

const filterNode = (value: string, data: SiteNode) => {
  if (!value) return true
  return data.label.includes(value)
}

const handleNodeClick = (data: SiteNode) => {
  if (!data.children) {
    currentSiteId.value = data.id
    currentSiteName.value = data.label
    loadSiteTemplates()
  }
}

// 存储模板
const savedTemplates = ref<SavedTemplate[]>([])

const saveToLocalStorage = () => {
  localStorage.setItem('billing_templates', JSON.stringify(savedTemplates.value))
}

// 初始化模拟数据
const initMockTemplates = () => {
  const stored = localStorage.getItem('billing_templates')
  if (stored) {
    savedTemplates.value = JSON.parse(stored)
  } else {
    savedTemplates.value = []
    saveToLocalStorage()
  }
}

const loadSiteTemplates = () => {
  const siteTemplates = savedTemplates.value.filter(t => t.siteId === currentSiteId.value)
  if (siteTemplates.length > 0) {
    const latest = siteTemplates.sort((a, b) =>
        new Date(b.updateTime).getTime() - new Date(a.updateTime).getTime()
    )[0]
    loadTemplate(latest)
  } else {
    resetForm()
  }
}

const loadTemplate = (template: SavedTemplate) => {
  currentTemplateId.value = template.id
  ruleForm.value = {
    name: template.name,
    timeSlots: JSON.parse(JSON.stringify(template.timeSlots)),
    serviceFee: template.serviceFee,
    parkingFee: template.parkingFee,
    remarks: template.remarks
  }
  ElMessage.success(`已加载：${template.name}`)
}

const addTimeSlot = () => {
  ruleForm.value.timeSlots.push({ startTime: '00:00', endTime: '23:59', electricityFee: '' })
}

const removeTimeSlot = (index: number) => {
  ruleForm.value.timeSlots.splice(index, 1)
}

const resetForm = () => {
  currentTemplateId.value = ''
  ruleForm.value = {
    name: '',
    timeSlots: [
      { startTime: '00:00', endTime: '23:59', electricityFee: '' }
    ],
    serviceFee: '',
    parkingFee: '',
    remarks: ''
  }
  ruleFormRef.value?.clearValidate()
}

const submitForm = async () => {
  if (!ruleFormRef.value) return
  if (!currentSiteId.value) {
    ElMessage.warning('请先选择左侧站点')
    return
  }

  await ruleFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      await new Promise(resolve => setTimeout(resolve, 500))

      const newTemplate: SavedTemplate = {
        id: currentTemplateId.value || Date.now().toString(),
        siteId: currentSiteId.value,
        siteName: currentSiteName.value,
        name: ruleForm.value.name,
        timeSlots: ruleForm.value.timeSlots,
        serviceFee: ruleForm.value.serviceFee,
        parkingFee: ruleForm.value.parkingFee,
        remarks: ruleForm.value.remarks,
        updateTime: new Date().toLocaleString('zh-CN')
      }

      if (currentTemplateId.value) {
        const index = savedTemplates.value.findIndex(t => t.id === currentTemplateId.value)
        if (index !== -1) savedTemplates.value[index] = newTemplate
        ElMessage.success('模板更新成功')
      } else {
        savedTemplates.value.push(newTemplate)
        currentTemplateId.value = newTemplate.id
        ElMessage.success('模板创建成功')
      }
      saveToLocalStorage()
      submitting.value = false
    }
  })
}

const deleteTemplate = async () => {
  await ElMessageBox.confirm('确认删除当前模板吗？', '提示', { type: 'warning' })
  const index = savedTemplates.value.findIndex(t => t.id === currentTemplateId.value)
  if (index !== -1) {
    savedTemplates.value.splice(index, 1)
    saveToLocalStorage()
    resetForm()
    ElMessage.success('模板删除成功')
  }
}

onMounted(() => {
  initMockTemplates()
})
</script>

<style scoped lang="less">
.mt {
  margin-top: 20px;
}
.mb {
  margin-bottom: 20px;
}
.ml {
  display: inline-block;
  width: 20px;
}
.text-center {
  text-align: center;
}
.card-header {
  display: flex;
  align-items: center;
  h3 {
    margin: 0;
  }
}
.form-tip {
  margin-left: 8px;
  font-size: 12px;
  color: #909399;
}
</style>