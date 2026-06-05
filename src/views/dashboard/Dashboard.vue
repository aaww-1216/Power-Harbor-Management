<script setup lang="ts">
import flash from "@/assets/flash.png"
import flash2 from "@/assets/flash2.png"
import flash3 from "@/assets/flash3.png"
import daily from "@/assets/daily.png"
import total from "@/assets/total.png"
import money from "@/assets/money.png"
import progress from "@/assets/progress.png"
import remain from "@/assets/remain.png"
import repair from "@/assets/repair.png"
import * as echarts from 'echarts';
import {onMounted,ref} from "vue";
import {useChart} from "@/hooks/useChart.ts";
import {CaretTop} from "@element-plus/icons-vue";
import { Top, Bottom } from '@element-plus/icons-vue'

// 营收统计表数据
const revenueData = ref([
  { city: '广州', amount: 52457, growth: '24%', trend: 'up' },      // 绿色上升 🔺
  { city: '上海', amount: 323234, growth: '24%', trend: 'down' },    // 红色下降 🔻
  { city: '佛山', amount: 192255, growth: '24%', trend: 'up' },      // 绿色上升 🔺
  { city: '珠海', amount: 17540, growth: '24%', trend: 'down' },     // 红色下降 🔻
  { city: '深圳', amount: 662337, growth: '24%', trend: 'up' },      // 绿色上升 🔺
  { city: '厦门', amount: 22941, growth: '24%', trend: 'up' },       // 绿色上升 🔺
  { city: '长沙', amount: 565221, growth: '24%', trend: 'up' }       // 绿色上升 🔺
])

const getTrendColor = (trend: string) => {
  return trend === 'up' ? '#67C23A' : '#F56C6C'
}


//右图表
const myChartRef = ref()
const option={
  title: {
    text: '电量统计',
    left:'0.1%'
  },
  tooltip: {
    trigger: 'axis'
  },
  legend: {
    top:'2%',
    data: ['充电量', '充电时长', '充电概率']
  },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: ['13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00']
  },
  yAxis: {
    type: 'value',
    axisLabel:{
      formatter: '{value}kw'
    }
  },
  series: [
    {
      name: '充电量',
      type: 'line',
      itemStyle:{
        color:'purple',
        shadowBlur:10,
        shadowColor: 'rgba(0, 255, 0, 0.5)',
      },
      lineStyle:{
        width:5
      },
      smooth:true,
      data: [20, 50, 30, 70, 60, 80, 40, 60, 50]
    },
    {
      name: '充电时长',
      type: 'line',
      itemStyle:{
        color:'lightgreen',
        shadowBlur:10,
        shadowColor: 'rgba(0, 255, 0, 0.5)',
      },
      lineStyle:{
        width:5
      },
      smooth:true,
      data: [40, 60, 50, 80, 70, 90, 60, 70, 80]
    },
    {
      name: '充电概率',
      type: 'line',
      itemStyle:{
        color:'skyblue',
        shadowBlur:10,
        shadowColor: 'rgba(0, 255, 0, 0.5)',
      },
      lineStyle:{
        width:5
      },
      smooth:true,
      data: [30, 40, 60, 50, 70, 20, 30, 40, 60]
    }
  ]
}

useChart(myChartRef,option)

// 左侧环形图表
const chartRef2 = ref()
const pieOption = {
  title: {
    left: 'center',
    top: 5,
    textStyle: {
      fontSize: 14,
      fontWeight: 'normal'
    }
  },
  tooltip: {
    trigger: 'item',
    formatter: '{b}: {d}%'
  },
  legend: {
    orient: 'horizontal',
    left: 'center',
    top: 'bottom',
    data: ['充电桩', '充电站', '充电杆'],
    itemWidth: 25,
    itemHeight: 14,
    textStyle: {
      fontSize: 12
    }
  },
  series: [
    {
      name: '营收占比',
      type: 'pie',
      radius: ['55%', '75%'],
      center: ['50%', '50%'],
      data: [
        { value: 45, name: '充电桩', itemStyle: { color: '#409EFF' } },
        { value: 30, name: '充电站', itemStyle: { color: '#67C23A' } },
        { value: 25, name: '充电杆', itemStyle: { color: '#E6A23C' } }
      ],
      label: {
        show: true,
        formatter: '{b}: {d}%'
      }
    }
  ],
  graphic: [
    {
      type: 'text',
      left: 'center',
      top: 'center',
      style: {
        text: '营收占比',
        fontSize: 16,
        fontWeight: 'bold',
        fill: '#333'
      },
      z: 100
    }
  ]
}
useChart(chartRef2, pieOption)

