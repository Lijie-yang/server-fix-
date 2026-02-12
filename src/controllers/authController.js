const bcrypt = require('bcryptjs')
const prisma = require('../utils/prisma')
const { generateToken } = require('../utils/jwt')
const response = require('../utils/response')

/**
 * 商户/管理员注册
 */
exports.register = async (req, res) => {
  try {
    const { username, password, role = 'merchant' } = req.body

    // 检查用户名是否已存在
    const existingUser = await prisma.user.findUnique({
      where: { username },
    })
    if (existingUser) {
      return response.badRequest(res, '用户名已存在')
    }

    // 密码加密
    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)

    // 创建用户
    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        role,
      },
      select: { id: true, username: true, role: true }, // 隐藏密码
    })

    // 生成Token
    const token = generateToken({ id: user.id, role: user.role })

    return response.success(res, '注册成功', {
      user,
      token,
    })
  } catch (err) {
    console.error('注册失败：', err)
    return response.serverError(res)
  }
}

/**
 * 登录
 */
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body

    // 检查用户是否存在
    const user = await prisma.user.findUnique({
      where: { username },
    })
    if (!user) {
      return response.badRequest(res, '用户名或密码错误')
    }

    // 验证密码
    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return response.badRequest(res, '用户名或密码错误')
    }

    // 生成Token
    const token = generateToken({ id: user.id, role: user.role })

    // 隐藏密码
    const { password: _, ...userInfo } = user

    return response.success(res, '登录成功', {
      user: userInfo,
      token,
    })
  } catch (err) {
    console.error('登录失败：', err)
    return response.serverError(res)
  }
}

/**
 * 刷新Token
 */
exports.refreshToken = async (req, res) => {
  try {
    const { id, role } = req.user
    const newToken = generateToken({ id, role })
    return response.success(res, 'Token刷新成功', { token: newToken })
  } catch (err) {
    console.error('刷新Token失败：', err)
    return response.serverError(res)
  }
}

/**
 * 退出登录（前端清除Token即可）
 */
exports.logout = async (req, res) => {
  try {
    return response.success(res, '退出登录成功')
  } catch (err) {
    console.error('退出登录失败：', err)
    return response.serverError(res)
  }
}
