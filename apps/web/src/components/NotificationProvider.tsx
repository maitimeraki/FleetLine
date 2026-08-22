import { Toaster, toast } from 'sonner'
import { useNotificationStore } from '../stores/notificationStore'
import { useEffect } from 'react'

export function NotificationProvider() {
  const notifications = useNotificationStore((state: any) => state.notifications)
  const removeNotification = useNotificationStore((state: any) => state.removeNotification)

  useEffect(() => {
    notifications.forEach((notif: any) => {
      const showFn = toast[notif.type as keyof typeof toast] || toast
      showFn(notif.message, {
        onAutoClose: () => removeNotification(notif.id),
      })
    })
  }, [notifications, removeNotification])

  return <Toaster />
}
