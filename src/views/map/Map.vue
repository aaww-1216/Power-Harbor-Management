<template>
  <div class="map-container">
    <el-row :gutter="20">
      <!-- 地图区域 -->
      <el-col :span="18">
        <el-card>
          <div id="container"></div>
        </el-card>
      </el-col>

      <!-- 右侧信息区域 -->
      <el-col :span="6">
        <!-- 统计卡片 -->
        <el-card class="des">
          <div class="stat-item">
            <span>1. 累计充电站数量：</span>
            <span class="stat-value">{{ statistics.totalStations }}个</span>
          </div>
          <div class="stat-item">
            <span>2. 单省份最多充电桩：</span>
            <span class="stat-value">{{ statistics.maxProvince }}({{ statistics.maxCount }}个)</span>
          </div>
          <div class="stat-item">
            <span>3. 充电站遍及省份：</span>
            <span class="stat-value">{{ statistics.provinceCount }}个</span>
          </div>
          <div class="stat-item">
            <span>4. 暂无充电站省份：</span>
            <span class="stat-value">{{ statistics.noStationProvince }}个</span>
          </div>
          <div class="stat-item">
            <span>5. 累计充电站最多城市：</span>
            <span class="stat-value">{{ statistics.maxCity }}({{ statistics.maxCityCount }}个)</span>
          </div>
          <div class="stat-item">
            <span>6. 单日营收最高：</span>
            <span class="stat-value">{{ statistics.maxRevenueStation }}</span>
          </div>
          <div class="stat-item">
            <span>7. 单日营收最低：</span>
            <span class="stat-value">{{ statistics.minRevenueStation }}</span>
          </div>
          <div class="stat-item">
            <span>8. 故障率最高：</span>
            <span class="stat-value">{{ statistics.maxFaultStation }}</span>
          </div>
        </el-card>

        <!-- 新增站点表单 -->
        <el-card class="mt">
          <template #header>
            <div class="card-header">
              <h3>新增站点地图</h3>
            </div>
          </template>
          <el-form :model="form" label-width="85px">
            <el-form-item label="站点名称：">
              <el-input v-model="form.name" placeholder="请输入站点名称" />
            </el-form-item>
            <el-form-item label="站点地址：">
              <el-input v-model="form.address" placeholder="请输入站点地址" />
            </el-form-item>
            <el-form-item label="经度：">
              <el-input v-model="form.lng" placeholder="请输入经度" />
            </el-form-item>
            <el-form-item label="纬度：">
              <el-input v-model="form.lat" placeholder="请输入纬度" />
            </el-form-item>
            <el-form-item label="立即使用：">
              <el-switch v-model="form.delivery" />
            </el-form-item>
            <el-form-item label="备注：">
              <el-input v-model="form.desc" type="textarea" :rows="3" placeholder="请输入备注" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSubmit">创建</el-button>
              <el-button @click="handleReset">清空</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from "vue";
import { ElMessage } from "element-plus";
import AMapLoader from "@amap/amap-jsapi-loader";
import icon from "@/assets/flashIcon.png";
import stationPic from "@/assets/station.jpg";

let map: any = null;

// 表单数据
const form = reactive({
  name: '',
  address: '',
  lng: '',
  lat: '',
  delivery: false,
  desc: ''
});

// 统计数据
const statistics = reactive({
  totalStations: 32,
  maxProvince: "北京",
  maxCount: 4,
  provinceCount: 14,
  noStationProvince: 22,
  maxCity: "北京",
  maxCityCount: 4,
  maxRevenueStation: "北京西单充电站",
  minRevenueStation: "南宁青秀山充电站",
  maxFaultStation: "兰州黄河桥充电站"
});

