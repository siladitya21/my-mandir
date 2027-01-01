import { useSyncExternalStore } from 'react'
import { adminVersion, subscribeAdmin } from '../engine/adminConfig'

/** Redraws the component whenever the admin changes something in Settings. */
export default function useAdminConfig() {
  return useSyncExternalStore(subscribeAdmin, adminVersion)
}
