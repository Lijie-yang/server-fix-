const prisma = require('../utils/prisma')
const response = require('../utils/response')

/**
 * 创建酒店（仅商户）
 */
exports.createHotel = async (req, res) => {
  try {
    const {
      nameCn,
      nameEn,
      address,
      star,
      roomType,
      price,
      openTime,
      attractions,
      traffic,
      discount,
    } = req.body
    const merchantId = req.user.id

    const hotel = await prisma.hotel.create({
      data: {
        nameCn,
        nameEn,
        address,
        star,
        roomType: roomType || [],
        price,
        openTime: openTime || '',
        attractions: attractions || [],
        traffic: traffic || '',
        discount: discount || null,
        status: 'pending',
        merchantId,
      },
    })

    return response.success(res, '酒店创建成功，待管理员审核', hotel)
  } catch (err) {
    console.error('创建酒店失败：', err)
    return response.serverError(res)
  }
}

/**
 * 查询酒店列表（支持分页/筛选）
 */
exports.getHotels = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query
    const skip = (page - 1) * limit

    // 构建查询条件
    const where = {}
    if (status) where.status = status
    // 商户只能看自己的酒店
    if (req.user?.role === 'merchant') where.merchantId = req.user.id

    const [hotels, total] = await Promise.all([
      prisma.hotel.findMany({
        where,
        skip: Number(skip),
        take: Number(limit),
        orderBy: { createTime: 'desc' },
        include: { merchant: { select: { username: true } } },
      }),
      prisma.hotel.count({ where }),
    ])

    return response.success(res, '查询酒店列表成功', {
      hotels,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (err) {
    console.error('查询酒店列表失败：', err)
    return response.serverError(res)
  }
}

/**
 * 查询酒店详情
 */
exports.getHotelById = async (req, res) => {
  try {
    const { id } = req.params

    const hotel = await prisma.hotel.findUnique({
      where: { id },
      include: { merchant: { select: { username: true, id: true } } },
    })

    if (!hotel) {
      return response.notFound(res, '酒店不存在')
    }

    // 商户只能看自己的酒店
    if (req.user.role === 'merchant' && hotel.merchantId !== req.user.id) {
      return response.forbidden(res, '无权限查看该酒店')
    }

    return response.success(res, '查询酒店详情成功', hotel)
  } catch (err) {
    console.error('查询酒店详情失败：', err)
    return response.serverError(res)
  }
}

/**
 * 修改酒店信息（仅商户）
 */
exports.updateHotel = async (req, res) => {
  try {
    const { id } = req.params
    const updateData = req.body
    const merchantId = req.user.id

    // 检查酒店是否存在
    const hotel = await prisma.hotel.findUnique({ where: { id } })
    if (!hotel) return response.notFound(res, '酒店不存在')

    // 检查权限
    if (hotel.merchantId !== merchantId) {
      return response.forbidden(res, '无权限修改该酒店')
    }

    // 禁止修改审核状态
    if (updateData.status) delete updateData.status

    const updatedHotel = await prisma.hotel.update({
      where: { id },
      data: updateData,
    })

    return response.success(res, '酒店修改成功', updatedHotel)
  } catch (err) {
    console.error('修改酒店失败：', err)
    return response.serverError(res)
  }
}

/**
 * 删除酒店（仅商户）
 */
exports.deleteHotel = async (req, res) => {
  try {
    const { id } = req.params
    const merchantId = req.user.id

    // 检查酒店是否存在
    const hotel = await prisma.hotel.findUnique({ where: { id } })
    if (!hotel) return response.notFound(res, '酒店不存在')

    // 检查权限
    if (hotel.merchantId !== merchantId) {
      return response.forbidden(res, '无权限删除该酒店')
    }

    await prisma.hotel.delete({ where: { id } })

    return response.success(res, '酒店删除成功')
  } catch (err) {
    console.error('删除酒店失败：', err)
    return response.serverError(res)
  }
}

/**
 * 审核酒店（仅管理员）
 */
exports.auditHotel = async (req, res) => {
  try {
    const { id } = req.params
    const { status, rejectReason } = req.body

    // 校验审核状态
    if (!['passed', 'rejected'].includes(status)) {
      return response.badRequest(res, '审核状态只能是passed或rejected')
    }

    const hotel = await prisma.hotel.findUnique({ where: { id } })
    if (!hotel) return response.notFound(res, '酒店不存在')

    const updatedHotel = await prisma.hotel.update({
      where: { id },
      data: {
        status,
        rejectReason: status === 'rejected' ? rejectReason : null,
      },
    })

    const msg = status === 'passed' ? '酒店审核通过' : '酒店审核驳回'
    return response.success(res, msg, updatedHotel)
  } catch (err) {
    console.error('审核酒店失败：', err)
    return response.serverError(res)
  }
}
