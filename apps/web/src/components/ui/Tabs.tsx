import * as React from 'react'
import { cn } from '../../lib/cn'

const Tabs = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { value?: string; onValueChange?: (value: string) => void }
>(({ className, value, onValueChange, children, ...props }, ref) => {
  const [activeTab, setActiveTab] = React.useState(value ?? '')

  React.useEffect(() => {
    if (value !== undefined) setActiveTab(value)
  }, [value])

  return (
    <div ref={ref} className={cn('', className)} {...props}>
      {React.Children.map(children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(child, {
              activeTab,
              onTabChange: (tab: string) => {
                setActiveTab(tab)
                onValueChange?.(tab)
              },
            } as any)
          : child
      )}
    </div>
  )
})
Tabs.displayName = 'Tabs'

const TabsList = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn('inline-flex items-center justify-center rounded-lg border border-gray-200 bg-gray-50 p-1', className)}
    {...props}
  />
)

const TabsTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & { value?: string; activeTab?: string; onTabChange?: (tab: string) => void }
>(({ className, value, activeTab, onTabChange, ...props }, ref) => (
  <button
    ref={ref}
    className={cn(
      'inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50',
      activeTab === value ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-700 hover:text-gray-900',
      className
    )}
    onClick={() => onTabChange?.(value!)}
    {...props}
  />
))
TabsTrigger.displayName = 'TabsTrigger'

const TabsContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { value?: string; activeTab?: string }
>(({ className, value, activeTab, ...props }, ref) => (
  activeTab === value ? (
    <div ref={ref} className={cn('mt-2 ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2', className)} {...props} />
  ) : null
))
TabsContent.displayName = 'TabsContent'

export { Tabs, TabsList, TabsTrigger, TabsContent }
