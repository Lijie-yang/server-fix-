const express = require('express')
const router = express.Router()
const {
  createHotel,
  getHotels,
  getHotelById,
  updateHotel,
  deleteHotel,
  auditHotel,
} = require('../controllers/hotelController')
const { hotelCreateRules, hotelUpdateRules, validate } = require('../middleware/validator')
const { protect, restrictTo } = require('../middleware/auth')

// 创建酒店（仅商户）
router.post('/', protect, restrictTo('merchant'), hotelCreateRules, validate, createHotel)

// 查询酒店列表（登录用户均可）
router.get('/', protect, getHotels)

// 查询酒店详情（登录用户均可）
router.get('/:id', protect, getHotelById)

// 修改酒店（仅商户）
router.put('/:id', protect, restrictTo('merchant'), hotelUpdateRules, validate, updateHotel)

// 删除酒店（仅商户）
router.delete('/:id', protect, restrictTo('merchant'), deleteHotel)

// 审核酒店（仅管理员）
router.patch('/:id/audit', protect, restrictTo('admin'), auditHotel)

module.exports = router
