import { NativeTabs } from "expo-router/native-tabs"

// Open the customer group on the restaurant list.
export const unstable_settings = {
    anchor: "home",
}

// NativeTabs does not render stack headers, so each tab owns a nested Stack
// inside its own folder (home/, orders/, cart/, profile/).
export default function CustomerLayout() {
    return (
        <NativeTabs>
            <NativeTabs.Trigger name="home">
                <NativeTabs.Trigger.Icon sf="house.fill" md="home_filled" />
                <NativeTabs.Trigger.Label>Trang chủ</NativeTabs.Trigger.Label>
            </NativeTabs.Trigger>

            <NativeTabs.Trigger name="orders">
                <NativeTabs.Trigger.Icon sf="doc.text" md="receipt_long" />
                <NativeTabs.Trigger.Label>Đơn hàng</NativeTabs.Trigger.Label>
            </NativeTabs.Trigger>

            <NativeTabs.Trigger name="cart">
                <NativeTabs.Trigger.Icon sf="bag.fill" md="shopping_cart" />
                <NativeTabs.Trigger.Label>Giỏ hàng</NativeTabs.Trigger.Label>
            </NativeTabs.Trigger>

            <NativeTabs.Trigger name="profile">
                <NativeTabs.Trigger.Icon sf="person.crop.circle" md="person" />
                <NativeTabs.Trigger.Label>Tài khoản</NativeTabs.Trigger.Label>
            </NativeTabs.Trigger>
        </NativeTabs>
    )
}
