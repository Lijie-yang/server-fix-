const jwt = require('jsonwebtoken')
const { JWT_CONFIG } = require('../config/constants')
require('dotenv').config()

/**
 * 生成JWT Token
 * @param {Object} payload - 载荷（用户ID/角色）
 * @returns {string} Token字符串
 */
const generateToken = (payload) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET 未在.env中配置')
  }
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: JWT_CONFIG.EXPIRES_IN,
  })
}

/**
 * 验证JWT Token
 * @param {string} token - Token字符串
 * @returns {Object} 解码后的载荷
 */
const verifyToken = (token) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET 未在.env中配置')
  }
  return jwt.verify(token, process.env.JWT_SECRET)
}

module.exports = {
  generateToken,
  verifyToken,
}
