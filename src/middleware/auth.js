const { verifyToken } = require('../utils/jwt')
const prisma = require('../utils/prisma')
const response = require('../utils/response')
require('dotenv').config()

/**
 * 验证登录状态（Token）
 */
exports.protect = async (req, res, next) => {
  try {
    // 1. 获取Token
    let token
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1]
    }
    if (!token) {
      return response.unauthorized(res, '请先登录')
    }

    // 2. 验证Token
    const decoded = verifyToken(token)

    // 3. 查询用户是否存在
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
    })
    if (!user) {
      return response.unauthorized(res, '用户不存在或已删除')
    }

    // 4. 挂载用户信息到req
    req.user = {
      id: user.id,
      username: user.username,
      role: user.role,
    }
    next()
  } catch (err) {
    console.error('认证失败：', err.message)
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return response.unauthorized(res, 'Token失效，请重新登录')
    }
    return response.serverError(res)
  }
}

/**
 * 权限控制（限制角色访问）
 * @param  {...string} roles - 允许的角色（merchant/admin）
 */
exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return response.forbidden(res, '无权限执行该操作')
    }
    next()
  }
}
