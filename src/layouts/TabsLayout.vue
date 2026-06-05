<script setup lang="ts">
import {useTabsStore} from "@/stores/tabs.ts";
import {storeToRefs} from "pinia";
import {useRouter,useRoute} from "vue-router";
import useAuthStore from "@/stores/auth.ts";
//保持解构数据的响应式
const tabsStore = useTabsStore();
const { tabs, currentTab } = storeToRefs(tabsStore);
const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
// 查找当前路由对应的标签
function findTabByUrl(arr:any, url:string){
  for (const arrElement of arr) {
    if (arrElement.url === url) return arrElement;
    if (arrElement.children && arrElement.children.length > 0) {
      const result:any = findTabByUrl(arrElement.children, url);
      if (result) {
        return result;
      }
    }
  }
  return null;
}
const {menu} = storeToRefs(authStore);
const {name,url,icon} = findTabByUrl(menu.value, route.path);
tabsStore.addTab({name, url, icon})
tabsStore.setCurrentTab(name, url)

function handleTabClick(tab: any) {
  //跳转到当前标签对应的路由
  // console.log(tab.props);
  router.push(tab.props.name);
  tabsStore.setCurrentTab(tab.props.label, tab.props.name);
  // tabsStore.addTab(tab);
}
function handleTabRemove(url: any) {
  tabsStore.removeTab(url);
  router.push(currentTab.value.url);
}
</script>

<template>
  <el-tabs type="card" :closable="true" @tab-click="handleTabClick" @tab-remove="handleTabRemove" v-model="currentTab.url">
    <el-tab-pane v-for="item in tabs" :key="item.url" :name="item.url" :label="item.name">
      <template #label>
        <span class="custom-tabs-label">
          <el-icon><component :is="item.icon" /></el-icon>
          <span>&nbsp;{{ item.name }}</span>
        </span>
      </template>
    </el-tab-pane>
  </el-tabs>
  <router-view></router-view>
</template>

<style scoped>
:deep(.is-active),
:deep(.el-tabs__item:hover)
 {
  color: #fff !important;
  background-color: #2288ff;
}
</style>