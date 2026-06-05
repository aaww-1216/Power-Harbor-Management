<template>
  <div class="fault-container">
    <!-- 站点选择卡片 -->
    <el-card>
      <el-select
          v-model="selectedStation"
          style="width: 300px;"
          placeholder="选择站点名称"
          filterable
          @change="handleStationChange"
      >
        <el-option
            v-for="item in stationOptions"
            :key="item.id"
            :value="item.name"
            :label="item.name"
        />
      </el-select>
    </el-card>

    <!-- 状态筛选卡片 -->
    <el-card class="mt">
      <el-radio-group v-model="statusFilter" size="large" @change="handleStatusChange">
        <el-radio-button :label="`全部(${allCount})`" :value="0" />
        <el-radio-button :label="`空闲中(${getCountByStatus(1)})`" :value="1" />
        <el-radio-button :label="`充电中(${getCountByStatus(2)})`" :value="2" />
        <el-radio-button :label="`连接中(${getCountByStatus(3)})`" :value="3" />
        <el-radio-button :label="`排队中(${getCountByStatus(4)})`" :value="4" />
        <el-radio-button :label="`已预约(${getCountByStatus(5)})`" :value="5" />
        <el-radio-button :label="`故障/离线(${getCountByStatus(6)})`" :value="6" />
      </el-radio-group>
    </el-card>

    <!-- 充电桩列表卡片 -->
    <el-card class="mt">
      <el-row :gutter="20">
        <el-col :span="6" v-for="item in filteredPileList" :key="item.id">
          <!-- 充电桩卡片 -->
          <div class="pile-card">
            <div class="pile-info">
              <div class="pile-status">
                <p :class="getStatusClass(item.status)">
                  {{ getStatusText(item.status) }}
                </p>
                <img :src="getStatusImage(item.status)" alt="" width="80px">
                <p class="percent">{{ item.status === 2 ? (item.percent || '0%') : '0%' }}</p>
              </div>
              <div class="pile-detail">
                <h3>{{ item.id }}</h3>
                <hr class="divider">
                <p>电压：{{ item.voltage }}</p>
                <p>电流：{{ item.current }}</p>
                <p>功率：{{ item.power }}</p>
                <p>温度：{{ item.tem }}</p>
              </div>
            </div>

            <div class="pile-actions">
              <div class="action-divider"></div>
              <div class="action-buttons">
                <p class="warning-text">暂无预警</p>
                <div class="button-group">
                  <el-button size="small">维保记录</el-button>
                  <el-popover placement="top-start" title="使用记录" :width="300" trigger="hover">
                    <template #reference>
                      <el-button type="primary" size="small">使用记录</el-button>
                    </template>
                    <el-timeline>
                      <el-timeline-item
                          v-for="(record, idx) in getUsageRecords(item.id)"
                          :key="idx"
                          :timestamp="record.time"
                      >
                        {{ record.msg }}
                      </el-timeline-item>
                      <el-timeline-item v-if="getUsageRecords(item.id).length === 0">
                        暂无使用记录
                      </el-timeline-item>
                    </el-timeline>
                  </el-popover>
                </div>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 空状态 -->
      <el-empty v-if="filteredPileList.length === 0" description="暂无充电桩数据" />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";

// 导入图片资源
import free from "@/assets/free.png";
import ing from "@/assets/ing.png";
import outline from "@/assets/outline.png";

