"use client"

import { useState, useEffect, useCallback } from "react"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Plus, Trash2, Shield, Loader2, Users, Settings, Save } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

interface User {
  id: string
  login: string
  lastName: string
  firstName: string
  middleName: string | null
  position: string
  phone: string | null
  role: string
  memoPrefix: string | null
  memoCounter: number
}

const roleConfig: Record<string, { label: string; variant: "default" | "secondary" | "outline" }> = {
  admin: { label: "Админ", variant: "default" },
  employee: { label: "Сотрудник", variant: "secondary" },
  viewer: { label: "Наблюдатель", variant: "outline" },
}

export default function UsersPage() {
  const { token, user: currentUser } = useAuth()
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isMemoSettingsOpen, setIsMemoSettingsOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [newUser, setNewUser] = useState({
    login: "",
    lastName: "",
    firstName: "",
    middleName: "",
    position: "",
    phone: "",
    password: "",
    role: "viewer",
  })
  const [memoSettings, setMemoSettings] = useState({
    memoPrefix: "",
    memoCounter: 1,
  })

  const fetchUsers = useCallback(async (signal?: AbortSignal) => {
    try {
      const res = await fetch("/api/users", {
        headers: { Authorization: `Bearer ${token}` },
        signal,
      })
      if (res.ok) {
        const data = await res.json()
        setUsers(data.users)
      }
    } catch (err) {
      if (err instanceof Error && err.name !== "AbortError") {
        // ignore
      }
    } finally {
      setIsLoading(false)
    }
  }, [token])

  useEffect(() => {
    if (!token) return
    
    const abortController = new AbortController()
    fetchUsers(abortController.signal)
    
    return () => {
      abortController.abort()
    }
  }, [token, fetchUsers])

  const handleAddUser = async () => {
    if (!newUser.login.trim() || !newUser.lastName.trim() || !newUser.firstName.trim() || !newUser.position.trim() || !newUser.password.trim()) {
      setError("Заполните все обязательные поля")
      return
    }

    setIsSubmitting(true)
    setError("")

    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newUser),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || "Ошибка создания пользователя")
      }

      setNewUser({
        login: "",
        lastName: "",
        firstName: "",
        middleName: "",
        position: "",
        phone: "",
        password: "",
        role: "viewer",
      })
      setIsAddOpen(false)
      fetchUsers()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Удалить пользователя?")) return

    try {
      const res = await fetch(`/api/users?id=${userId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })

      if (res.ok) {
        fetchUsers()
      }
    } catch {
      // ignore
    }
  }

  const openMemoSettings = (user: User) => {
    setEditingUser(user)
    setMemoSettings({
      memoPrefix: user.memoPrefix || "",
      memoCounter: user.memoCounter || 1,
    })
    setIsMemoSettingsOpen(true)
    setError("")
    setSuccess("")
  }

  const handleSaveMemoSettings = async () => {
    if (!editingUser) return

    setIsSubmitting(true)
    setError("")

    try {
      const res = await fetch("/api/users", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          id: editingUser.id,
          memoPrefix: memoSettings.memoPrefix || null,
          memoCounter: memoSettings.memoCounter,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || "Ошибка сохранения")
      }

      setSuccess("Настройки нумерации сохранены")
      fetchUsers()
      
      setTimeout(() => {
        setIsMemoSettingsOpen(false)
      }, 1000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка")
    } finally {
      setIsSubmitting(false)
    }
  }

  const getInitials = (lastName: string, firstName: string) => {
    return (lastName.charAt(0) + firstName.charAt(0)).toUpperCase()
  }

  const getFullName = (user: User) => {
    return `${user.lastName} ${user.firstName}${user.middleName ? " " + user.middleName : ""}`
  }

  if (currentUser?.role !== "admin") {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Доступ только для администраторов</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Пользователи</h1>
          <p className="text-muted-foreground">Управление пользователями системы</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Добавить пользователя
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Новый пользователь</DialogTitle>
              <DialogDescription>
                Создайте учётную запись для нового сотрудника
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Фамилия *</Label>
                  <Input
                    placeholder="Иванов"
                    value={newUser.lastName}
                    onChange={(e) => setNewUser({ ...newUser, lastName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Имя *</Label>
                  <Input
                    placeholder="Иван"
                    value={newUser.firstName}
                    onChange={(e) => setNewUser({ ...newUser, firstName: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Отчество</Label>
                  <Input
                    placeholder="Иванович"
                    value={newUser.middleName}
                    onChange={(e) => setNewUser({ ...newUser, middleName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Логин *</Label>
                  <Input
                    placeholder="ivanov"
                    value={newUser.login}
                    onChange={(e) => setNewUser({ ...newUser, login: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Должность *</Label>
                <Input
                  placeholder="Старший преподаватель кафедры ИСТ"
                  value={newUser.position}
                  onChange={(e) => setNewUser({ ...newUser, position: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Телефон (внутр.)</Label>
                  <Input
                    placeholder="1234"
                    value={newUser.phone}
                    onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Роль</Label>
                  <Select
                    value={newUser.role}
                    onValueChange={(value) => setNewUser({ ...newUser, role: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Админ</SelectItem>
                      <SelectItem value="employee">Сотрудник</SelectItem>
                      <SelectItem value="viewer">Наблюдатель</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Пароль *</Label>
                <Input
                  type="password"
                  placeholder="Минимум 6 символов"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                />
              </div>
              {error && (
                <p className="text-sm text-destructive">{error}</p>
              )}
              <Button
                onClick={handleAddUser}
                className="w-full"
                disabled={isSubmitting || !newUser.login.trim() || !newUser.lastName.trim() || !newUser.firstName.trim() || !newUser.position.trim() || !newUser.password.trim()}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Создание...
                  </>
                ) : (
                  "Создать пользователя"
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            Список пользователей
          </CardTitle>
          <CardDescription>
            Всего: {users.length} пользователей
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-secondary/30">
                    <TableHead className="text-foreground">Сотрудник</TableHead>
                    <TableHead className="text-foreground">Логин</TableHead>
                    <TableHead className="text-foreground">Должность</TableHead>
                    <TableHead className="text-foreground">Префикс СЗ</TableHead>
                    <TableHead className="text-foreground">Роль</TableHead>
                    <TableHead className="text-foreground text-right">Действия</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        Пользователи не найдены
                      </TableCell>
                    </TableRow>
                  ) : (
                    users.map((user) => (
                      <TableRow key={user.id} className="hover:bg-secondary/20">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback className="bg-secondary text-secondary-foreground text-xs">
                                {getInitials(user.lastName, user.firstName)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <span className="font-medium block">{getFullName(user)}</span>
                              {user.phone && (
                                <span className="text-xs text-muted-foreground">тел. {user.phone}</span>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground font-mono">{user.login}</TableCell>
                        <TableCell className="text-muted-foreground">{user.position}</TableCell>
                        <TableCell>
                          {user.memoPrefix ? (
                            <code className="text-sm bg-secondary px-2 py-1 rounded">
                              {user.memoPrefix}-{user.memoCounter}
                            </code>
                          ) : (
                            <span className="text-muted-foreground text-sm">не задан</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant={roleConfig[user.role]?.variant || "outline"}>
                            <Shield className="w-3 h-3 mr-1" />
                            {roleConfig[user.role]?.label || user.role}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              title="Настройки нумерации СЗ"
                              onClick={() => openMemoSettings(user)}
                            >
                              <Settings className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive"
                              onClick={() => handleDeleteUser(user.id)}
                              disabled={user.id === currentUser?.id}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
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

      {/* Dialog for memo settings */}
      <Dialog open={isMemoSettingsOpen} onOpenChange={setIsMemoSettingsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Настройки нумерации СЗ</DialogTitle>
            <DialogDescription>
              {editingUser && `Настройка префикса и счётчика для ${getFullName(editingUser)}`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Префикс номера СЗ</Label>
              <Input
                placeholder="Например: 9-22"
                value={memoSettings.memoPrefix}
                onChange={(e) => setMemoSettings({ ...memoSettings, memoPrefix: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                Начало номера служебной записки (например, "9-22"). Полный номер будет: префикс-номер
              </p>
            </div>
            <div className="space-y-2">
              <Label>Начальный номер счётчика</Label>
              <Input
                type="number"
                min={1}
                value={memoSettings.memoCounter}
                onChange={(e) => setMemoSettings({ ...memoSettings, memoCounter: parseInt(e.target.value) || 1 })}
              />
              <p className="text-xs text-muted-foreground">
                Следующий номер СЗ будет: {memoSettings.memoPrefix || "(без префикса)"}-{memoSettings.memoCounter}
              </p>
            </div>
            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}
            {success && (
              <p className="text-sm text-green-600">{success}</p>
            )}
            <Button
              onClick={handleSaveMemoSettings}
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Сохранение...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Сохранить
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
