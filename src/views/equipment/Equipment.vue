<template>
  <div class="member-management">
    <el-card>
      <el-row :gutter="20">
        <el-col :span="6">
          <el-input v-model="searchParams.no" placeholder="请输入会员卡号" clearable>
          </el-input>
        </el-col>
        <el-col :span="6">
          <el-input v-model="searchParams.tel" placeholder="请输入手机号" clearable>
          </el-input>
        </el-col>
        <el-col :span="6">
          <el-input v-model="searchParams.name" placeholder="请输入姓名" clearable>
          </el-input>
        </el-col>
        <el-col :span="6">
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-col>
      </el-row>
    </el-card>

    <el-card class="mt">
      <el-table :data="paginatedList" v-loading="loading" border stripe>
        <el-table-column type="index" label="序号" width="80" />
        <el-table-column prop="memberCardNumber" label="会员卡号" min-width="180" />
        <el-table-column prop="cardType" label="卡类型" width="100" />
        <el-table-column prop="issueDate" label="开卡日期" width="120" />
        <el-table-column prop="holderName" label="持有人姓名" width="120" />
        <el-table-column prop="holderPhone" label="持有人电话" width="130" />
        <el-table-column prop="cardBalance" label="卡余额" width="120">
          <template #default="scope">
            ¥{{ scope.row.cardBalance }}
          </template>
        </el-table-column>
        <el-table-column prop="transactionRecords" label="消费记录" min-width="200">
          <template #default="scope">
            <el-popover placement="top-start" title="消费记录" :width="300" trigger="hover">
              <template #reference>
                <el-button size="small" type="primary" plain>查看消费记录</el-button>
              </template>
              <el-timeline style="max-width: 600px">
                <el-timeline-item
                    v-for="(item, index) in scope.row.transactionRecords"
                    :key="index"
                    color="#0bbd87"
                    :timestamp="item.transactionDate"
                >
                  <p>消费金额：¥{{ item.transactionAmount }}</p>
                  <p>消费类型：{{ item.transactionType }}</p>
                </el-timeline-item>
              </el-timeline>
            </el-popover>
          </template>
        </el-table-column>
        <el-table-column prop="validUntil" label="有效期至" width="120" />
      </el-table>

      <el-pagination
          class="fr mt mb"
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 30, 40]"
          :background="true"
          layout="total, sizes, prev, pager, next, jumper"
          :total="filteredList.length"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
      />
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

// 搜索参数
const searchParams = ref({
  no: "",
  tel: "",
  name: ""
})

// 加载状态
const loading = ref(false)

// 分页参数
const currentPage = ref(1)
const pageSize = ref(10)

