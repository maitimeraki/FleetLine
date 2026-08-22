import * as React from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '../../lib/cn'

const Select = ({ children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { children?: React.ReactNode }) => (
  <div className="relative w-full">
    <select
      className={cn(
        'flex h-10 w-full appearance-none rounded-md border border-gray-300 bg-white py-2 pl-3 pr-8 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50'
      )}
      {...props}
    >
      {children}
    </select>
    <ChevronDown className="pointer-events-none absolute right-2 top-3 h-4 w-4 text-gray-400" />
  </div>
)

export { Select }
