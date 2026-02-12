// 响应状态码
const RESPONSE_CODES = {
  SUCCESS: 200, // 成功
  BAD_REQUEST: 400, // 参数错误
  UNAUTHORIZED: 401, // 未授权
  FORBIDDEN: 403, // 禁止访问
  NOT_FOUND: 404, // 资源不存在
  SERVER_ERROR: 500, // 服务器错误
}

// JWT配置
const JWT_CONFIG = {
  EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  REFRESH_EXPIRES_IN: '30d',
}

// 酒店星级限制
const HOTEL_STAR_LIMIT = {
  MIN: 1,
  MAX: 5,
}

module.exports = {
  RESPONSE_CODES,
  JWT_CONFIG,
  HOTEL_STAR_LIMIT,
}
