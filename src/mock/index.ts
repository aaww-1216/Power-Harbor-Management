import Mock from 'mockjs'
//1.声明延时等设置
Mock.setup({
    timeout: '500-1000'
})
const menulist = [
    {
        name: "数据看板",
        url: "/dashboard",
        icon: "DataLine"
    },
    {
        name: "充电站管理",
        url: "/chargingstation",
        icon: "Lightning",
        children: [
            {
                name: "充电站监控",
                url: "/chargingstation/monitor",
                icon: "VideoCamera"
            },
            {
                name: "营收统计",
                url: "/chargingstation/revenue",
                icon: "DataAnalysis"
            },
            {
                name: "充电桩管理",
                url: "/chargingstation/fault",
                icon: "Warning"
            }
        ]
    },
    {
        name: "电子地图",
        url: "/map",
        icon: "MapLocation"
    },
    {
        name: "运营管理",
        url: "/operations",
        icon: "Files",
        children: [
            {
                name: "订单管理",
                url: "/operations/orders",
                icon: "DocumentCopy",
            },
            {
                name: "订单详情",
                url: "/operations/detail",
                icon: "Share"
            },
            {
                name: "计费管理",
                url: "/operations/total",
                icon: "Money"
            },
        ]
    },
    {
        name: "报警管理",
        url: "/alarm",
        icon: "Phone"
    },
    {
        name: "会员卡管理",
        url: "/equipment",
        icon: "Magnet"
    },
    {
        name: "招商管理",
        url: "/document",
        icon: "Document"
    },
    {
        name: "系统设置",
        url: "/system",
        icon: "Setting"
    },

    {
        name: "个人中心",
        url: "/personal",
        icon: "User"
    },
]
//运营专员权限菜单
const menulist2 = [
    {
        name: "数据看板",
        url: "/dashboard",
        icon: "DataLine"
    },
    {
        name: "充电站管理",
        url: "/chargingstation",
        icon: "Lightning",
        children: [
            {
                name: "充电站监控",
                url: "/chargingstation/monitor",
                icon: "VideoCamera"
            },
            {
                name: "营收统计",
                url: "/chargingstation/revenue",
                icon: "DataAnalysis"
            },
            {
                name: "充电桩管理",
                url: "/chargingstation/fault",
                icon: "Warning"
            }
        ]
    },
    {
        name: "电子地图",
        url: "/map",
        icon: "MapLocation"
    },
    {
        name: "运营管理",
        url: "/operations",
        icon: "Files",
        children: [
            {
                name: "订单管理",
                url: "/operations/orders",
                icon: "DocumentCopy",
            },
            {
                name: "订单详情",
                url: "/operations/detail",
                icon: "Share"
            },
            {
                name: "计费管理",
                url: "/operations/total",
                icon: "Money"
            },
        ]
    },
    {
        name: "报警管理",
        url: "/alarm",
        icon: "Phone"
    },
    {
        name: "会员卡管理",
        url: "/equipment",
        icon: "Magnet"
    },
    {
        name: "个人中心",
        url: "/personal",
        icon: "User"
    },
]
//2.接收请求参数，根据参数返回数据
Mock.mock("https://www.demo.com/login", 'post', (params:any) => {
    const {username,password}=JSON.parse(params.body)
//     判断用户名密码是否正确
    if(username==='admin'&&password==='admin666'){
        return {
            code:200,
            message:'登录成功',
            data:{
                token:'mock-admin-token-123456',
                menu:menulist,
                user:{
                    roles:['admin'],
                    username:'雷君'
                }

            }
        }
    }else if(username==='user'&&password==='user666'){
        return {
            code:200,
            message:'登录成功',
            data:{
                token:'mock-user-token-123456',
                menu:menulist2,
                user:{
                    roles:['用户'],
                    username:'王小虎'
                }
            }
        }
    }else{
        return {
            code:400,
            message:'用户名或密码错误',
            data:null
        }
    }
})