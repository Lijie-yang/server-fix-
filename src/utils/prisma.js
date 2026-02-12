const { PrismaClient } = require('@prisma/client')

// 单例模式：避免热重载重复创建客户端
let prisma

if (process.env.NODE_ENV === 'development') {
  // 开发环境挂载到global，防止nodemon重启重复创建
  if (!global.prisma) {
    global.prisma = new PrismaClient({
      log: ['query', 'info'], // 打印SQL日志，便于调试
    })
  }
  prisma = global.prisma
} else {
  // 生产环境直接创建
  prisma = new PrismaClient()
}

// 连接数据库并输出日志
prisma
  .$connect()
  .then(() => console.log('✅ Prisma 连接 MongoDB 成功'))
  .catch((err) => {
    console.error('❌ Prisma 连接 MongoDB 失败：', err.message)
    process.exit(1) // 连接失败直接退出
  })

module.exports = prisma
