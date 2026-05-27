"use client"

import { useState, useEffect, useCallback } from "react"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { FileText, Download, Loader2, Sparkles, RotateCcw, Plus, List, Calendar, Filter, Search } from "lucide-react"

interface MemoFormData {
  recipientPosition: string
  recipientFIO: string
  recipientName: string
  senderLastName: string
  senderFirstName: string
  senderMiddleName: string
  senderPosition: string
  phone: string
  requestText: string
  useAI: boolean
}

interface MemoAuthor {
  id: string
  lastName: string
  firstName: string
  middleName: string | null
  position: string
}

interface Memo {
  id: string
  memoNumber: string | null
  recipientPosition: string
  recipientFIO: string
  recipientName: string
  senderLastName: string
  senderFirstName: string
  senderMiddleName: string | null
  senderPosition: string
  phone: string | null
  requestText: string
  generatedText: string | null
  usedAI: boolean
  createdAt: string
  authorId: string
  author: MemoAuthor
}

const defaultRecipient = {
  recipientPosition: "Директору НТИ (филиал) СКФУ",
  recipientFIO: "Ефанов А.В.",
  recipientName: "Алексей Валерьевич",
}

export default function MemoPage() {
  const { token, user } = useAuth()
  const [formData, setFormData] = useState<MemoFormData>({
    ...defaultRecipient,
    senderLastName: "",
    senderFirstName: "",
    senderMiddleName: "",
    senderPosition: "",
    phone: "",
    requestText: "",
    useAI: true,
  })
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  // Memos list
  const [memos, setMemos] = useState<Memo[]>([])
  const [isLoadingMemos, setIsLoadingMemos] = useState(true)
  const [search, setSearch] = useState("")
  const [dateFilter, setDateFilter] = useState("")
  const [authorFilter, setAuthorFilter] = useState("")

  // Автозаполнение данных отправителя из профиля пользователя
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        senderLastName: user.lastName,
        senderFirstName: user.firstName,
        senderMiddleName: user.middleName || "",
        senderPosition: user.position,
        phone: user.phone || "",
      }))
    }
  }, [user])

  const fetchMemos = useCallback(async () => {
    if (!token) return
    
    try {
      const res = await fetch("/api/memo", {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        const data = await res.json()
        setMemos(data.memos)
      }
    } catch {
      // ignore
    } finally {
      setIsLoadingMemos(false)
    }
  }, [token])

  useEffect(() => {
    fetchMemos()
  }, [fetchMemos])

  const updateField = (field: keyof MemoFormData, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleGenerate = async () => {
    setError("")
    setSuccess("")

    if (!formData.senderLastName || !formData.senderFirstName || !formData.senderPosition || !formData.requestText) {
      setError("Заполните все обязательные поля (отмечены *)")
      return
    }

    setIsGenerating(true)
    let objectUrl: string | null = null

    try {
      const res = await fetch("/api/memo/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || "Ошибка генерации")
      }

      const blob = await res.blob()
      objectUrl = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = objectUrl
      link.download = `служебная_записка_${Date.now()}.docx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      setSuccess("Документ успешно сгенерирован и скачан")
      fetchMemos() // Refresh list
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка при генерации документа")
    } finally {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl)
      }
      setIsGenerating(false)
    }
  }

  const handleReset = () => {
    setFormData({
      ...defaultRecipient,
      senderLastName: user?.lastName || "",
      senderFirstName: user?.firstName || "",
      senderMiddleName: user?.middleName || "",
      senderPosition: user?.position || "",
      phone: user?.phone || "",
      requestText: "",
      useAI: true,
    })
    setError("")
    setSuccess("")
  }

  // Get unique authors for filter
  const authors = [...new Map(
    memos.map(m => [m.author.id, m.author])
  ).values()]

  const getSenderName = (memo: Memo) => {
    return `${memo.senderLastName} ${memo.senderFirstName}${memo.senderMiddleName ? " " + memo.senderMiddleName : ""}`
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
  }

  const filteredMemos = memos.filter((memo) => {
    const searchText = search.toLowerCase()
    const matchesSearch = 
      memo.memoNumber?.toLowerCase().includes(searchText) ||
      memo.requestText.toLowerCase().includes(searchText) ||
      memo.generatedText?.toLowerCase().includes(searchText) ||
      getSenderName(memo).toLowerCase().includes(searchText) ||
      memo.recipientFIO.toLowerCase().includes(searchText)
    
    const memoDate = new Date(memo.createdAt).toISOString().split("T")[0]
    const matchesDate = !dateFilter || memoDate === dateFilter
    
    const matchesAuthor = !authorFilter || authorFilter === "all" || memo.authorId === authorFilter
    
    return matchesSearch && matchesDate && matchesAuthor
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Служебные записки</h1>
          <p className="text-muted-foreground">
            Создание и просмотр служебных записок НТИ (филиал) СКФУ
          </p>
          {user?.memoPrefix && (
            <p className="text-sm text-primary mt-1">
              Следующий номер СЗ: <code className="bg-secondary px-2 py-0.5 rounded">{user.memoPrefix}-{user.memoCounter}</code>
            </p>
          )}
        </div>
      </div>

      <Tabs defaultValue="create" className="space-y-6">
        <TabsList className="bg-secondary/50 p-1">
          <TabsTrigger value="create" className="flex items-center gap-2 data-[state=active]:bg-card">
            <Plus className="w-4 h-4" />
            Создать
          </TabsTrigger>
          <TabsTrigger value="list" className="flex items-center gap-2 data-[state=active]:bg-card">
            <List className="w-4 h-4" />
            Все записки
            {memos.length > 0 && (
              <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
                {memos.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        {/* Create Tab */}
        <TabsContent value="create" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recipient */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  Кому (получатель)
                </CardTitle>
                <CardDescription>Данные адресата служебной записки</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Должность получателя *</Label>
                  <Input
                    placeholder="Директору НТИ (филиал) СКФУ"
                    value={formData.recipientPosition}
                    onChange={(e) => updateField("recipientPosition", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>ФИО получателя (сокращённо) *</Label>
                  <Input
                    placeholder="Ефанов А.В."
                    value={formData.recipientFIO}
                    onChange={(e) => updateField("recipientFIO", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Имя Отчество получателя *</Label>
                  <Input
                    placeholder="Алексей Валерьевич"
                    value={formData.recipientName}
                    onChange={(e) => updateField("recipientName", e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Sender */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  От кого (отправитель)
                </CardTitle>
                <CardDescription>Ваши данные для подписи (подтягиваются из профиля)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-2">
                    <Label>Фамилия *</Label>
                    <Input
                      placeholder="Иванов"
                      value={formData.senderLastName}
                      onChange={(e) => updateField("senderLastName", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Имя *</Label>
                    <Input
                      placeholder="Иван"
                      value={formData.senderFirstName}
                      onChange={(e) => updateField("senderFirstName", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Отчество</Label>
                    <Input
                      placeholder="Иванович"
                      value={formData.senderMiddleName}
                      onChange={(e) => updateField("senderMiddleName", e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Должность *</Label>
                  <Input
                    placeholder="Старший преподаватель кафедры ИСТ"
                    value={formData.senderPosition}
                    onChange={(e) => updateField("senderPosition", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Телефон (внутренний)</Label>
                  <Input
                    placeholder="1234"
                    value={formData.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Body */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                Текст записки
              </CardTitle>
              <CardDescription>
                Опишите суть просьбы. ИИ оформит текст в официально-деловом стиле.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Суть просьбы *</Label>
                <Textarea
                  placeholder="Например: нужно закупить 3 монитора для кабинета 302 для проведения лабораторных работ по дисциплине «Информатика»"
                  value={formData.requestText}
                  onChange={(e) => updateField("requestText", e.target.value)}
                  rows={5}
                  className="resize-none"
                />
              </div>
              <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/30 border border-border">
                <div className="space-y-0.5">
                  <Label>Оформить с помощью ИИ (DeepSeek)</Label>
                  <p className="text-sm text-muted-foreground">
                    ИИ перепишет текст в официально-деловом стиле
                  </p>
                </div>
                <Switch
                  checked={formData.useAI}
                  onCheckedChange={(checked) => updateField("useAI", checked)}
                />
              </div>

              {error && (
                <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-lg">{error}</p>
              )}
              {success && (
                <p className="text-sm text-green-600 bg-green-500/10 p-3 rounded-lg">{success}</p>
              )}

              <div className="flex gap-3">
                <Button
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  size="lg"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Генерация...
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 mr-2" />
                      Сгенерировать DOCX
                    </>
                  )}
                </Button>
                <Button variant="outline" onClick={handleReset} size="lg">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Сбросить
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* List Tab */}
        <TabsContent value="list" className="space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <List className="w-5 h-5 text-primary" />
                Список служебных записок
              </CardTitle>
              <CardDescription>
                Всего: {memos.length} документов
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Filters */}
              <div className="flex flex-col lg:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Поиск по номеру, тексту, автору..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="flex gap-2">
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <Input
                      type="date"
                      value={dateFilter}
                      onChange={(e) => setDateFilter(e.target.value)}
                      className="pl-10 w-44"
                    />
                  </div>
                  {user?.role === "admin" && (
                    <Select value={authorFilter} onValueChange={setAuthorFilter}>
                      <SelectTrigger className="w-56">
                        <Filter className="w-4 h-4 mr-2" />
                        <SelectValue placeholder="Все авторы" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Все авторы</SelectItem>
                        {authors.map((author) => (
                          <SelectItem key={author.id} value={author.id}>
                            {`${author.lastName} ${author.firstName}${author.middleName ? " " + author.middleName : ""}`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </div>

              {/* Table */}
              {isLoadingMemos ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <div className="rounded-lg border border-border overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-secondary/30">
                        <TableHead className="text-foreground">Номер СЗ</TableHead>
                        <TableHead className="text-foreground">Отправитель</TableHead>
                        <TableHead className="text-foreground">Кому</TableHead>
                        <TableHead className="text-foreground">Текст просьбы</TableHead>
                        <TableHead className="text-foreground">Дата</TableHead>
                        <TableHead className="text-foreground">ИИ</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredMemos.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                            Документы не найдены
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredMemos.map((memo) => (
                          <TableRow key={memo.id} className="hover:bg-secondary/20">
                            <TableCell>
                              {memo.memoNumber ? (
                                <code className="text-sm bg-primary/20 text-primary px-2 py-1 rounded font-mono">
                                  {memo.memoNumber}
                                </code>
                              ) : (
                                <span className="text-muted-foreground text-sm">—</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <div>
                                <span className="font-medium block">{getSenderName(memo)}</span>
                                <span className="text-xs text-muted-foreground">{memo.senderPosition}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <span className="block">{memo.recipientFIO}</span>
                            </TableCell>
                            <TableCell className="max-w-xs">
                              <p className="truncate text-sm text-muted-foreground" title={memo.requestText}>
                                {memo.requestText}
                              </p>
                            </TableCell>
                            <TableCell className="text-muted-foreground whitespace-nowrap">
                              {formatDate(memo.createdAt)}
                            </TableCell>
                            <TableCell>
                              {memo.usedAI ? (
                                <Badge variant="default" className="bg-primary/20 text-primary hover:bg-primary/30">
                                  Да
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="text-muted-foreground">
                                  Нет
                                </Badge>
                              )}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
