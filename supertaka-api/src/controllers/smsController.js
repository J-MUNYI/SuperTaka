import { sendSMS, sendBulkSMS, sendSimulationSMS } from '../utils/sms.js'

export async function sendSingleSMS(req, res, next) {
  try {
    const { message, recipient, senderId } = req.body

    if (!message || !recipient || !senderId) {
      return res.status(400).json({
        success: false,
        message: 'message, recipient, and senderId are required.',
      })
    }

    const response = await sendSMS(message, [recipient], senderId)

    res.status(200).json({
      success: true,
      message: 'SMS sent successfully.',
      data: response,
    })
  } catch (error) {
    next(error)
  }
}

export async function sendBulkSMSEndpoint(req, res, next) {
  try {
    const { message, recipients, senderId } = req.body

    if (!message || !recipients || !senderId) {
      return res.status(400).json({
        success: false,
        message: 'message, recipients array, and senderId are required.',
      })
    }

    if (!Array.isArray(recipients) || recipients.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'recipients must be a non-empty array.',
      })
    }

    const response = await sendBulkSMS(message, recipients, senderId)

    res.status(200).json({
      success: true,
      message: 'Bulk SMS sent successfully.',
      data: response,
    })
  } catch (error) {
    next(error)
  }
}

export async function sendTestSMS(req, res, next) {
  try {
    const { message, recipients, senderId } = req.body

    if (!message || !recipients || !senderId) {
      return res.status(400).json({
        success: false,
        message: 'message, recipients, and senderId are required.',
      })
    }

    const response = await sendSimulationSMS(message, recipients, senderId)

    res.status(200).json({
      success: true,
      message: 'Test SMS sent via simulator.',
      data: response,
    })
  } catch (error) {
    next(error)
  }
}