// 静态会员数据
const memberList = ref([
  {
    memberCardNumber: '11010119900307663X',
    cardType: '普通卡',
    issueDate: '2023-05-15',
    holderName: '张明',
    holderPhone: '13812345678',
    cardBalance: 1250.50,
    transactionRecords: [
      { transactionDate: '2024-02-18', transactionAmount: 85.50, transactionType: '充电扣款' },
      { transactionDate: '2024-04-08', transactionAmount: 120.00, transactionType: '服务费扣款' },
      { transactionDate: '2024-10-03', transactionAmount: 45.30, transactionType: '停车费扣款' }
    ],
    validUntil: '2025-05-14'
  },
  {
    memberCardNumber: '11010119950307888X',
    cardType: 'VIP卡',
    issueDate: '2023-08-20',
    holderName: '李芳',
    holderPhone: '13987654321',
    cardBalance: 3500.00,
    transactionRecords: [
      { transactionDate: '2024-03-12', transactionAmount: 200.00, transactionType: '充电扣款' },
      { transactionDate: '2024-06-25', transactionAmount: 80.00, transactionType: '服务费扣款' },
      { transactionDate: '2024-09-18', transactionAmount: 150.00, transactionType: '充电扣款' },
      { transactionDate: '2024-10-15', transactionAmount: 60.00, transactionType: '停车费扣款' }
    ],
    validUntil: '2026-08-19'
  },
  {
    memberCardNumber: '31010119981212555X',
    cardType: '季卡',
    issueDate: '2024-01-10',
    holderName: '王强',
    holderPhone: '15012347890',
    cardBalance: 680.00,
    transactionRecords: [
      { transactionDate: '2024-07-05', transactionAmount: 95.00, transactionType: '充电扣款' },
      { transactionDate: '2024-08-22', transactionAmount: 55.00, transactionType: '停车费扣款' }
    ],
    validUntil: '2025-01-09'
  },
  {
    memberCardNumber: '44030119990722999X',
    cardType: '普通卡',
    issueDate: '2023-11-01',
    holderName: '陈丽',
    holderPhone: '18876543210',
    cardBalance: 2100.80,
    transactionRecords: [
      { transactionDate: '2024-01-15', transactionAmount: 110.00, transactionType: '充电扣款' },
      { transactionDate: '2024-05-20', transactionAmount: 70.00, transactionType: '服务费扣款' },
      { transactionDate: '2024-09-30', transactionAmount: 130.00, transactionType: '充电扣款' }
    ],
    validUntil: '2025-10-31'
  },
  {
    memberCardNumber: '51010520010315444X',
    cardType: 'VIP卡',
    issueDate: '2024-02-14',
    holderName: '刘洋',
    holderPhone: '17765432109',
    cardBalance: 5200.00,
    transactionRecords: [
      { transactionDate: '2024-03-20', transactionAmount: 300.00, transactionType: '充电扣款' },
      { transactionDate: '2024-06-10', transactionAmount: 100.00, transactionType: '服务费扣款' },
      { transactionDate: '2024-08-05', transactionAmount: 250.00, transactionType: '充电扣款' },
      { transactionDate: '2024-10-20', transactionAmount: 80.00, transactionType: '其他' }
    ],
    validUntil: '2026-02-13'
  },
  {
    memberCardNumber: '35020319951111777X',
    cardType: '季卡',
    issueDate: '2023-09-05',
    holderName: '林峰',
    holderPhone: '13698765432',
    cardBalance: 450.00,
    transactionRecords: [
      { transactionDate: '2024-04-18', transactionAmount: 65.00, transactionType: '充电扣款' },
      { transactionDate: '2024-07-22', transactionAmount: 40.00, transactionType: '停车费扣款' },
      { transactionDate: '2024-10-10', transactionAmount: 75.00, transactionType: '充电扣款' }
    ],
    validUntil: '2024-09-04'
  },
  {
    memberCardNumber: '42010619980222666X',
    cardType: '普通卡',
    issueDate: '2024-03-18',
    holderName: '周敏',
    holderPhone: '15234567890',
    cardBalance: 890.30,
    transactionRecords: [
      { transactionDate: '2024-05-12', transactionAmount: 55.00, transactionType: '充电扣款' },
      { transactionDate: '2024-08-28', transactionAmount: 35.00, transactionType: '服务费扣款' }
    ],
    validUntil: '2025-03-17'
  },
  {
    memberCardNumber: '33010519991231333X',
    cardType: 'VIP卡',
    issueDate: '2023-12-25',
    holderName: '吴婷',
    holderPhone: '15987456321',
    cardBalance: 6700.00,
    transactionRecords: [
      { transactionDate: '2024-02-10', transactionAmount: 400.00, transactionType: '充电扣款' },
      { transactionDate: '2024-04-15', transactionAmount: 150.00, transactionType: '服务费扣款' },
      { transactionDate: '2024-07-01', transactionAmount: 220.00, transactionType: '充电扣款' },
      { transactionDate: '2024-09-25', transactionAmount: 90.00, transactionType: '停车费扣款' }
    ],
    validUntil: '2025-12-24'
  },
  {
    memberCardNumber: '12010119960422888X',
    cardType: '普通卡',
    issueDate: '2024-04-01',
    holderName: '郑伟',
    holderPhone: '18765432109',
    cardBalance: 320.00,
    transactionRecords: [
      { transactionDate: '2024-06-30', transactionAmount: 48.00, transactionType: '充电扣款' },
      { transactionDate: '2024-09-15', transactionAmount: 62.00, transactionType: '充电扣款' }
    ],
    validUntil: '2025-03-31'
  },
  {
    memberCardNumber: '32010519971015444X',
    cardType: '季卡',
    issueDate: '2024-01-20',
    holderName: '孙丽华',
    holderPhone: '15345678901',
    cardBalance: 1280.50,
    transactionRecords: [
      { transactionDate: '2024-03-05', transactionAmount: 88.00, transactionType: '充电扣款' },
      { transactionDate: '2024-06-18', transactionAmount: 50.00, transactionType: '服务费扣款' },
      { transactionDate: '2024-08-12', transactionAmount: 120.00, transactionType: '充电扣款' }
    ],
    validUntil: '2025-01-19'
  },
  {
    memberCardNumber: '37020219981231666X',
    cardType: 'VIP卡',
    issueDate: '2023-07-12',
    holderName: '朱江',
    holderPhone: '16654321098',
    cardBalance: 8900.00,
    transactionRecords: [
      { transactionDate: '2024-01-08', transactionAmount: 500.00, transactionType: '充电扣款' },
      { transactionDate: '2024-03-22', transactionAmount: 200.00, transactionType: '充电扣款' },
      { transactionDate: '2024-07-15', transactionAmount: 180.00, transactionType: '服务费扣款' },
      { transactionDate: '2024-10-05', transactionAmount: 120.00, transactionType: '停车费扣款' }
    ],
    validUntil: '2025-07-11'
  },
  {
    memberCardNumber: '43010320000229444X',
    cardType: '普通卡',
    issueDate: '2024-05-08',
    holderName: '黄敏',
    holderPhone: '17896543210',
    cardBalance: 560.00,
    transactionRecords: [
      { transactionDate: '2024-07-20', transactionAmount: 42.00, transactionType: '充电扣款' },
      { transactionDate: '2024-09-10', transactionAmount: 58.00, transactionType: '停车费扣款' }
    ],
    validUntil: '2025-05-07'
  }
])

