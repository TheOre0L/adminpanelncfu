"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Bot, Plus, Settings, Trash2, Play, Pause, Activity, Clock, Send } from "lucide-react"

interface BotConfig {
  id: string
  name: string
  platform: "telegram" | "vk" | "twitter" | "facebook"
  status: "active" | "paused" | "error"
  postsPerDay: number
  lastPost: string
  totalPosts: number
  apiKey?: string
}

const platformConfig = {
  telegram: { name: "Telegram", color: "bg-blue-500/20 text-blue-400" },
  vk: { name: "ВКонтакте", color: "bg-blue-600/20 text-blue-300" },
  twitter: { name: "Twitter/X", color: "bg-foreground/20 text-foreground" },
  facebook: { name: "Facebook", color: "bg-blue-700/20 text-blue-400" },
}

const statusConfig = {
  active: { label: "Активен", color: "bg-success/20 text-success" },
  paused: { label: "Приостановлен", color: "bg-warning/20 text-warning" },
  error: { label: "Ошибка", color: "bg-destructive/20 text-destructive" },
}

const mockBots: BotConfig[] = [
  {
    id: "1",
    name: "Новости компании",
    platform: "telegram",
    status: "active",
    postsPerDay: 5,
    lastPost: "2024-01-15 14:30",
    totalPosts: 156
  },
  {
    id: "2",
    name: "Продуктовые обновления",
    platform: "vk",
    status: "active",
    postsPerDay: 3,
    lastPost: "2024-01-15 12:00",
    totalPosts: 89
  },
  {
    id: "3",
    name: "Пресс-релизы",
    platform: "twitter",
    status: "paused",
    postsPerDay: 2,
    lastPost: "2024-01-14 18:45",
    totalPosts: 234
  },
  {
    id: "4",
    name: "Корпоративный блог",
    platform: "facebook",
    status: "error",
    postsPerDay: 4,
    lastPost: "2024-01-13 09:15",
    totalPosts: 67
  },
]

export default function BotsPage() {
  const [bots, setBots] = useState<BotConfig[]>(mockBots)
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [newBot, setNewBot] = useState({
    name: "",
    platform: "telegram" as BotConfig["platform"],
    postsPerDay: 3,
    apiKey: ""
  })

  const handleToggleBot = (botId: string) => {
    setBots(bots.map(bot => {
      if (bot.id === botId) {
        return {
          ...bot,
          status: bot.status === "active" ? "paused" : "active"
        }
      }
      return bot
    }))
  }

  const handleDeleteBot = (botId: string) => {
    setBots(bots.filter(bot => bot.id !== botId))
  }

  const handleAddBot = () => {
    if (!newBot.name.trim()) return

    const bot: BotConfig = {
      id: Date.now().toString(),
      name: newBot.name,
      platform: newBot.platform,
      status: "paused",
      postsPerDay: newBot.postsPerDay,
      lastPost: "-",
      totalPosts: 0,
      apiKey: newBot.apiKey
    }

    setBots([...bots, bot])
    setNewBot({ name: "", platform: "telegram", postsPerDay: 3, apiKey: "" })
    setIsAddOpen(false)
  }

  const activeCount = bots.filter(b => b.status === "active").length
  const totalPosts = bots.reduce((acc, b) => acc + b.totalPosts, 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Боты</h1>
          <p className="text-muted-foreground">Управление ботами для публикации в соц. сети</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Добавить бота
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Добавить нового бота</DialogTitle>
              <DialogDescription>
                Настройте бота для автоматической публикации новостей
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Название бота</Label>
                <Input
                  placeholder="Например: Новости компании"
                  value={newBot.name}
                  onChange={(e) => setNewBot({ ...newBot, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Платформа</Label>
                <Select
                  value={newBot.platform}
                  onValueChange={(value: BotConfig["platform"]) => 
                    setNewBot({ ...newBot, platform: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="telegram">Telegram</SelectItem>
                    <SelectItem value="vk">ВКонтакте</SelectItem>
                    <SelectItem value="twitter">Twitter/X</SelectItem>
                    <SelectItem value="facebook">Facebook</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Публикаций в день</Label>
                <Input
                  type="number"
                  min={1}
                  max={20}
                  value={newBot.postsPerDay}
                  onChange={(e) => setNewBot({ ...newBot, postsPerDay: parseInt(e.target.value) || 1 })}
                />
              </div>
              <div className="space-y-2">
                <Label>API ключ</Label>
                <Input
                  type="password"
                  placeholder="Введите API ключ платформы"
                  value={newBot.apiKey}
                  onChange={(e) => setNewBot({ ...newBot, apiKey: e.target.value })}
                />
              </div>
              <Button onClick={handleAddBot} className="w-full" disabled={!newBot.name.trim()}>
                Добавить бота
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-card border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-primary/20">
                <Bot className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{bots.length}</p>
                <p className="text-sm text-muted-foreground">Всего ботов</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-success/20">
                <Activity className="w-6 h-6 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{activeCount}</p>
                <p className="text-sm text-muted-foreground">Активных</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-chart-2/20">
                <Send className="w-6 h-6 text-chart-2" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{totalPosts}</p>
                <p className="text-sm text-muted-foreground">Всего публикаций</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4">
        {bots.length === 0 ? (
          <Card className="bg-card border-border">
            <CardContent className="py-12 text-center">
              <Bot className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground">Боты не настроены</p>
              <Button variant="outline" className="mt-4" onClick={() => setIsAddOpen(true)}>
                Добавить первого бота
              </Button>
            </CardContent>
          </Card>
        ) : (
          bots.map((bot) => (
            <Card key={bot.id} className="bg-card border-border">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-secondary">
                      <Bot className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{bot.name}</CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${platformConfig[bot.platform].color}`}>
                          {platformConfig[bot.platform].name}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${statusConfig[bot.status].color}`}>
                          {statusConfig[bot.status].label}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={bot.status === "active"}
                      onCheckedChange={() => handleToggleBot(bot.id)}
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Send className="w-4 h-4" />
                    <span>{bot.postsPerDay} публ./день</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>Последняя: {bot.lastPost}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    <span>Всего: {bot.totalPosts} публикаций</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleToggleBot(bot.id)}
                  >
                    {bot.status === "active" ? (
                      <>
                        <Pause className="w-4 h-4 mr-2" />
                        Приостановить
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 mr-2" />
                        Запустить
                      </>
                    )}
                  </Button>
                  <Button variant="outline" size="sm">
                    <Settings className="w-4 h-4 mr-2" />
                    Настройки
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive ml-auto"
                    onClick={() => handleDeleteBot(bot.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
