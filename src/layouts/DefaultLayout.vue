<script setup lang="ts">
import Menu from '@/components/navMenu/Menu.vue'
import TopHeader from "@/components/topHeader/TopHeader.vue";
import TabsLayout from "@/layouts/TabsLayout.vue";
</script>

<template>
  <el-container>
    <el-aside width="200px">
      <Menu></Menu>
    </el-aside>
    <el-container>
      <el-header>
        <top-header></top-header>
      </el-header>
      <el-main>
        <tabs-layout></tabs-layout>

      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.el-aside{
  height: 100vh;
  box-shadow: 10px 0 8px -2px rgba(0, 0, 0, 0.2);
}
.el-main{
  height: 80vh;
}
.el-aside,.el-header{
  background-color: #fff;
}
</style>