// 过滤后的数据
const filteredList = computed(() => {
  let list = [...memberList.value]

  // 按会员卡号过滤
  if (searchParams.value.no) {
    list = list.filter(item => item.memberCardNumber.includes(searchParams.value.no))
  }

  // 按手机号过滤
  if (searchParams.value.tel) {
    list = list.filter(item => item.holderPhone.includes(searchParams.value.tel))
  }

  // 按姓名过滤
  if (searchParams.value.name) {
    list = list.filter(item => item.holderName.includes(searchParams.value.name))
  }

  return list
})

// 分页后的数据
const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredList.value.slice(start, end)
})

// 查询
const handleSearch = () => {
  loading.value = true
  // 模拟加载效果
  setTimeout(() => {
    currentPage.value = 1
    loading.value = false
  }, 300)
}

// 重置
const handleReset = () => {
  searchParams.value = {
    no: "",
    tel: "",
    name: ""
  }
  handleSearch()
}

// 每页条数变化
const handleSizeChange = (val) => {
  pageSize.value = val
  currentPage.value = 1
}

// 当前页变化
const handleCurrentChange = (val) => {
  currentPage.value = val
}

// 初始加载数据
onMounted(() => {
  handleSearch()
})
</script>

<style scoped>
.mt {
  margin-top: 16px;
}

.mb {
  margin-bottom: 16px;
}

.fr {
  float: right;
}

.member-management {
  padding: 20px;
}

:deep(.el-card) {
  margin-bottom: 16px;
}

:deep(.el-pagination) {
  margin-top: 20px;
}

:deep(.el-table) {
  font-size: 14px;
}
</style>