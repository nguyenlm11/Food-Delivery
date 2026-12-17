import { useEffect, useState, type ReactNode } from "react"
import { useParams } from "react-router-dom"
import ResultDialog from "@/components/common/ResultDialog"
import TimePicker from "@/components/form/TimePicker"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import socket from "@/services/core/socket"
import { useAuth } from "@/contexts/AuthContext"
import { getRestaurantById, updateRestaurant, updateRestaurantImage, updateRestaurantStatus } from "@/services/restaurant.service"
import { unwrapApiData } from "@/types/core"
import { uploadImage } from "@/services/upload.service"
import type { RestaurantStatus, RestaurantListItem } from "@/types/domain/restaurant"
import { formatDateTime } from "@/utils/dateFormat"
import { getErrorData, getLocalizedErrorMessage } from "@/services/core/error"
import { approvalStatusConfig, restaurantStatusConfig, userStatusConfig } from "@/config/status"
import { Image as ImageIcon, Pencil, Save, Store, Upload, MapPin, Clock3, Tags, Power, UserRound, Settings2, Phone, type LucideIcon } from "lucide-react"
import EmptyState from "@/components/ui/empty-state"

const INITIAL_FORM = {
    name: "",
    description: "",
    phone: "",
    address: "",
    openTime: "08:00",
    closeTime: "22:00"
}

const CARD = "rounded-2xl border border-border-default bg-background-surface shadow-[0_6px_18px_-8px_rgba(45,33,29,0.18)]"

function SectionCard({ icon: Icon, title, children }: { icon: LucideIcon, title: string, children: ReactNode }) {
    return (
        <section className={`${CARD} p-5`}>
            <div className="mb-4 flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-xl bg-brand-primary-soft text-brand-primary-strong">
                    <Icon className="size-4.5" />
                </span>
                <h2 className="text-base font-bold text-text-strong">{title}</h2>
            </div>
            {children}
        </section>
    )
}

function InfoItem({ icon: Icon, label, value, className = "" }: { icon: LucideIcon, label: string, value: ReactNode, className?: string }) {
    return (
        <div className={`flex gap-3 rounded-xl bg-background-surface-tinted p-3.5 ${className}`}>
            <Icon className="mt-0.5 size-4.5 shrink-0 text-brand-primary-strong" />
            <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">{label}</p>
                <p className="mt-1 text-sm font-bold wrap-break-word text-foreground">{value || "Chưa cập nhật"}</p>
            </div>
        </div>
    )
}

function DetailRow({ label, children }: { label: string, children: ReactNode }) {
    return (
        <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="shrink-0 text-sm text-muted-foreground">{label}</dt>
            <dd className="min-w-0 text-right text-sm font-bold wrap-break-word text-foreground">{children}</dd>
        </div>
    )
}

