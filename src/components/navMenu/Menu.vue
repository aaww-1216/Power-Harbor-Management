<script setup lang="ts">
import MenuItem from "@/components/navMenu/MenuItem.vue";
import useAuthStore from "@/stores/auth.ts";
import logo from "@/assets/logo.png";
const authStore=useAuthStore();
const menulist=authStore.menu;
</script>

<template>
  <el-menu
      :default-active="$route.path"
      class="el-menu-vertical-demo"
      :router="true"
  >

    <div class="logo">
      <img :src="logo" alt="动力港" width="34px">
      <h1>动力港</h1>
    </div>
    <menu-item v-for="item in menulist" :key="item.name" :item="item" />
  </el-menu>
</template>

<style scoped>
.el-menu{
  border-right: none;
  .logo{
    height: 70px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: row;
    h1{
      margin-left: 10px;
      font-size: 26px;
    }
  }
}
</style>