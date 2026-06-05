import {defineStore} from "pinia";
import {loginApi} from "@/api/user.ts";

 const useAuthStore = defineStore('auth', {
    state: () => ({
      token: sessionStorage.getItem('token')||'',
      roles:JSON.parse(sessionStorage.getItem('roles')||'[]'),
      menu: JSON.parse(sessionStorage.getItem('menu')||'[]'),
      username: sessionStorage.getItem('username')||''
    }),
  actions: {
      async login(params:{username:string,password:string}) {
          const res=await loginApi(params)
          console.log('auth.ts  res',res)
          try {
              //1.解构数据
              const {token,menu,user:{roles,username}}=res.data
              //2.更新状态
              this.token=token
              this.menu=menu
              this.username=username
              this.roles=roles
              //3.保存到本地会话
              sessionStorage.setItem('token',token)
              sessionStorage.setItem('menu',JSON.stringify(menu))
              sessionStorage.setItem('username',username)
              sessionStorage.setItem('roles',JSON.stringify(roles))
          } catch (error) {
              console.log('auth.ts  error', error)
          }

    },
      logout(){
          sessionStorage.clear();
          this.token=''
          this.menu=[]
          this.username=''
          this.roles=[]
      }
  }
})
export default useAuthStore;