// 充电桩数据 - 直接从 mock 文件复制
const chargingPileData = [
  {
    id: "VXZ10001",
    name: "北京西单充电站",
    list: [
      { id: "CD1001", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 1,
        record: [
          { time: "12:08:17", msg: "充电80度，消费80元" },
          { time: "13:12:09", msg: "充电50度，消费50元" },
          { time: "13:15:22", msg: "充电60度，消费60元" },
          { time: "16:22:33", msg: "充电70度，消费70元" },
          { time: "17:27:17", msg: "充电90度，消费90元" },
          { time: "18:08:33", msg: "充电100度，消费100元" }
        ]
      },
      { id: "CD1002", voltage: "314v", current: "212.2A", power: "21KW", tem: "29°c", status: 2, percent: "70%" },
      { id: "CD1003", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 1 },
      { id: "CD1004", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 2, percent: "70%" },
      { id: "CD1005", voltage: "314v", current: "212.2A", power: "21KW", tem: "30°c", status: 2, percent: "70%" },
      { id: "CD1006", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 2, percent: "70%" },
      { id: "CD1007", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 6 },
      { id: "CD1008", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 2, percent: "70%" },
      { id: "CD1009", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 1 },
      { id: "CD1010", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 4 },
      { id: "CD1011", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 1 },
      { id: "CD1012", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 4 },
      { id: "CD1013", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 1 },
      { id: "CD1014", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 5 },
      { id: "CD1015", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 1 },
      { id: "CD1016", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 2, percent: "70%" },
      { id: "CD1017", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 6 },
      { id: "CD1018", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 6 },
      { id: "CD1019", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 6 }
    ]
  },
  {
    id: "VXZ10002",
    name: "上海陆家嘴充电站",
    list: [
      { id: "CD1001", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 2, percent: "70%" },
      { id: "CD1002", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 6, percent: "70%" },
      { id: "CD1003", voltage: "314v", current: "212.2A", power: "21KW", tem: "27°c", status: 6 },
      { id: "CD1004", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 5, percent: "70%" },
      { id: "CD1005", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 4, percent: "70%" },
      { id: "CD1006", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 2, percent: "70%" },
      { id: "CD1007", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 3 },
      { id: "CD1008", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 2, percent: "70%" },
      { id: "CD1009", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 3 },
      { id: "CD1010", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 4 },
      { id: "CD1011", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 1 },
      { id: "CD1012", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 4 },
      { id: "CD1013", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 1 },
      { id: "CD1014", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 5 }
    ]
  },
  {
    id: "VXZ10003",
    name: "广州花城广场充电站",
    list: [
      { id: "CD1001", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 3 },
      { id: "CD1002", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 2, percent: "70%" },
      { id: "CD1003", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 3 },
      { id: "CD1004", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 2, percent: "70%" },
      { id: "CD1005", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 1 },
      { id: "CD1006", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 2, percent: "70%" },
      { id: "CD1007", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 6 },
      { id: "CD1008", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 3 },
      { id: "CD1009", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 1 },
      { id: "CD1014", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 5 },
      { id: "CD1015", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 2 },
      { id: "CD1016", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 3 },
      { id: "CD1017", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 6 },
      { id: "CD1018", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 6 },
      { id: "CD1019", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 6 }
    ]
  },
  {
    id: "VXZ10004",
    name: "深圳大梅沙充电站",
    list: [
      { id: "CD1001", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 1 },
      { id: "CD1002", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 2, percent: "70%" },
      { id: "CD1003", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 1 },
      { id: "CD1004", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 2, percent: "70%" },
      { id: "CD1005", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 2, percent: "70%" },
      { id: "CD1006", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 2, percent: "70%" },
      { id: "CD1007", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 3 },
      { id: "CD1008", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 2, percent: "70%" },
      { id: "CD1009", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 1 },
      { id: "CD1010", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 4 },
      { id: "CD1011", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 1 },
      { id: "CD1012", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 4 },
      { id: "CD1013", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 1 },
      { id: "CD1014", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 5 },
      { id: "CD1015", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 1 },
      { id: "CD1016", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 2, percent: "70%" },
      { id: "CD1017", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 6 },
      { id: "CD1018", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 6 },
      { id: "CD1019", voltage: "314v", current: "212.2A", power: "21KW", tem: "32°c", status: 6 }
    ]
  }
];

// 状态映射
const statusMap: Record<number, { text: string; class: string }> = {
  1: { text: "空闲中", class: "status-free" },
  2: { text: "充电中", class: "status-charging" },
  3: { text: "连接中", class: "status-connecting" },
  4: { text: "排队中", class: "status-waiting" },
  5: { text: "已预约", class: "status-booked" },
  6: { text: "故障/离线", class: "status-fault" }
};

