"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Palette, Save, Check, Sun, Moon, Monitor } from "lucide-react"

type Theme = "light" | "dark" | "system"

export default function SettingsPage() {
  const [theme, setTheme] = useState<Theme>("dark")
  const [appearance, setAppearance] = useState({
    compactMode: false,
    showAvatars: true,
    animationsEnabled: true,
    fontSize: "medium",
  })
  const [saved, setSaved] = useState(false)

  // Load settings on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") as Theme | null
    const savedAppearance = localStorage.getItem("admin_appearance")
    
    if (savedTheme) {
      setTheme(savedTheme)
      applyTheme(savedTheme)
    } else {
      // Default to dark
      applyTheme("dark")
    }
    
    if (savedAppearance) {
      try {
        setAppearance(JSON.parse(savedAppearance))
      } catch {
        // ignore
      }
    }
  }, [])

  const applyTheme = (newTheme: Theme) => {
    const root = document.documentElement
    
    if (newTheme === "system") {
      const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches
      root.classList.toggle("dark", systemDark)
    } else {
      root.classList.toggle("dark", newTheme === "dark")
    }
  }

  const handleThemeChange = (newTheme: Theme) => {
    setTheme(newTheme)
    localStorage.setItem("theme", newTheme)
    applyTheme(newTheme)
  }

  const handleSaveAppearance = () => {
    localStorage.setItem("admin_appearance", JSON.stringify(appearance))
    
    // Apply font size
    const root = document.documentElement
    root.style.fontSize = appearance.fontSize === "small" ? "14px" : 
                          appearance.fontSize === "large" ? "18px" : "16px"
    
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Настройки</h1>
        <p className="text-muted-foreground">Настройки внешнего вида панели управления</p>
      </div>

      {/* Theme */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-primary" />
            Тема оформления
          </CardTitle>
          <CardDescription>
            Выберите тему интерфейса
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <Button
              variant={theme === "light" ? "default" : "outline"}
              onClick={() => handleThemeChange("light")}
              className="flex-1 flex items-center justify-center gap-2"
            >
              <Sun className="w-4 h-4" />
              Светлая
            </Button>
            <Button
              variant={theme === "dark" ? "default" : "outline"}
              onClick={() => handleThemeChange("dark")}
              className="flex-1 flex items-center justify-center gap-2"
            >
              <Moon className="w-4 h-4" />
              Тёмная
            </Button>
            <Button
              variant={theme === "system" ? "default" : "outline"}
              onClick={() => handleThemeChange("system")}
              className="flex-1 flex items-center justify-center gap-2"
            >
              <Monitor className="w-4 h-4" />
              Система
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Appearance */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-primary" />
            Внешний вид
          </CardTitle>
          <CardDescription>
            Настройте интерфейс под себя
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Компактный режим</Label>
              <p className="text-sm text-muted-foreground">
                Уменьшает отступы для отображения большего количества информации
              </p>
            </div>
            <Switch
              checked={appearance.compactMode}
              onCheckedChange={(checked) => 
                setAppearance({ ...appearance, compactMode: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Показывать аватары</Label>
              <p className="text-sm text-muted-foreground">
                Отображать аватары пользователей в списках
              </p>
            </div>
            <Switch
              checked={appearance.showAvatars}
              onCheckedChange={(checked) => 
                setAppearance({ ...appearance, showAvatars: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Анимации</Label>
              <p className="text-sm text-muted-foreground">
                Включить анимации переходов и эффекты
              </p>
            </div>
            <Switch
              checked={appearance.animationsEnabled}
              onCheckedChange={(checked) => 
                setAppearance({ ...appearance, animationsEnabled: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Размер шрифта</Label>
              <p className="text-sm text-muted-foreground">
                Размер текста в интерфейсе
              </p>
            </div>
            <Select
              value={appearance.fontSize}
              onValueChange={(value) => 
                setAppearance({ ...appearance, fontSize: value })
              }
            >
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="small">Маленький</SelectItem>
                <SelectItem value="medium">Средний</SelectItem>
                <SelectItem value="large">Большой</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button onClick={handleSaveAppearance} className="w-full sm:w-auto">
            {saved ? (
              <>
                <Check className="w-4 h-4 mr-2" />
                Сохранено
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Сохранить настройки
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