// 设备总览雷达图
const deviceChartRef = ref()
const deviceOption = {
  tooltip: {
    trigger: 'item'
  },
  legend: {
    top: 35,
    left: 'center'
  },
  radar: {
    indicator: [
      { name: '闲置数', max: 200 },
      { name: '使用数', max: 350 },
      { name: '故障数', max: 50 },
      { name: '维修数', max: 30 },
      { name: '更换数', max: 20 },
      { name: '报废数', max: 10 }
    ],
    shape: 'polygon',
    center: ['50%', '55%'],
    radius: '65%',
    name: {
      textStyle: {
        fontSize: 12,
        color: '#999'
      }
    },
    splitArea: {
      areaStyle: {
        color: ['#ffffff', '#f5f5f5']
      }
    }
  },
  series: [
    {
      name: '设备状态',
      type: 'radar',
      data: [
        {
          value: [142, 275, 21, 11, 5, 3],
          areaStyle: {
            color: 'transparent'
          },
          lineStyle: {
            color: '#0052cc ',
            width: 2
          },
          itemStyle: {
            color: '#003b8f'
          }
        }
      ]
    }
  ]
}
useChart(deviceChartRef, deviceOption)


</script>

<template>
  <el-row :gutter="20">
    <el-col :span="18">
      <el-card class="mb20" shadow="always">
        <template #header>
          <div class="card-header">
            <h3 class="mr20">今日设备运行状态</h3>
            <p>更新时间：2026年05月01日</p>
            <el-icon class="refresh" >
              <Refresh />
            </el-icon>
          </div>
        </template>
        <el-row>
          <el-col :xs="24" :sm="12" :md="8" class="mb-4">
            <div class="charge-title mt20 mb20">
              <h4 class="mb20">充电桩使用率</h4>
              <img :src="flash" alt="" class="mt20">
              <p class="mt20">2263 / 3398</p>
            </div>
            <div class="statistic-card">
              <el-statistic :value="9">
                <template #title>
                  <div style="display: inline-flex; align-items: center">
                    异常设备
                    <el-tooltip
                        effect="dark"
                        content="当前有9台设备异常，请尽快处理"
                        placement="top"
                    >
                      <el-icon style="margin-left: 4px" :size="12">
                        <Warning />
                      </el-icon>
                    </el-tooltip>
                  </div>
                </template>
              </el-statistic>
              <div class="statistic-footer">
                <div class="footer-item">
                  <span>相较于昨日</span>
                  <span class="green">
              24%
              <el-icon>
                <CaretTop />
              </el-icon>
            </span>
                </div>
              </div>
            </div>
          </el-col>
          <el-col :xs="24" :sm="12" :md="8" class="mb-4">
            <div class="charge-title mt20 mb20">
              <h4 class="mb20">充电柜使用率</h4>
              <img :src="flash2" alt="" class="mt20">
              <p class="mt20">655 / 1233</p>
            </div>
            <div class="statistic-card">
              <el-statistic :value="22">
                <template #title>
                  <div style="display: inline-flex; align-items: center">
                    异常设备
                    <el-tooltip
                        effect="dark"
                        content="当前有22台设备异常，请尽快处理"
                        placement="top"
                    >
                      <el-icon style="margin-left: 4px" :size="12">
                        <Warning />
                      </el-icon>
                    </el-tooltip>
                  </div>
                </template>
              </el-statistic>
              <div class="statistic-footer">
                <div class="footer-item">
                  <span>相较于昨日</span>
                  <span class="green">
              24%
              <el-icon>
                <CaretTop />
              </el-icon>
            </span>
                </div>
              </div>
            </div>
          </el-col>
          <el-col :xs="24" :sm="12" :md="8" class="mb-4">
            <div class="charge-title mt20 mb20">
              <h4 class="mb20">充电站使用率</h4>
              <img :src="flash3" alt="" class="mt20">
              <p class="mt20">72 / 95</p>
            </div>
            <div class="statistic-card">
              <el-statistic :value="47">
                <template #title>
                  <div style="display: inline-flex; align-items: center">
                    异常设备
                    <el-tooltip
                        effect="dark"
                        content="当前有47台设备异常，请尽快处理"
                        placement="top"
                    >
                      <el-icon style="margin-left: 4px" :size="12">
                        <Warning />
                      </el-icon>
                    </el-tooltip>
                  </div>
                </template>
              </el-statistic>
              <div class="statistic-footer">
                <div class="footer-item">
                  <span>相较于昨日</span>
                  <span class="green">
              14%
              <el-icon>
                <CaretTop />
              </el-icon>
            </span>
                </div>
              </div>
            </div>
          </el-col>
        </el-row>
      </el-card  >
      <el-card class="mb20" shadow="always">
        <template #header>
          <h1 class="title-function">常用功能</h1>
        </template>
        <el-row class="mt20 mb20 function-list">
          <el-col :span="4">
            <img :src="repair" alt="">
            <p>设备维修</p>
          </el-col>
          <el-col :span="4">
            <img :src="daily" alt="">
            <p>每日日报</p>
          </el-col>
          <el-col :span="4">
            <img :src="progress" alt="">
            <p>任务进度</p>
          </el-col>
          <el-col :span="4">
            <img :src="total" alt="">
            <p>营收占比</p>
          </el-col>
          <el-col :span="4">
            <img :src="money" alt="">
            <p>营收统计</p>
          </el-col>
          <el-col :span="4">
            <img :src="remain" alt="">
            <p>待办事项</p>
          </el-col>
        </el-row>
      </el-card  >
      <el-card class="mb20" shadow="always">
        <template #header>
          <h1 class="title-function">能源统计</h1>
        </template>
        <el-row>
          <el-col :span="6">
            <div ref="chartRef2" style="width: 100%; height: 300px;"></div>
          </el-col>
          <el-col :span="18">
            <div ref="myChartRef" style="width: 100%;height: 500px;">
            </div>
          </el-col>
        </el-row>

      </el-card  >
    </el-col>
    <el-col :span="6">
      <el-card class="mb20">
        <template #header>
          <div class="card-header">
            <span style="font-size: 32px; font-weight: bold;">设备总览</span>
          </div>
        </template>
        <div ref="deviceChartRef" style="width: 100%; height: 300px;"></div>
      </el-card>

      <el-card class="mb20">
        <template #header>
          <div class="card-header">
            <span style="font-size: 16px; font-weight: bold;">营收统计表</span>
          </div>
        </template>
        <div class="revenue-table">      <div class="table-body">
          <div v-for="(item, index) in revenueData" :key="index" class="table-row">
            <div class="col-serial">
            <span v-if="index < 3" :class="['serial-circle', `color-${index + 1}`]">
              {{ index + 1 }}
            </span>
              <span v-else class="serial-number">{{ index + 1 }}</span>
            </div>
            <div class="col-city">{{ item.city }}</div>
            <div class="col-amount">{{ item.amount.toLocaleString() }}</div>
            <div class="col-growth">
              <span style="color: #000;">{{ item.growth }}</span>
              <span v-if="item.trend === 'up'" style="color: #67C23A; margin-left: 4px;">▲</span>
              <span v-else style="color: #F56C6C; margin-left: 4px;">▼</span>
            </div>
          </div>
        </div>
        </div>
      </el-card>

      <el-card class="mt">
        <template #header>
          <div class="card-header">
            <h1>故障报警</h1>
          </div>
        </template>
        <div class="alarm-list">
          <div class="alarm-item">
            <div class="alarm-timeline">
              <div class="timeline-dot danger"></div>
              <div class="timeline-line"></div>
            </div>
            <div class="alarm-content">
              <div class="alarm-date">2025/4/12</div>
              <el-card class="alarm-card">
                <h4>矿业北路通讯中断</h4>
              </el-card>
            </div>
          </div>
          <div class="alarm-item">
            <div class="alarm-timeline">
              <div class="timeline-dot warning"></div>
              <div class="timeline-line"></div>
            </div>
            <div class="alarm-content">
              <div class="alarm-date">2025/4/3</div>
              <el-card class="alarm-card">
                <h4>黄河南路超出服务区域</h4>
              </el-card>
            </div>
          </div>
          <div class="alarm-item">
            <div class="alarm-timeline">
              <div class="timeline-dot danger"></div>
              <div class="timeline-line"></div>
            </div>
            <div class="alarm-content">
              <div class="alarm-date">2025/4/2</div>
              <el-card class="alarm-card">
                <h4>6号机组异常断电</h4>
              </el-card>
            </div>
          </div>
        </div>
      </el-card>
    </el-col>
  </el-row>
