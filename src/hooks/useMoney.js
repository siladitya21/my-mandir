import { useSyncExternalStore } from 'react'
import { balance, moneyVersion, subscribeMoney } from '../engine/account'

/** The money in hand (Infinity for the admin); the component redraws whenever it changes. */
export default function useMoney() {
  useSyncExternalStore(subscribeMoney, moneyVersion)
  return balance()
}
