<script setup lang="ts">
import useAuthStore from "@/stores/auth.ts";
import {useRouter} from "vue-router";
const router=useRouter();
const userStore=useAuthStore();
const username=userStore.username;
function handleCommand(command:string){
  if(command==='/login'){
    userStore.logout();
  }
  router.push(command);
}
</script>

<template>
<div class="top-header">
  <el-badge is-dot class="item mr20">
    <el-icon>
      <Bell />
    </el-icon>
  </el-badge>
  <el-avatar
      src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"
  />
  <el-dropdown class="ml20"  @command="handleCommand">
    <span class="el-dropdown-link">
      欢迎你，{{username}}
      <el-icon class="el-icon--right">
        <arrow-down />
      </el-icon>
    </span>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item command="/personal">个人中心</el-dropdown-item>
        <el-dropdown-item command="/login">退出登录</el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</div>
</template>

<style scoped>
.top-header{
  height: 60px;
  display: flex;
  justify-content: right;
  align-items: center;
  flex-direction: row;
  .item{
    margin-top: 10px;
  }
}
</style>