</template>

<style scoped>
.card-header {
  display: flex;
  justify-content: left;
  align-items: flex-end;
  flex-direction: row;
  font-size: 20px;

  p {
    color: #86909c;
    margin-right: 5px;
    font-weight: bold;
  }
}

.el-card__header {
  border-bottom: none;
}

.charge-title {
  p {
    font-size: 36px;
    font-weight: bold;
  }
}

:deep(.el-statistic__number) {
  margin-top: 10px;
  margin-bottom: 10px;
  display: block;
}

.function-list {
  .el-col {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
  }
}

.title-function {
  margin: 0;
}

.revenue-table {
  width: 100%;
  font-size: 14px;
}

.table-header {
  display: flex;
  padding: 12px 0;
  font-weight: bold;
  color: #666;
}

.table-row {
  display: flex;
  padding: 10px 0;
  border-bottom: none;
}

.col-serial {
  width: 50px;
  text-align: center;
}

.col-city {
  width: 80px;
  text-align: center;
}

.col-amount {
  flex: 1;
  text-align: center;
  color:grey;
}

.col-growth {
  width: 100px;
  text-align: center;
}

.serial-circle {
  display: inline-block;
  width: 28px;
  height: 28px;
  line-height: 28px;
  text-align: center;
  border-radius: 50%;
  font-size: 14px;
  font-weight: bold;
  color: #fff;
}

