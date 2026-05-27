"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Newspaper, Bot, Settings, ClipboardPen, Users } from "lucide-react"

const menuItems = [
  { href: "/admin/memo", label: "Служебные записки", icon: ClipboardPen },
  { href: "/admin/news", label: "Новости", icon: Newspaper, disabled: true },
  { href: "/admin/bots", label: "Боты", icon: Bot, disabled: true },
  { href: "/admin/users", label: "Пользователи", icon: Users },
  { href: "/admin/settings", label: "Настройки", icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="flex flex-col h-screen bg-sidebar border-r border-sidebar-border w-64">
      <div className="flex items-center h-16 px-4 border-b border-sidebar-border">
        <img 
          src="/LogoNCFU.png" 
          alt="НТИ" 
          className="h-10 w-auto"
        />
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.href && !item.disabled
          
          if (item.disabled) {
            return (
              <div
                key={item.href}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-muted-foreground/50 cursor-not-allowed"
                title="Раздел в разработке"
              >
                <item.icon className="w-5 h-5 shrink-0" />
                <span className="text-sm font-medium">{item.label}</span>
              </div>
            )
          }
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent"
              )}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="p-3 border-t border-sidebar-border">
        <p className="text-xs text-muted-foreground text-center">
          v1.0.0
        </p>
      </div>
    </aside>
  )
}
