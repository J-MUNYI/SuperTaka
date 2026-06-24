import Africastalking from 'africastalking'

let smsClient = null

const initSMS = () => {
  const username = process.env.AFRICASTALKING_USERNAME
  const apiKey = process.env.AFRICASTALKING_API_KEY

  if (!username || !apiKey) {
    console.warn('⚠️  Africa\'s Talking credentials not set. SMS functionality disabled.')
    return null
  }

  const client = Africastalking({
    username,
    apiKey,
    format: 'json',
  })

  smsClient = client.SMS
  return smsClient
}

const getSMSClient = () => {
  if (!smsClient) {
    smsClient = initSMS()
  }
  return smsClient
}

const sendSMS = async (message, recipients, senderId) => {
  const client = getSMSClient()

  if (!client) {
    throw new Error('SMS client not initialized. Set AFRICASTALKING_USERNAME and AFRICASTALKING_API_KEY environment variables.')
  }

  try {
    const response = await client.send({
      message,
      to: recipients,
      from: senderId,
    })
    return response
  } catch (error) {
    throw error
  }
}

const sendBulkSMS = async (message, recipients, senderId) => {
  const client = getSMSClient()

  if (!client) {
    throw new Error('SMS client not initialized. Set AFRICASTALKING_USERNAME and AFRICASTALKING_API_KEY environment variables.')
  }

  try {
    const response = await client.send({
      message,
      to: recipients,
      from: senderId,
    })
    return response
  } catch (error) {
    throw error
  }
}

const sendSimulationSMS = async (message, recipients, senderId) => {
  const username = process.env.AFRICASTALKING_USERNAME || 'sandbox'
  const apiKey = process.env.AFRICASTALKING_API_KEY

  if (!apiKey) {
    throw new Error('API key not set.')
  }

  const apiUrl = 'https://sim.africastalking.com/version1/messaging/bulk'
  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    apiKey,
  }

  const data = {
    username,
    message,
    senderId,
    phoneNumbers: recipients,
  }

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`HTTP ${response.status}: ${errorText}`)
    }

    return await response.json()
  } catch (error) {
    throw error
  }
}

export { initSMS, getSMSClient, sendSMS, sendBulkSMS, sendSimulationSMS }
export default { initSMS, getSMSClient, sendSMS, sendBulkSMS, sendSimulationSMS }