.serial-number {
  display: inline-block;
  width: 28px;
  height: 28px;
  line-height: 28px;
  text-align: center;
  font-size: 14px;
  font-weight: normal;
  color: #333;
}

.color-1 {
  background-color: #67C23A;
}

.color-2 {
  background-color: #0080ff   ;
}

.color-3 {
  background-color: #E6A23C;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.alarm-list {
  display: flex;
  flex-direction: column;
  position: relative;
}

.alarm-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  position: relative;
}

.alarm-timeline {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 24px;
  position: relative;
  margin-top: 8px;
}

.timeline-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  z-index: 2;
  position: relative;
  top: 4px;
}

.timeline-dot.danger {
  border: 2px solid #f56c6c;
  background-color: white;
}

.timeline-dot.warning {
  border: 2px solid #e6a23c;
  background-color: white;
}

.timeline-line {
  width: 2px;
  height: 80px;
  background-color: #d9d9d9;
  margin-top: 0px;
}

.alarm-item:last-child .timeline-line {
  display: none;
}

.alarm-content {
  flex: 1;
  padding-bottom: 16px;
}

.alarm-date {
  font-size: 12px;
  color: #999;
  margin-bottom: 6px;
}

.alarm-card {
  margin: 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.alarm-card h4 {
  margin: 10px 0;
  font-size: 16px;
  font-weight: bold;
}

.card-header h1 {
  font-size: 20px;
  font-weight: bold;
  margin: 0;
}

</style>