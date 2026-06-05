<template>
  <div class="revenue-container">
    <!-- 统计卡片 -->
    <el-row :gutter="20">
      <el-col :span="4">
        <el-card>
          <div class="title">
            <div class="round">
              <el-icon>
                <Document />
              </el-icon>
            </div>
            <h4>今日总收入 (元)</h4>
          </div>
          <div class="total mt">
            <h1>{{ formatNumberToThousands(statistics.todayIncome) }}</h1>
            <div class="percent" :class="statistics.todayPercent >= 0 ? 'success' : 'danger'">
              {{ statistics.todayPercent >= 0 ? '+' + statistics.todayPercent : statistics.todayPercent }}%
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card>
          <div class="title">
            <div class="round">
              <el-icon>
                <Document />
              </el-icon>
            </div>
            <h4>本月总收入 (万元)</h4>
          </div>
          <div class="total mt">
            <h1>{{ formatNumberToThousands(statistics.monthIncome) }}</h1>
            <div class="percent" :class="statistics.monthPercent >= 0 ? 'success' : 'danger'">
              {{ statistics.monthPercent >= 0 ? '+' + statistics.monthPercent : statistics.monthPercent }}%
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card>
          <div class="title">
            <div class="round">
              <el-icon>
                <Document />
              </el-icon>
            </div>
            <h4>会员卡储值金额 (元)</h4>
          </div>
          <div class="total mt">
            <h1>{{ formatNumberToThousands(statistics.memberAmount) }}</h1>
            <div class="percent" :class="statistics.memberPercent >= 0 ? 'success' : 'danger'">
              {{ statistics.memberPercent >= 0 ? '+' + statistics.memberPercent : statistics.memberPercent }}%
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card>
          <div class="title">
            <div class="round">
              <el-icon>
                <Document />
              </el-icon>
            </div>
            <h4>服务费总金额 (元)</h4>
          </div>
          <div class="total mt">
            <h1>{{ formatNumberToThousands(statistics.serviceFee) }}</h1>
            <div class="percent" :class="statistics.servicePercent >= 0 ? 'success' : 'danger'">
              {{ statistics.servicePercent >= 0 ? '+' + statistics.servicePercent : statistics.servicePercent }}%
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card>
          <div class="title">
            <div class="round">
              <el-icon>
                <Document />
              </el-icon>
            </div>
            <h4>停车费总金额 (元)</h4>
          </div>
          <div class="total mt">
            <h1>{{ formatNumberToThousands(statistics.parkingFee) }}</h1>
            <div class="percent" :class="statistics.parkingPercent >= 0 ? 'success' : 'danger'">
              {{ statistics.parkingPercent >= 0 ? '+' + statistics.parkingPercent : statistics.parkingPercent }}%
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card>
          <div class="title">
            <div class="round">
              <el-icon>
                <Document />
              </el-icon>
            </div>
            <h4>电费总金额 (元)</h4>
          </div>
          <div class="total mt">
            <h1>{{ formatNumberToThousands(statistics.electricityFee) }}</h1>
            <div class="percent" :class="statistics.electricityPercent >= 0 ? 'success' : 'danger'">
              {{ statistics.electricityPercent >= 0 ? '+' + statistics.electricityPercent : statistics.electricityPercent }}%
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表 -->
    <el-card class="mt">
      <div ref="chartRef" style="width: 100%; height: 240px;"></div>
    </el-card>

    <!-- 表格 -->
    <el-card class="mt">
      <el-input v-model="searchName" style="max-width: 400px" placeholder="输入站点名称筛选" clearable>
        <template #append>
          <el-button :icon="Search" @click="handleSearch" />
        </template>
      </el-input>

      <el-table :data="tableData" class="mt" v-loading="loading">
        <el-table-column type="index" width="60" label="序号" />
        <el-table-column prop="name" label="充电站名称" />
        <el-table-column prop="id" label="充电站id" />
        <el-table-column prop="city" label="所属城市" />
        <el-table-column prop="count" label="充电桩总量(个)" />
        <el-table-column prop="day" label="单日总收入(元)" sortable>
          <template #default="scope">
            <span>{{ formatNumberToThousands(scope.row.day) }}</span>
            <el-tag class="ml" :type="scope.row.percent >= 0 ? 'success' : 'danger'">
              {{ scope.row.percent >= 0 ? "+" + scope.row.percent + "%" : scope.row.percent + "%" }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="month" label="月度总收入(元)">
          <template #default="scope">
            <span>{{ formatNumberToThousands(scope.row.month) }}</span>
            <el-tag class="ml" :type="scope.row.mpercent >= 0 ? 'success' : 'danger'">
              {{ scope.row.mpercent >= 0 ? "+" + scope.row.mpercent + "%" : scope.row.mpercent + "%" }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="electricity" label="电费营收(元)">
          <template #default="scope">
            {{ formatNumberToThousands(scope.row.electricity) }}
          </template>
        </el-table-column>
        <el-table-column prop="parkingFee" label="停车费营收(元)">
          <template #default="scope">
            {{ formatNumberToThousands(scope.row.parkingFee) }}
          </template>
        </el-table-column>
        <el-table-column prop="serviceFee" label="服务费营收(元)">
          <template #default="scope">
            {{ formatNumberToThousands(scope.row.serviceFee) }}
          </template>
        </el-table-column>
        <el-table-column prop="member" label="会员储值金(元)">
          <template #default="scope">
            {{ formatNumberToThousands(scope.row.member) }}
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
          class="fr mt mb"
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 30, 40]"
          :background="true"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
      />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from "vue";
import { Document, Search } from "@element-plus/icons-vue";
import * as echarts from "echarts";

// 千分位格式化函数
const formatNumberToThousands = (num: number): string => {
  if (isNaN(num)) return "0";
  const numString = num.toString().replace(/\.0$/, "");
  const [integerPart, decimalPart] = numString.split(".");
  let formattedInteger = "";
  for (let i = integerPart.length - 1; i >= 0; i--) {
    formattedInteger = integerPart[i] + formattedInteger;
    if ((integerPart.length - i) % 3 === 0 && i !== 0) {
      formattedInteger = "," + formattedInteger;
    }
  }
  return decimalPart ? `${formattedInteger}.${decimalPart}` : formattedInteger;
};

// 模拟数据 - 直接使用 mock 文件中的数据
const mockRevenueData = [
  { name: "北京西单充电站", id: "VXZ10001", city: "北京", count: 135, electricity: 7563, parkingFee: 2356, serviceFee: 5633, month: 2155, member: 2698, percent: -5.3, mpercent: 2.3 },
  { name: "上海陆家嘴充电站", id: "VXZ10002", city: "上海", count: 125, electricity: 8000, parkingFee: 3000, serviceFee: 7000, month: 5000, member: 3500, percent: 2.5, mpercent: 2.4 },
  { name: "广州花城广场充电站", id: "VXZ10003", city: "广州", count: 123, electricity: 8200, parkingFee: 3100, serviceFee: 7100, month: 5200, member: 3600, percent: 3.0, mpercent: 3.5 },
  { name: "深圳大梅沙充电站", id: "VXZ10004", city: "深圳", count: 110, electricity: 7800, parkingFee: 2900, serviceFee: 6900, month: 4900, member: 3400, percent: -1.8, mpercent: -2.6 },
  { name: "成都天府广场充电站", id: "VXZ10005", city: "成都", count: 125, electricity: 8300, parkingFee: 3200, serviceFee: 7200, month: 5300, member: 3700, percent: 3.5, mpercent: -0.1 },
  { name: "西安钟楼充电站", id: "VXZ10006", city: "西安", count: 115, electricity: 7900, parkingFee: 2950, serviceFee: 7050, month: 5100, member: 3450, percent: -2.2, mpercent: -0.8 },
  { name: "杭州西湖充电站", id: "VXZ10007", city: "杭州", count: 104, electricity: 7600, parkingFee: 2800, serviceFee: 6800, month: 4800, member: 3300, percent: 1.5, mpercent: 0.7 },
  { name: "南京夫子庙充电站", id: "VXZ10008", city: "南京", count: 129, electricity: 8400, parkingFee: 3250, serviceFee: 7250, month: 5400, member: 3750, percent: 4.0, mpercent: 6.2 },
  { name: "天津意大利风情区充电站", id: "VXZ10009", city: "天津", count: 123, electricity: 8150, parkingFee: 3100, serviceFee: 7100, month: 5150, member: 3500, percent: -2.8, mpercent: -0.4 },
  { name: "青岛栈桥充电站", id: "VXZ10010", city: "青岛", count: 123, electricity: 8100, parkingFee: 3050, serviceFee: 7050, month: 5100, member: 3450, percent: 2.7, mpercent: 3.4 },
  { name: "武汉黄鹤楼充电站", id: "VXZ10011", city: "武汉", count: 102, electricity: 7400, parkingFee: 2700, serviceFee: 6700, month: 4700, member: 3250, percent: 1.2, mpercent: 0.6 },
  { name: "福州三坊七巷充电站", id: "VXZ10012", city: "福州", count: 107, electricity: 7650, parkingFee: 2850, serviceFee: 6850, month: 4850, member: 3350, percent: 1.7, mpercent: 1.3 },
  { name: "合肥包公园充电站", id: "VXZ10013", city: "合肥", count: 100, electricity: 7200, parkingFee: 2600, serviceFee: 6600, month: 4600, member: 3200, percent: -0.9, mpercent: 0.5 },
  { name: "重庆解放碑充电站", id: "VXZ10014", city: "重庆", count: 117, electricity: 7950, parkingFee: 3000, serviceFee: 7100, month: 5150, member: 3500, percent: 2.6, mpercent: 3.1 },
  { name: "桂林漓江充电站", id: "VXZ10015", city: "桂林", count: 106, electricity: 7700, parkingFee: 2800, serviceFee: 6900, month: 4950, member: 3400, percent: 2.0, mpercent: -1.5 }
];

// 搜索和分页
const searchName = ref("");
const tableData = ref<any[]>([]);
const loading = ref(false);
const page = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 统计数据
const statistics = reactive({
  todayIncome: 239824,
  todayPercent: -21,
  monthIncome: 2924,
  monthPercent: -21,
  memberAmount: 239824,
  memberPercent: -21,
  serviceFee: 239824,
  servicePercent: -21,
  parkingFee: 239824,
  parkingPercent: -21,
  electricityFee: 239824,
  electricityPercent: -21
});

// 加载数据
const loadData = async () => {
  loading.value = true;

  // 模拟延迟
  await new Promise(resolve => setTimeout(resolve, 300));

  // 筛选
  let filteredData = [...mockRevenueData];
  if (searchName.value) {
    filteredData = filteredData.filter(item => item.name.includes(searchName.value));
  }

  total.value = filteredData.length;

  // 分页
  const start = (page.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  const paginatedData = filteredData.slice(start, end);

  // 计算单日总收入
  tableData.value = paginatedData.map(item => ({
    ...item,
    day: item.electricity + item.parkingFee + item.serviceFee + item.member
  }));

  loading.value = false;
};

// 搜索
const handleSearch = () => {
  page.value = 1;
  loadData();
};

// 分页事件
const handleSizeChange = (size: number) => {
  pageSize.value = size;
  page.value = 1;
  loadData();
};

const handleCurrentChange = (newPage: number) => {
  page.value = newPage;
  loadData();
};

// 图表
const chartRef = ref<HTMLElement | null>(null);
let chartInstance: echarts.ECharts | null = null;

const initChart = () => {
  if (!chartRef.value) return;

  chartInstance = echarts.init(chartRef.value);
  chartInstance.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: ['销售', '访问量'] },
    xAxis: { type: 'category', data: ['一月', '二月', '三月', '四月', '五月', '六月', '七月'] },
    yAxis: [
      { type: 'value', name: '销售', position: 'left' },
      { type: 'value', name: '访问量', position: 'right' }
    ],
    series: [
      { name: '销售', type: 'bar', data: [60, 40, 120, 140, 160, 80, 140], yAxisIndex: 0, itemStyle: { color: '#409eff' } },
      { name: '访问量', type: 'line', data: [600, 400, 600, 700, 800, 400, 700], yAxisIndex: 1, itemStyle: { color: '#67c23a' }, smooth: true }
    ]
  });
};

// 窗口大小变化适配
const handleResize = () => {
  chartInstance?.resize();
};

onMounted(() => {
  loadData();
  initChart();
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  chartInstance?.dispose();
});
</script>

<style lang="less" scoped>
.revenue-container {
  padding: 20px;
}

.title {
  display: flex;
  align-items: center;

  .round {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    background-color: rgb(235, 236, 245);
    text-align: center;
    line-height: 35px;
    margin-right: 20px;
  }

  h4 {
    color: #666;
  }
}

.total {
  display: flex;
  align-items: center;

  h1 {
    margin-right: 20px;
    font-size: 30px;
  }

  .percent {
    display: inline-block;
    padding: 3px 5px;
    height: 20px;
    font-size: 12px;
    border-radius: 2px;
    line-height: 20px;

    &.success {
      color: green;
      background-color: rgb(235, 247, 239);
    }

    &.danger {
      color: red;
      background-color: rgb(247, 235, 235);
    }
  }
}

.mt {
  margin-top: 20px;
}

.mb {
  margin-bottom: 20px;
}

.ml {
  margin-left: 10px;
}

.fr {
  float: right;
}
</style>