// 充电站数据
const stationsData = [
  { position: [116.395645, 39.90923], title: "北京西单充电站", status: 1, count: 135 },
  { position: [121.491121, 31.236222], title: "上海陆家嘴充电站", status: 2, count: 125 },
  { position: [113.32452, 23.097418], title: "广州花城广场充电站", status: 2, count: 123 },
  { position: [114.156836, 22.283758], title: "深圳大梅沙充电站", status: 1, count: 110 },
  { position: [104.065735, 30.659462], title: "成都天府广场充电站", status: 5, count: 125 },
  { position: [108.948024, 34.263161], title: "西安钟楼充电站", status: 4, count: 115 },
  { position: [120.15507, 30.274084], title: "杭州西湖充电站", status: 1, count: 104 },
  { position: [118.796877, 32.060255], title: "南京夫子庙充电站", status: 2, count: 129 },
  { position: [117.200983, 39.084158], title: "天津意大利风情区充电站", status: 2, count: 123 },
  { position: [120.308949, 36.065319], title: "青岛栈桥充电站", status: 1, count: 123 },
  { position: [114.305393, 30.593099], title: "武汉黄鹤楼充电站", status: 2, count: 102 },
  { position: [119.296494, 26.074507], title: "福州三坊七巷充电站", status: 4, count: 107 },
  { position: [117.283042, 31.86119], title: "合肥包公园充电站", status: 2, count: 100 },
  { position: [106.551556, 29.563009], title: "重庆解放碑充电站", status: 2, count: 117 },
  { position: [110.290195, 25.273566], title: "桂林漓江充电站", status: 2, count: 106 },
  { position: [120.619585, 31.299379], title: "苏州园区充电站", status: 2, count: 115 },
  { position: [102.833218, 24.879659], title: "昆明滇池充电站", status: 1, count: 112 },
  { position: [108.327546, 22.815478], title: "南宁青秀山充电站", status: 2, count: 117 },
  { position: [112.938814, 28.228209], title: "长沙橘子洲头充电站", status: 2, count: 112 },
  { position: [126.534967, 45.802664], title: "哈尔滨中央大街充电站", status: 2, count: 107 },
  { position: [114.514859, 38.042306], title: "石家庄正定古城充电站", status: 4, count: 103 },
  { position: [103.834302, 36.061089], title: "兰州黄河桥充电站", status: 5, count: 126 },
  { position: [116.994929, 36.682785], title: "济南大明湖充电站", status: 1, count: 132 },
  { position: [123.431474, 41.805699], title: "沈阳故宫充电站", status: 4, count: 108 },
  { position: [119.302444, 26.080429], title: "福州西湖充电站", status: 2, count: 113 },
  { position: [120.31191, 31.498809], title: "无锡灵山大佛充电站", status: 1, count: 123 },
  { position: [113.558519, 34.857641], title: "郑州二七广场充电站", status: 1, count: 120 },
  { position: [121.614682, 38.914003], title: "大连星海广场充电站", status: 2, count: 117 },
  { position: [121.551918, 29.874058], title: "宁波天一广场充电站", status: 4, count: 130 },
  { position: [106.713478, 26.578343], title: "贵阳甲秀楼充电站", status: 1, count: 114 },
  { position: [113.58239, 22.276949], title: "珠海长隆海洋王国充电站", status: 1, count: 114 },
  { position: [117.701648, 39.041746], title: "天津滨海新区充电站", status: 1, count: 129 }
];

// 状态映射
const statusMap: Record<number, string> = {
  1: "使用中",
  2: "使用中",
  3: "使用中",
  4: "维护中",
  5: "维护中",
  6: "故障中"
};

// 提交表单
const handleSubmit = () => {
  if (!form.name) {
    ElMessage.warning("请输入站点名称");
    return;
  }
  if (!form.address) {
    ElMessage.warning("请输入站点地址");
    return;
  }
  if (!form.lng || !form.lat) {
    ElMessage.warning("请输入经纬度坐标");
    return;
  }

  ElMessage.success("站点创建成功");
  handleReset();
};

// 重置表单
const handleReset = () => {
  form.name = '';
  form.address = '';
  form.lng = '';
  form.lat = '';
  form.delivery = false;
  form.desc = '';
};

// 初始化地图
const initMap = () => {
  AMapLoader.load({
    key: "7066344199d5d8c8bd499c1d4bfc1984",
    version: "1.4.15",
    plugins: []
  })
      .then((AMap) => {
        map = new AMap.Map("container", {
          viewMode: "3D",
          zoom: 5,
          center: [116.397428, 39.90923]
        });

        const infoWindow = new AMap.InfoWindow({
          offset: new AMap.Pixel(0, -30)
        });

        stationsData.forEach((station) => {
          const marker = new AMap.Marker({
            position: station.position,
            title: station.title,
            icon: icon
          });

          marker.on('click', () => {
            infoWindow.setContent(`
                    <div style="display:flex;padding:10px;align-items:center;min-width:300px;">
                        <div>
                            <img src="${stationPic}" width="150px" style="border-radius:8px;"/>
                        </div>
                        <div style="width:180px;line-height:30px;margin-left:20px">
                            <h3 style="margin:0 0 10px 0;color:#303133;">${station.title}</h3>
                            <p style="margin:5px 0;color:#606266;">充电桩数量：${station.count}个</p>
                            <p style="margin:5px 0;color:#606266;">
                                充电站状态：
                                <span style="color:${station.status === 1 || station.status === 2 || station.status === 3 ? '#67c23a' : '#f56c6c'}">
                                    ${statusMap[station.status] || "未知"}
                                </span>
                            </p>
                        </div>
                    </div>
                `);
            infoWindow.open(map, marker.getPosition());
          });

          marker.setMap(map);
        });
      })
      .catch((e) => {
        console.log("高德地图加载失败:", e);
      });
};

onMounted(() => {
  initMap();
});

onUnmounted(() => {
  map?.destroy();
});
</script>

<style lang="less" scoped>
.map-container {
  padding: 20px;
}

#container {
  width: 100%;
  height: 70vh;
  border-radius: 8px;
}

.mt {
  margin-top: 20px;
}

.des {
  .stat-item {
    padding: 8px 0;
    border-bottom: 1px dashed #ebeef5;
    font-size: 14px;

    &:last-child {
      border-bottom: none;
    }

    span {
      color: #606266;
    }

    .stat-value {
      color: #73c0fc;
      font-weight: 500;
      margin-left: 4px;
    }
  }
}

.card-header {
  h3 {
    margin: 0;
    font-size: 16px;
    color: #303133;
  }
}
</style>