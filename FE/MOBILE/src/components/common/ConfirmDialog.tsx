import { Modal, Text, TouchableOpacity, View } from "react-native"

// TODO: implement confirm dialog (Modal, title, message, confirm/cancel)

interface ConfirmDialogProps {
    visible: boolean
    title: string
    message?: string
    confirmLabel?: string
    onConfirm: () => void
    onCancel: () => void
}

export default function ConfirmDialog({
    visible,
    title,
    message,
    confirmLabel = "Xác nhận",
    onConfirm,
    onCancel,
}: ConfirmDialogProps) {
    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
            <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(0,0,0,0.4)" }}>
                <View style={{ backgroundColor: "#FFFFFF", borderRadius: 10, padding: 20, minWidth: 280 }}>
                    <Text style={{ fontSize: 17, fontWeight: "600" }}>{title}</Text>
                    {message ? <Text style={{ marginTop: 8 }}>{message}</Text> : null}
                    <View style={{ flexDirection: "row", justifyContent: "flex-end", marginTop: 20, gap: 12 }}>
                        <TouchableOpacity onPress={onCancel}>
                            <Text>Hủy</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={onConfirm}>
                            <Text style={{ fontWeight: "600" }}>{confirmLabel}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    )
}
