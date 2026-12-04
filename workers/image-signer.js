const JSON_HEADERS = { 'content-type': 'application/json; charset=utf-8' }
const AUTHORIZED_ADMIN_UID = 'BnJAFdrZjgYMP3FxdhHDCL29aMF3'
const AUTHORIZED_ADMIN_EMAIL = 'kslawyhymw@gmail.com'

function response(body, status, origin = '') {
  const headers = { ...JSON_HEADERS, vary: 'Origin' }
  if (origin) {
    headers['access-control-allow-origin'] = origin
    headers['access-control-allow-headers'] = 'authorization, content-type'
    headers['access-control-allow-methods'] = 'POST, OPTIONS'
  }
  return new Response(JSON.stringify(body), { status, headers })
}

function base64UrlToBytes(value) {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - value.length % 4) % 4)
  const binary = atob(base64)
  return Uint8Array.from(binary, (character) => character.charCodeAt(0))
}

function decodeJson(value) {
  return JSON.parse(new TextDecoder().decode(base64UrlToBytes(value)))
}

async function verifyFirebaseToken(token, env) {
  const parts = token.split('.')
  if (parts.length !== 3) throw new Error('invalid_token')
  const header = decodeJson(parts[0])
  const payload = decodeJson(parts[1])
  const now = Math.floor(Date.now() / 1000)
  if (header.alg !== 'RS256' || !header.kid || payload.aud !== env.FIREBASE_PROJECT_ID || payload.iss !== `https://securetoken.google.com/${env.FIREBASE_PROJECT_ID}` || !payload.sub || payload.sub.length > 128 || !Number.isInteger(payload.iat) || payload.iat > now || !Number.isInteger(payload.auth_time) || payload.auth_time > now || !Number.isInteger(payload.exp) || payload.exp <= now) throw new Error('invalid_token')

  const keysResponse = await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com', { cf: { cacheTtl: 3600 } })
  if (!keysResponse.ok) throw new Error('key_server_error')
  const keySet = await keysResponse.json()
  const signingKey = Array.isArray(keySet.keys) && keySet.keys.find((key) => key.kid === header.kid && key.kty === 'RSA' && key.alg === 'RS256')
  if (!signingKey) throw new Error('invalid_key')
  const keyData = await crypto.subtle.importKey('jwk', signingKey, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify'])
  const valid = await crypto.subtle.verify({ name: 'RSASSA-PKCS1-v1_5' }, keyData, base64UrlToBytes(parts[2]), new TextEncoder().encode(`${parts[0]}.${parts[1]}`))
  if (!valid) throw new Error('invalid_signature')
  return payload
}

async function isAuthorizedAdmin(payload, token, env) {
  if (payload.admin === true) return true
  if (payload.sub === AUTHORIZED_ADMIN_UID && payload.email === AUTHORIZED_ADMIN_EMAIL) return true

  const documentUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(env.FIREBASE_PROJECT_ID)}/databases/(default)/documents/admins/${encodeURIComponent(payload.sub)}`
  const adminResponse = await fetch(documentUrl, { headers: { authorization: `Bearer ${token}` } })
  if (!adminResponse.ok) return false
  const adminDocument = await adminResponse.json()
  return adminDocument.fields?.role?.stringValue === 'admin'
}

async function hmacSha1Hex(secret, value) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign'])
  const digest = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value))
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

export default {
  async fetch(request, env) {
    const configuredOrigin = String(env.ALLOWED_ORIGIN || '').replace(/\/$/, '')
    const requestOrigin = String(request.headers.get('origin') || '').replace(/\/$/, '')
    if (!configuredOrigin || requestOrigin !== configuredOrigin) return response({ error: 'origin_not_allowed' }, 403)

    if (request.method === 'OPTIONS') return new Response(null, {
      status: 204,
      headers: {
        'access-control-allow-origin': configuredOrigin,
        'access-control-allow-headers': 'authorization, content-type',
        'access-control-allow-methods': 'POST, OPTIONS',
        'vary': 'Origin',
      },
    })

    if (new URL(request.url).pathname !== '/sign' || request.method !== 'POST') return response({ error: 'not_found' }, 404, configuredOrigin)

    try {
      const authorization = request.headers.get('authorization') || ''
      if (!authorization.startsWith('Bearer ')) return response({ error: 'تسجيل الدخول مطلوب.' }, 401, configuredOrigin)
      const token = authorization.slice(7)
      const claims = await verifyFirebaseToken(token, env)
      if (!(await isAuthorizedAdmin(claims, token, env))) return response({ error: 'الحساب غير مخوّل لرفع الصور.' }, 403, configuredOrigin)
      const body = await request.json()
      const collection = body.collection
      const documentId = String(body.documentId || '')
      const contentType = String(body.contentType || '')
      if (!['programs', 'news', 'presenters'].includes(collection) || !/^[a-zA-Z0-9_-]{1,100}$/.test(documentId) || !['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(contentType)) return response({ error: 'بيانات الصورة غير صالحة.' }, 400, configuredOrigin)

      const timestamp = Math.floor(Date.now() / 1000)
      const folder = `kassala-radio/${collection}/${documentId}`
      const signature = await hmacSha1Hex(env.CLOUDINARY_API_SECRET, `folder=${folder}&timestamp=${timestamp}`)
      return response({ uploadUrl: `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/image/upload`, apiKey: env.CLOUDINARY_API_KEY, timestamp, signature, folder }, 200, configuredOrigin)
    } catch (error) {
      console.error(error)
      return response({ error: 'تعذر التحقق من صلاحية الرفع.' }, 403, configuredOrigin)
    }
  },
}