function DetailsPage() {
    const { restaurantId } = useParams()
    const { user } = useAuth()
    const canEdit = user?.roleId?.name !== "RESTAURANT"
    const [restaurant, setRestaurant] = useState<RestaurantListItem | null>(null)
    const [form, setForm] = useState(INITIAL_FORM)
    const [isLoading, setIsLoading] = useState(true)
    const [isEditing, setIsEditing] = useState(false)
    const [reloadKey, setReloadKey] = useState(0)
    const [result, setResult] = useState({ isOpen: false, isSuccess: true, message: "" })

    const [logoPreview, setLogoPreview] = useState("")
    const [coverPreview, setCoverPreview] = useState("")

    const buildForm = (data: RestaurantListItem) => ({
        name: data.name ?? "",
        description: data.description ?? "",
        phone: data.phone ?? "",
        address: data.address ?? "",
        openTime: data.openTime ?? "08:00",
        closeTime: data.closeTime ?? "22:00"
    })

    useEffect(() => {
        setIsLoading(true)
        const loadData = async () => {
            if (!restaurantId) return
            try {
                const response = await getRestaurantById(restaurantId)
                const data = unwrapApiData<RestaurantListItem>(response)
                setRestaurant(data)
                setForm(buildForm(data))
            }
            catch (error) {
                setRestaurant(null)
                setResult({ isOpen: true, isSuccess: false, message: getLocalizedErrorMessage(getErrorData(error)) })
            }
            finally {
                setIsLoading(false)
            }
        }
        loadData()
    }, [restaurantId, reloadKey])

    useEffect(() => {
        const handleReload = () => {
            setReloadKey((current) => current + 1)
        }

        socket.on("restaurant:updated", handleReload)
        socket.on("restaurant:deleted", handleReload)
        socket.on("connect", handleReload)

        return () => {
            socket.off("restaurant:updated", handleReload)
            socket.off("restaurant:deleted", handleReload)
            socket.off("connect", handleReload)
        }
    }, [restaurantId])

    useEffect(() => {
        return () => {
            if (logoPreview) URL.revokeObjectURL(logoPreview)
        }
    }, [logoPreview])

    useEffect(() => {
        return () => {
            if (coverPreview) URL.revokeObjectURL(coverPreview)
        }
    }, [coverPreview])

    const showResult = (isSuccess: boolean, message: string) => setResult({ isOpen: true, isSuccess, message })
    const showError = (error: unknown) => showResult(false, getLocalizedErrorMessage(getErrorData(error)))

    const handleSave = async () => {
        if (!restaurantId) return

        setIsLoading(true)
        try {
            await updateRestaurant(restaurantId, {
                name: form.name.trim(),
                description: form.description.trim(),
                phone: form.phone.trim(),
                address: form.address.trim(),
                openTime: form.openTime,
                closeTime: form.closeTime
            })
            setIsEditing(false)
            showResult(true, "Đã cập nhật thông tin nhà hàng.")
        }
        catch (error) {
            showError(error)
        }
        finally {
            setIsLoading(false)
        }
    }

    const handleCancel = () => {
        if (restaurant) setForm(buildForm(restaurant))
        setIsEditing(false)
    }

    const handleToggleStatus = async () => {
        if (!restaurantId || !restaurant) return
        const nextStatus: RestaurantStatus = restaurant.status === "ACTIVE" ? "INACTIVE" : "ACTIVE"
        try {
            await updateRestaurantStatus(restaurantId, nextStatus)
            setRestaurant({ ...restaurant, status: nextStatus })
            showResult(true, nextStatus === "ACTIVE" ? "Quán đã mở cửa trở lại." : "Quán đã tạm ngừng.")
        }
        catch (error) {
            showError(error)
        }
    }

    const handleImageSelect = async (file: File, type: "logo" | "cover") => {
        if (!restaurantId) return

        const preview = URL.createObjectURL(file)
        if (type === "logo") setLogoPreview(preview)
        else setCoverPreview(preview)

        try {
            const image = await uploadImage(file)
            await updateRestaurantImage(restaurantId, type === "logo" ? { logoImage: image } : { coverImage: image })
            showResult(true, type === "logo" ? "Đã cập nhật logo nhà hàng." : "Đã cập nhật ảnh bìa nhà hàng.")
        }
        catch (error) {
            showError(error)
        }
    }

    const fileInput = (type: "logo" | "cover") => (
        <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) => {
                const selected = event.target.files?.[0]
                if (!selected) return
                handleImageSelect(selected, type)
                event.target.value = ""
            }}
        />
    )

    const resultDialog = (
        <ResultDialog
            open={result.isOpen}
            onOpenChange={(open) => setResult((current) => ({ ...current, isOpen: open }))}
            isSuccess={result.isSuccess}
            message={result.message}
        />
    )

    if (!restaurant) {
        return (
            <>
                {isLoading ? (
                    <div className="space-y-5 p-4 sm:p-6">
                        <Skeleton className="h-64 w-full rounded-2xl" />
                        <Skeleton className="h-48 w-full rounded-2xl" />
                    </div>
                ) : (
                    <EmptyState
                        title="Không tìm thấy thông tin của nhà hàng"
                        description="Nhà hàng có thể đã bị xoá hoặc đường dẫn không đúng."
                        icon={Store}
                    />
                )}
                {resultDialog}
            </>
        )
    }

    const statusItem = restaurantStatusConfig[restaurant.status ?? "INACTIVE"]
    const approvalItem = approvalStatusConfig[restaurant.approvalStatus ?? "PENDING"]
    const accountStatusItem = restaurant.userId?.status ? (userStatusConfig[restaurant.userId.status] ?? userStatusConfig.INACTIVE) : null
    const isActive = restaurant.status === "ACTIVE"
    const cover = coverPreview || restaurant.coverImage
    const logo = logoPreview || restaurant.logoImage

    return (
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
            {/* Ảnh bìa, logo và hành động chính */}
            <header className={`${CARD} overflow-hidden`}>
                <div className="relative h-44 bg-linear-to-br from-brand-primary-soft to-background-surface-tinted lg:h-56">
                    {cover && <img src={cover} alt="Ảnh bìa" className="size-full object-cover" />}

                    {canEdit && (
                        <label className="absolute top-3 right-3 flex cursor-pointer items-center gap-2 rounded-lg bg-black/65 px-3 py-2 text-sm font-bold text-white hover:bg-black/80 focus-within:ring-2 focus-within:ring-ring">
                            {fileInput("cover")}
                            <Upload className="size-4" />
                            Đổi ảnh bìa
                        </label>
                    )}
                </div>

                <div className="flex flex-wrap items-end justify-between gap-4 px-5 pb-5 sm:px-6">
                    <div className="flex min-w-0 flex-wrap items-end gap-4">
                        <div className="relative -mt-12 size-28 shrink-0">
                            <div className="grid size-full place-items-center overflow-hidden rounded-2xl border-4 border-card bg-background-surface-tinted text-muted-foreground shadow-md">
                                {logo ? <img src={logo} alt="Logo" className="size-full object-cover" /> : <ImageIcon className="size-8" />}
                            </div>

                            {canEdit && (
                                <label className="absolute -right-1 -bottom-1 grid size-9 cursor-pointer place-items-center rounded-full border-2 border-card bg-primary text-white shadow-md focus-within:ring-2 focus-within:ring-ring" aria-label="Đổi logo">
                                    {fileInput("logo")}
                                    <Upload className="size-4" />
                                </label>
                            )}
                        </div>

                        <div className="min-w-0 space-y-2 pt-3">
                            <h1 className="text-2xl font-bold tracking-tight wrap-break-word text-text-strong sm:text-3xl">{restaurant.name}</h1>
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge tone={statusItem.tone}>{statusItem.label}</Badge>
                                <Badge tone={approvalItem.tone}>{approvalItem.label}</Badge>
                            </div>
                        </div>
                    </div>

                    {canEdit && (
                        <div className="flex shrink-0 gap-2">
                            {isEditing ? (
                                <>
                                    <Button variant="outline" size="lg" onClick={handleCancel}>Huỷ</Button>
                                    <Button size="lg" className="font-bold" loading={isLoading} onClick={handleSave}>
                                        <Save className="size-4" />
                                        Lưu thay đổi
                                    </Button>
                                </>
                            ) : (
                                <Button size="lg" className="font-bold" onClick={() => setIsEditing(true)}>
                                    <Pencil className="size-4" />
                                    Chỉnh sửa
                                </Button>
                            )}
                        </div>
                    )}
                </div>
            </header>

            <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]">
                <main className="min-w-0 space-y-5">
                    <SectionCard icon={Store} title="Thông tin quán">
                        {isEditing ? (
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="name">Tên quán</Label>
                                    <Input id="name" className="h-10" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="phone">Số điện thoại</Label>
                                    <Input id="phone" type="tel" className="h-10" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
                                </div>
                                <div className="space-y-1.5 sm:col-span-2">
                                    <Label htmlFor="address">Địa chỉ</Label>
                                    <Input id="address" className="h-10" value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Giờ mở cửa</Label>
                                    <TimePicker value={form.openTime} onChange={(value) => setForm({ ...form, openTime: value })} className="h-10" />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Giờ đóng cửa</Label>
                                    <TimePicker value={form.closeTime} onChange={(value) => setForm({ ...form, closeTime: value })} className="h-10" />
                                </div>
                                <div className="space-y-1.5 sm:col-span-2">
                                    <Label htmlFor="description">Mô tả</Label>
                                    <textarea
                                        id="description"
                                        rows={4}
                                        value={form.description}
                                        onChange={(event) => setForm({ ...form, description: event.target.value })}
                                        className="w-full resize-none rounded-lg border border-border-control bg-background-surface px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring"
                                    />
                                </div>
                            </div>
                        ) : (
                            <>
                                <p className="mb-4 text-sm leading-6 text-text-secondary">{restaurant.description || "Chưa có mô tả."}</p>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <InfoItem icon={Phone} label="Số điện thoại" value={restaurant.phone} />
                                    <InfoItem icon={Clock3} label="Giờ hoạt động" value={`${restaurant.openTime ?? "--:--"} – ${restaurant.closeTime ?? "--:--"}`} />
                                    <InfoItem icon={MapPin} label="Địa chỉ" value={restaurant.address} className="sm:col-span-2" />
                                </div>
                            </>
                        )}
                    </SectionCard>

                    <SectionCard icon={Tags} title="Danh mục phục vụ">
                        {restaurant.categories?.length > 0 ? (
                            <ul className="flex flex-wrap gap-2">
                                {restaurant.categories.map((category) => (
                                    <li key={category._id}>
                                        <Badge tone="brand" className="h-auto px-3 py-1.5 text-sm font-bold">{category.name}</Badge>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-sm text-muted-foreground">Chưa gán danh mục nào.</p>
                        )}
                    </SectionCard>
                </main>

                <aside className="min-w-0 space-y-5">
                    <SectionCard icon={Power} title="Trạng thái kinh doanh">
                        <div className="flex items-center gap-3">
                            <span className={`size-3 shrink-0 rounded-full ${isActive ? "bg-status-success" : "bg-muted-foreground"}`} />
                            <p className="text-lg font-bold text-text-strong">{statusItem.label}</p>
                        </div>
                        {restaurant.approvalStatus !== "APPROVED" && (
                            <p className="mt-1 text-sm text-muted-foreground">Hồ sơ: {approvalItem.label}</p>
                        )}

                        <Button
                            size="lg"
                            variant={isActive ? "outline" : "default"}
                            className="mt-4 w-full font-bold"
                            disabled={restaurant.approvalStatus !== "APPROVED"}
                            onClick={handleToggleStatus}
                        >
                            <Power className="size-4" />
                            {isActive ? "Tạm ngừng" : "Mở cửa"}
                        </Button>

                        {restaurant.rejectionReason?.trim() && (
                            <p className="mt-3 rounded-lg bg-destructive/10 px-3 py-2 text-sm leading-5 text-destructive">{restaurant.rejectionReason.trim()}</p>
                        )}
                    </SectionCard>

                    <SectionCard icon={UserRound} title="Tài khoản quán">
                        {restaurant.userId ? (
                            <dl className="divide-y divide-border-default">
                                <DetailRow label="Chủ quán">{restaurant.userId.fullname}</DetailRow>
                                <DetailRow label="Email">{restaurant.userId.email}</DetailRow>
                                <DetailRow label="Trạng thái">
                                    <Badge tone={accountStatusItem?.tone ?? "neutral"}>{accountStatusItem?.label}</Badge>
                                </DetailRow>
                            </dl>
                        ) : (
                            <p className="text-sm text-muted-foreground">Tài khoản được tạo sau khi hồ sơ được duyệt.</p>
                        )}
                    </SectionCard>

                    <SectionCard icon={Settings2} title="Thông tin quản lý">
                        <dl className="divide-y divide-border-default">
                            <DetailRow label="Hoa hồng">{restaurant.commissionRate}%</DetailRow>
                            <DetailRow label="Đăng ký">{formatDateTime(restaurant.createdAt)}</DetailRow>
                            <DetailRow label="Cập nhật">{formatDateTime(restaurant.updatedAt)}</DetailRow>
                        </dl>
                    </SectionCard>
                </aside>
            </div>

            {resultDialog}
        </div>
    )
}

export default DetailsPage