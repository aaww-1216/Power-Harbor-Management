<script setup lang="ts">
import logo from '@/assets/logo.png'
import {reactive, ref} from 'vue'
import type {FormInstance, FormRules} from "element-plus";
import useAuthStore from "@/stores/auth.ts"
import {useRouter} from "vue-router";
// 定义登录表单的类型--双向数据绑定
const loginForm = reactive<RuleForm>({
  username: '',
  password: ''
})
// 定义登录表单的验证规则--泛型
interface RuleForm {
  username: string
  password: string
}
const ruleFormRef=ref<FormInstance>()
// 登录表单的验证规则
const loginRules=reactive<FormRules< RuleForm>>({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 4, max: 8, message: '长度在4 到 8 个字符', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 10, message: '长度在 6 到 10 个字符', trigger: 'blur' }
  ]
})
const authStore=useAuthStore()
const router=useRouter()
function submitForm(ruleFormRef: FormInstance) {
  ruleFormRef.validate(async valid => {
    if (valid) {
      // 登录成功
      console.log('login.vue loginForm',loginForm)
      await  authStore.login(loginForm)
      router.push('/')
    } else {
      // 登录失败
      alert('登录失败')
    }
  })
}
</script>

<template>
<div class="bg">
  <div class="login">
    <div class="logo">
      <img :src="logo" alt="" width="70px"/>
      <p class="ml20">动力港能源管理平台</p>
    </div>
    <el-form :model="loginForm" :rules="loginRules" ref="ruleFormRef">
      <el-form-item prop="username">
        <el-input placeholder="请输入用户名" prefix-icon="User" v-model="loginForm.username" ></el-input>
      </el-form-item>
      <el-form-item prop="password">
        <el-input placeholder="请输入密码" type="password" prefix-icon="Lock"
        v-model="loginForm.password"></el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="submitForm(ruleFormRef as FormInstance)" style="width: 100%">登录</el-button>
      </el-form-item>
    </el-form>
  </div>
</div>
</template>

<style scoped lang="less">
  .bg {
    background: url("@/assets/bg.png") no-repeat;
    background-size: cover;
    width: 100%;
    height: 100vh;
    position: relative;
    .login {
      width: 600px;
      height: 400px;
      padding: 50px;
      box-shadow: 0 0 10px 10px #f4f4f4;
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      left: 10%;
      .logo{
        margin-bottom: 40px;
        display: flex;// 弹性布局
        flex-direction:row;// 横向
        align-items: center;// 垂直居中
        justify-content: center;// 水平居中
        p{
          font-size: 2em;
          color: #0e3594;
          font-weight: bold;
        }
      }
    }
  }
</style>