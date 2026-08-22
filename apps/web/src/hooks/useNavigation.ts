import { getNavigationConfig } from '../config/navigationConfig'

export function useNavigation(userRole?: string) {
  return getNavigationConfig(userRole)
}
