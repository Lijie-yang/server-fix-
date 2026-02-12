const express = require('express')
const router = express.Router()
const { register, login, refreshToken, logout } = require('../controllers/authController')
const { registerRules, loginRules, validate } = require('../middleware/validator')
const { protect } = require('../middleware/auth')

// 注册
router.post('/register', registerRules, validate, register)

// 登录
router.post('/login', loginRules, validate, login)

// 刷新Token（需登录）
router.post('/refresh-token', protect, refreshToken)

// 退出登录（需登录）
router.post('/logout', protect, logout)

// 获取当前用户信息（需登录）
router.get('/me', protect, (req, res) => {
  return response.success(res, '获取用户信息成功', req.user)
})

module.exports = router
