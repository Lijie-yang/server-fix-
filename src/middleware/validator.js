const { body, validationResult } = require('express-validator')
const response = require('../utils/response')
const { HOTEL_STAR_LIMIT } = require('../config/constants')

// 注册参数验证
exports.registerRules = [
  body('username')
    .notEmpty()
    .withMessage('用户名不能为空')
    .isLength({ min: 3 })
    .withMessage('用户名至少3位'),
  body('password')
    .notEmpty()
    .withMessage('密码不能为空')
    .isLength({ min: 6 })
    .withMessage('密码至少6位'),
  body('role').optional().isIn(['merchant', 'admin']).withMessage('角色只能是merchant或admin'),
]

// 登录参数验证
exports.loginRules = [
  body('username').notEmpty().withMessage('用户名不能为空'),
  body('password').notEmpty().withMessage('密码不能为空'),
]

// 酒店创建参数验证
exports.hotelCreateRules = [
  body('nameCn').notEmpty().withMessage('酒店中文名不能为空'),
  body('nameEn').notEmpty().withMessage('酒店英文名不能为空'),
  body('address').notEmpty().withMessage('酒店地址不能为空'),
  body('star')
    .isInt({ min: HOTEL_STAR_LIMIT.MIN, max: HOTEL_STAR_LIMIT.MAX })
    .withMessage(`星级必须是${HOTEL_STAR_LIMIT.MIN}-${HOTEL_STAR_LIMIT.MAX}的整数`),
  body('price').isFloat({ min: 0 }).withMessage('价格必须是正数'),
]

// 酒店更新参数验证
exports.hotelUpdateRules = [
  body('nameCn').optional().notEmpty().withMessage('酒店中文名不能为空'),
  body('star')
    .optional()
    .isInt({ min: HOTEL_STAR_LIMIT.MIN, max: HOTEL_STAR_LIMIT.MAX })
    .withMessage(`星级必须是${HOTEL_STAR_LIMIT.MIN}-${HOTEL_STAR_LIMIT.MAX}的整数`),
  body('price').optional().isFloat({ min: 0 }).withMessage('价格必须是正数'),
]

// 验证结果处理
exports.validate = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    const msg = errors.array()[0].msg
    return response.badRequest(res, msg)
  }
  next()
}
