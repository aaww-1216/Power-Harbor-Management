<template>
  <div class="personal-container">
    <!-- 用户信息卡片 -->
    <el-card class="user-info-card" shadow="hover">
      <div class="user-header">
        <div class="avatar-wrapper">
          <el-avatar :size="80" :src="userAvatar">
            <img alt="avatar" src="https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png" />
          </el-avatar>
        </div>
        <div class="user-details">
          <div class="user-name">{{ userInfo.name }}</div>
          <div class="user-meta">
            <span><el-icon><Phone /></el-icon> {{ userInfo.phone }}</span>
            <span><el-icon><OfficeBuilding /></el-icon> {{ userInfo.department }}</span>
            <span><el-icon><Location /></el-icon> {{ userInfo.address }}</span>
          </div>
          <div class="user-tags">
            <el-tag type="primary" size="small">认真</el-tag>
            <el-tag type="success" size="small">工作狂</el-tag>
            <el-tag type="info" size="small">与人和善</el-tag>
            <el-tag type="warning" size="small">代码洁癖</el-tag>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 左右两列布局 -->
    <el-row :gutter="20">
      <!-- 左侧列 -->
      <el-col :span="12">
        <!-- 完善个人资料卡片 -->
        <el-card class="step-form-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <span>完善个人资料</span>
            </div>
          </template>

          <el-steps :active="activeStep" finish-status="success" align-center>
            <el-step title="基本信息" />
            <el-step title="在职信息" />
          </el-steps>

          <div class="step-content">
            <!-- 步骤1：基本信息 -->
            <div v-show="activeStep === 0">
              <el-row :gutter="20">
                <el-col :span="16">
                  <el-form
                      ref="formRef"
                      :model="formData"
                      :rules="formRules"
                      label-width="80px"
                  >
                    <el-form-item label="姓名" prop="name">
                      <el-input v-model="formData.name" placeholder="请输入姓名" />
                    </el-form-item>
                    <el-form-item label="电话" prop="phone">
                      <el-input v-model="formData.phone" placeholder="请输入电话" />
                    </el-form-item>
                    <el-form-item label="地址" prop="address">
                      <el-input v-model="formData.address" placeholder="请输入地址" />
                    </el-form-item>
                  </el-form>
                </el-col>
                <el-col :span="8">
                  <div class="progress-wrapper">
                    <h3 class="progress-title">资料完善度</h3>
                    <el-progress type="circle" :percentage="profileComplete" />
                  </div>
                </el-col>
              </el-row>
            </div>

            <!-- 步骤2：在职信息 -->
            <div v-show="activeStep === 1">
              <el-form label-width="100px">
                <el-form-item label="在职状态">
                  <el-select v-model="jobStatus" placeholder="请选择在职状态">
                    <el-option label="工作中" value="1" />
                    <el-option label="请假中" value="2" />
                    <el-option label="出差中" value="3" />
                    <el-option label="年假中" value="4" />
                  </el-select>
                </el-form-item>
                <el-form-item label="职位">
                  <el-input v-model="jobPosition" placeholder="请输入职位" />
                </el-form-item>
                <el-form-item label="入职日期">
                  <el-date-picker
                      v-model="entryDate"
                      type="date"
                      placeholder="选择入职日期"
                      value-format="YYYY-MM-DD"
                  />
                </el-form-item>
              </el-form>
            </div>
          </div>

          <!-- 步骤按钮 -->
          <div class="step-buttons">
            <el-button v-if="activeStep > 0" @click="prevStep">上一步</el-button>
            <el-button type="primary" @click="nextStep">
              {{ activeStep === 1 ? '提交' : '下一步' }}
            </el-button>
          </div>
        </el-card>

        <!-- 日历卡片 -->
        <el-card class="calendar-card mt">
          <el-calendar v-model="calendarValue" />
        </el-card>
      </el-col>

      <!-- 右侧列 -->
      <el-col :span="12">
        <!-- 待办事项卡片 -->
        <el-card class="badge-card">
          <div class="badge-group">
            <el-badge :value="12" class="badge-item">
              <el-button>待办事项</el-button>
            </el-badge>
            <el-badge :value="3" class="badge-item">
              <el-button>指派给我</el-button>
            </el-badge>
            <el-badge :value="12" class="badge-item">
              <el-button>部门公告</el-button>
            </el-badge>
            <el-badge :value="3" class="badge-item">
              <el-button>站内信</el-button>
            </el-badge>
            <el-badge :value="1" class="badge-item" type="primary">
              <el-button>我指派的</el-button>
            </el-badge>
          </div>
        </el-card>

        <!-- 通知列表卡片 -->
        <el-card class="notice-card mt">
          <el-collapse>
            <el-collapse-item title="账号注销通知！" name="1">
              <div class="notice-item">
                <span>员工离职，账号需要注销，请及时处理！</span>
                <el-button type="primary" size="small">去处理</el-button>
              </div>
            </el-collapse-item>
            <el-collapse-item title="权限变更通知！" name="2">
              <div class="notice-item">
                <span>王丽丽因部门调动账号权限需调整！</span>
                <el-button type="primary" size="small">去处理</el-button>
              </div>
            </el-collapse-item>
            <el-collapse-item title="财务放款通知！" name="3">
              <div class="notice-item">
                <span>北京充电站充电桩维修放款！</span>
                <el-button type="primary" size="small">去处理</el-button>
              </div>
            </el-collapse-item>
            <el-collapse-item title="人员调动通知！" name="4">
              <div class="notice-item">
                <span>李继维由行政部转为维修部，需要办理！</span>
                <el-button type="primary" size="small">去处理</el-button>
              </div>
            </el-collapse-item>
            <el-collapse-item title="出差费用报销审批" name="5">
              <div class="notice-item">
                <span>运营部7人出差，报销费用8700元需审批</span>
                <el-button type="primary" size="small">去处理</el-button>
              </div>
            </el-collapse-item>
            <el-collapse-item title="财务放款通知！" name="6">
              <div class="notice-item">
                <span>北京充电站充电桩维修放款！</span>
                <el-button type="primary" size="small">去处理</el-button>
              </div>
            </el-collapse-item>
            <el-collapse-item title="人员调动通知！" name="7">
              <div class="notice-item">
                <span>李继维由行政部转为维修部，需要办理！</span>
                <el-button type="primary" size="small">去处理</el-button>
              </div>
            </el-collapse-item>
            <el-collapse-item title="出差费用报销审批" name="8">
              <div class="notice-item">
                <span>运营部7人出差，报销费用8700元需审批</span>
                <el-button type="primary" size="small">去处理</el-button>
              </div>
            </el-collapse-item>
          </el-collapse>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Phone, OfficeBuilding, Location } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'

