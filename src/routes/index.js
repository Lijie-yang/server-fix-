const express = require('express')
const authRoutes = require('./authRoutes')
const hotelRoutes = require('./hotelRoutes')
require('dotenv').config()

const router = express.Router()
const API_PREFIX = process.env.API_PREFIX || '/api/v1'

// 挂载子路由
router.use('/auth', authRoutes)
router.use('/hotels', hotelRoutes)

// 健康检查接口
router.get('/health', (req, res) => {
  res.json({
    status: 'success',
    message: '智慧酒店接口服务运行正常',
    timestamp: new Date().getTime(),
    api_prefix: API_PREFIX,
  })
})

module.exports = {
  router,
  API_PREFIX,
}
