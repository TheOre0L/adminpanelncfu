"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, Calendar, Eye, Newspaper, ExternalLink } from "lucide-react"

interface NewsItem {
  id: string
  title: string
  excerpt: string
  publishedAt: string
  category: string
  views: number
  imageUrl?: string
  source: string
  status: "published" | "scheduled" | "draft"
}

const mockNews: NewsItem[] = [
  {
    id: "1",
    title: "Запуск нового сервиса автоматизации документооборота",
    excerpt: "Представляем инновационную платформу для автоматизации работы с документами с использованием ИИ технологий...",
    publishedAt: "2024-01-15",
    category: "Продукт",
    views: 1245,
    source: "Пресс-релиз",
    status: "published"
  },
  {
    id: "2",
    title: "Обновление безопасности системы версии 2.5",
    excerpt: "Важное обновление системы безопасности включающее новые протоколы шифрования и двухфакторную аутентификацию...",
    publishedAt: "2024-01-14",
    category: "Безопасность",
    views: 892,
    source: "Блог",
    status: "published"
  },
  {
    id: "3",
    title: "Партнерство с крупнейшими корпорациями региона",
    excerpt: "Мы рады объявить о стратегическом партнерстве с ведущими компаниями для расширения возможностей платформы...",
    publishedAt: "2024-01-13",
    category: "Партнерство",
    views: 654,
    source: "Пресс-релиз",
    status: "published"
  },
  {
    id: "4",
    title: "Вебинар: Эффективная работа с ботами автопостинга",
    excerpt: "Приглашаем на обучающий вебинар по настройке и оптимизации ботов для публикации контента в социальных сетях...",
    publishedAt: "2024-01-20",
    category: "Обучение",
    views: 0,
    source: "События",
    status: "scheduled"
  },
  {
    id: "5",
    title: "Итоги года: достижения и планы на будущее",
    excerpt: "Подводим итоги прошедшего года и делимся планами развития платформы на ближайшее будущее...",
    publishedAt: "2024-01-10",
    category: "Компания",
    views: 2103,
    source: "Блог",
    status: "published"
  },
]

const statusConfig = {
  published: { label: "Опубликовано", variant: "default" as const },
  scheduled: { label: "Запланировано", variant: "secondary" as const },
  draft: { label: "Черновик", variant: "outline" as const },
}

const categoryColors: Record<string, string> = {
  "Продукт": "bg-primary/20 text-primary",
  "Безопасность": "bg-destructive/20 text-destructive",
  "Партнерство": "bg-chart-2/20 text-chart-2",
  "Обучение": "bg-chart-3/20 text-chart-3",
  "Компания": "bg-chart-4/20 text-chart-4",
}

export default function NewsPage() {
  const [news] = useState<NewsItem[]>(mockNews)
  const [search, setSearch] = useState("")
  const [dateFilter, setDateFilter] = useState("")

  const filteredNews = news.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.excerpt.toLowerCase().includes(search.toLowerCase())
    const matchesDate = !dateFilter || item.publishedAt === dateFilter
    return matchesSearch && matchesDate
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Новости</h1>
          <p className="text-muted-foreground">Управление новостными публикациями</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="px-3 py-1">
            Всего: {news.length}
          </Badge>
          <Badge variant="default" className="px-3 py-1">
            Опубликовано: {news.filter(n => n.status === "published").length}
          </Badge>
        </div>
      </div>

      <Card className="bg-card border-border">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Поиск новостей..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <Input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="pl-10 w-44"
              />
            </div>
          </div>

          <div className="grid gap-4">
            {filteredNews.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Newspaper className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Новости не найдены</p>
              </div>
            ) : (
              filteredNews.map((item) => (
                <Card key={item.id} className="bg-secondary/20 border-border hover:bg-secondary/30 transition-colors">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-xs px-2 py-1 rounded-full ${categoryColors[item.category] || "bg-muted text-muted-foreground"}`}>
                            {item.category}
                          </span>
                          <Badge variant={statusConfig[item.status].variant}>
                            {statusConfig[item.status].label}
                          </Badge>
                        </div>
                        <CardTitle className="text-lg leading-tight">{item.title}</CardTitle>
                      </div>
                      <Button variant="ghost" size="sm">
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-sm line-clamp-2 mb-4">
                      {item.excerpt}
                    </CardDescription>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {item.publishedAt}
                        </span>
                        <span className="flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          {item.views.toLocaleString()} просмотров
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-muted text-muted-foreground">
                        {item.source}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