// 用户信息
const userInfo = ref({
  name: '赖军',
  phone: '18100000000',
  department: '技术部',
  address: '北京市朝阳区'
})

const userAvatar = ref('')

// 日历
const calendarValue = ref(new Date())

// 分步表单
const activeStep = ref(0)
const formRef = ref<FormInstance>()

const formData = ref({
  name: '赖军',
  phone: '18100000000',
  address: '北京市朝阳区'
})

const jobStatus = ref('1')
const jobPosition = ref('高级前端工程师')
const entryDate = ref('2020-03-15')

// 资料完善度计算
const profileComplete = computed(() => {
  let count = 0
  if (formData.value.name && formData.value.name !== '') count += 30
  if (formData.value.phone && formData.value.phone !== '') count += 30
  if (formData.value.address && formData.value.address !== '') count += 40
  return count
})

const formRules: FormRules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  address: [{ required: true, message: '请输入地址', trigger: 'blur' }]
}

const nextStep = async () => {
  if (activeStep.value === 0) {
    await formRef.value?.validate()
    activeStep.value++
  } else if (activeStep.value === 1) {
    ElMessage.success('提交成功！')
    activeStep.value = 0
  }
}

const prevStep = () => {
  if (activeStep.value > 0) {
    activeStep.value--
  }
}
</script>

<style scoped lang="scss">
.personal-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.user-info-card {
  margin-bottom: 20px;
  border-radius: 12px;

  .user-header {
    display: flex;
    align-items: center;
    gap: 24px;
    padding: 10px 0;

    .user-details {
      .user-name {
        font-size: 24px;
        font-weight: 600;
        color: #303133;
        margin-bottom: 12px;
      }

      .user-meta {
        display: flex;
        gap: 24px;
        color: #606266;
        font-size: 14px;
        margin-bottom: 16px;
        flex-wrap: wrap;

        span {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
      }

      .user-tags {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
      }
    }
  }
}

.step-form-card {
  border-radius: 12px;

  .card-header span {
    font-weight: 600;
    font-size: 18px;
  }

  .step-content {
    padding: 30px 20px;
    min-height: 280px;
  }

  .progress-wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;

    .progress-title {
      margin-bottom: 20px;
      color: #303133;
    }
  }

  .step-buttons {
    display: flex;
    justify-content: center;
    gap: 16px;
    padding: 20px 0 10px;
    border-top: 1px solid #eee;
  }
}

.calendar-card {
  border-radius: 12px;
}

.badge-card {
  border-radius: 12px;

  .badge-group {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    padding: 10px;

    .badge-item {
      margin-right: 8px;
    }
  }
}

.notice-card {
  border-radius: 12px;

  .notice-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
  }
}

.mt {
  margin-top: 20px;
}

// 响应式
@media (max-width: 768px) {
  .personal-container {
    padding: 12px;
  }

  .user-info-card .user-header {
    flex-direction: column;
    text-align: center;

    .user-details .user-meta {
      flex-direction: column;
      gap: 8px;
      align-items: center;
    }

    .user-tags {
      justify-content: center;
    }
  }

  .step-form-card .step-content {
    padding: 20px 16px;
  }

  .badge-card .badge-group {
    justify-content: center;
  }
}
</style>