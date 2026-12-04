import { getDoc, doc } from 'firebase/firestore'
import { getIdTokenResult, type User } from 'firebase/auth'
import type { Firestore } from 'firebase/firestore'

const AUTHORIZED_ADMIN_UID = 'BnJAFdrZjgYMP3FxdhHDCL29aMF3'
const AUTHORIZED_ADMIN_EMAIL = 'kslawyhymw@gmail.com'

export async function isAuthorizedAdmin(user: User, firestore: Firestore | null) {
  const token = await getIdTokenResult(user)
  if (token.claims.admin === true) return true
  if (user.uid === AUTHORIZED_ADMIN_UID && user.email === AUTHORIZED_ADMIN_EMAIL) return true
  if (!firestore) return false
  try {
    const adminDocument = await getDoc(doc(firestore, 'admins', user.uid))
    return adminDocument.exists() && adminDocument.data().role === 'admin'
  } catch {
    return false
  }
}
