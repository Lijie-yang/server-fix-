const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')
const { router, API_PREFIX } = require('./routes')
const prisma = require('./utils/prisma') // 触发Prisma数据库连接

// 初始化环境变量
dotenv.config()

// 创建Express实例
const app = express()
const PORT = process.env.PORT || 3000

// 全局中间件
app.use(cors()) // 允许跨域（前端调用必备）
app.use(express.json()) // 解析JSON请求体
app.use(express.urlencoded({ extended: true })) // 解析表单请求

// 挂载路由
app.use(API_PREFIX, router)

// 根路径健康检查
app.get('/', (req, res) => {
  res.json({
    code: 200,
    msg: '智慧酒店接口服务运行正常',
    data: {
      apiPrefix: API_PREFIX,
      prismaVersion: '6.3.0',
      database: 'MongoDB connected',
    },
  })
})

// 全局错误处理中间件
app.use((err, req, res, next) => {
  console.error('全局错误：', err.stack)
  res.status(500).json({
    code: 500,
    msg: '服务器内部错误',
    data: process.env.NODE_ENV === 'development' ? err.message : null,
  })
})

// 启动服务器（确保数据库连接成功后启动）
prisma
  .$connect()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 服务器启动成功: http://localhost:${PORT}`)
      console.log(`📚 接口前缀: ${API_PREFIX}`)
      console.log(`🔧 ORM: Prisma 6.3.0`)
    })
  })
  .catch((err) => {
    console.error('❌ 数据库连接失败，服务器启动终止：', err.message)
    process.exit(1)
  })
