const { RESPONSE_CODES } = require('../config/constants')

/**
 * 核心响应方法
 * @param {Object} res - Express响应对象
 * @param {number} code - 业务状态码
 * @param {string} msg - 提示信息
 * @param {any} data - 响应数据
 */
const sendResponse = (res, code, msg, data = null) => {
  // 映射业务码到HTTP状态码
  let httpStatus = 200
  switch (code) {
    case RESPONSE_CODES.BAD_REQUEST:
      httpStatus = 400
      break
    case RESPONSE_CODES.UNAUTHORIZED:
      httpStatus = 401
      break
    case RESPONSE_CODES.FORBIDDEN:
      httpStatus = 403
      break
    case RESPONSE_CODES.NOT_FOUND:
      httpStatus = 404
      break
    case RESPONSE_CODES.SERVER_ERROR:
      httpStatus = 500
      break
  }

  return res.status(httpStatus).json({
    code,
    msg,
    data,
    timestamp: new Date().getTime(),
  })
}

// 快捷响应方法
module.exports = {
  sendResponse,
  success: (res, msg = '操作成功', data = null) =>
    sendResponse(res, RESPONSE_CODES.SUCCESS, msg, data),
  badRequest: (res, msg = '参数错误') => sendResponse(res, RESPONSE_CODES.BAD_REQUEST, msg),
  unauthorized: (res, msg = '请先登录') => sendResponse(res, RESPONSE_CODES.UNAUTHORIZED, msg),
  forbidden: (res, msg = '无权限操作') => sendResponse(res, RESPONSE_CODES.FORBIDDEN, msg),
  notFound: (res, msg = '资源不存在') => sendResponse(res, RESPONSE_CODES.NOT_FOUND, msg),
  serverError: (res, msg = '服务器内部错误') => sendResponse(res, RESPONSE_CODES.SERVER_ERROR, msg),
}