// 状态
const selectedStation = ref(chargingPileData[0]?.name || "");
const stationOptions = ref(chargingPileData);
const currentPileList = ref(chargingPileData[0]?.list || []);
const originalPileList = ref(chargingPileData[0]?.list || []);
const statusFilter = ref(0);

// 获取状态文本
const getStatusText = (status: number) => {
  return statusMap[status]?.text || "未知";
};

// 获取状态样式
const getStatusClass = (status: number) => {
  return statusMap[status]?.class || "";
};

// 获取状态图片
const getStatusImage = (status: number) => {
  if (status === 1) return free;
  if (status === 6) return outline;
  return ing;
};

// 获取指定状态的数量
const getCountByStatus = (status: number) => {
  return originalPileList.value.filter(item => item.status === status).length;
};

// 获取使用记录
const getUsageRecords = (pileId: string) => {
  const pile = originalPileList.value.find(p => p.id === pileId);
  return pile?.record || [];
};

// 全部数量
const allCount = computed(() => {
  return originalPileList.value.length;
});

// 筛选后的充电桩列表
const filteredPileList = computed(() => {
  if (statusFilter.value === 0) {
    return currentPileList.value;
  }
  return currentPileList.value.filter(item => item.status === statusFilter.value);
});

// 站点切换
const handleStationChange = (stationName: string) => {
  const station = chargingPileData.find(s => s.name === stationName);
  if (station) {
    currentPileList.value = station.list || [];
    originalPileList.value = station.list || [];
    statusFilter.value = 0;
  }
};

// 状态筛选变更
const handleStatusChange = (val: number) => {
  if (val === 0) {
    currentPileList.value = [...originalPileList.value];
  } else {
    currentPileList.value = originalPileList.value.filter(item => item.status === val);
  }
};
</script>

<style lang="less" scoped>
.fault-container {
  padding: 20px;
}

.mt {
  margin-top: 20px;
}

// 充电桩卡片
.pile-card {
  background-color: rgb(247, 251, 254);
  border-radius: 10px;
  margin-bottom: 20px;
  overflow: hidden;

  .pile-info {
    display: flex;
    align-items: center;
    padding: 20px;
    min-height: 180px;

    .pile-status {
      flex-shrink: 0;
      text-align: center;
      width: 100px;

      p {
        margin-bottom: 8px;
        font-weight: 500;
      }

      .percent {
        color: rgb(61, 187, 146);
        font-size: 14px;
      }

      .status-free {
        color: #67c23a;
      }

      .status-charging {
        color: #409eff;
      }

      .status-connecting {
        color: #e6a23c;
      }

      .status-waiting {
        color: #909399;
      }

      .status-booked {
        color: #f56c6c;
      }

      .status-fault {
        color: #f56c6c;
      }
    }

    .pile-detail {
      margin-left: 20px;
      color: #606266;
      line-height: 26px;

      h3 {
        color: #303133;
        margin-bottom: 8px;
      }

      .divider {
        margin: 8px 0;
        border: none;
        height: 1px;
        background-color: #e4e7ed;
      }

      p {
        font-size: 13px;
        margin: 4px 0;
      }
    }
  }

  .pile-actions {
    .action-divider {
      height: 1px;
      background-color: #e4e7ed;
      margin: 0 15px;
    }

    .action-buttons {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 15px;
      min-height: 50px;

      .warning-text {
        font-size: 12px;
        color: #909399;
        margin: 0;
      }

      .button-group {
        display: flex;
        gap: 8px;
      }
    }
  }
}

// 响应式
@media screen and (max-width: 1600px) {
  :deep(.el-col--6) {
    max-width: 33.33%;
    flex: 0 0 33.33%;
  }
}

@media screen and (max-width: 1200px) {
  :deep(.el-col--6) {
    max-width: 50%;
    flex: 0 0 50%;
  }
}

@media screen and (max-width: 768px) {
  :deep(.el-col--6) {
    max-width: 100%;
    flex: 0 0 100%;
  }
}
</style>