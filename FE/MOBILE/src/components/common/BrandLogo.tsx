import { View } from "react-native"
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg"

import { Text as UIText } from "@/components/ui/text"

// Brand mark: rounded-square orange badge with a white fork & knife glyph,
// next to the bold black "FoodDelivery" wordmark.
export default function BrandLogo() {
    return (
        <View className="flex-row items-center gap-2.5">
            <Svg width={46} height={46} viewBox="0 0 46 46">
                <Defs>
                    <LinearGradient id="brandBadge" x1="0" y1="0" x2="1" y2="1">
                        <Stop offset="0" stopColor="#FF9A4D" />
                        <Stop offset="1" stopColor="#FF6B15" />
                    </LinearGradient>
                </Defs>

                <Rect x={0} y={0} width={46} height={46} rx={13} fill="url(#brandBadge)" />

                {/* fork */}
                <Path
                    d="M15.5 10v9M19 10v9M22.5 10v9M15.5 14h7"
                    stroke="#FFFFFF"
                    strokeWidth={2.3}
                    strokeLinecap="round"
                />
                <Path d="M19 19v17" stroke="#FFFFFF" strokeWidth={2.3} strokeLinecap="round" />

                {/* knife */}
                <Path
                    d="M30 10c2.8 1.8 3.8 5.6 3.8 9.2 0 2.8-1.3 4.6-2.4 5.6V36"
                    stroke="#FFFFFF"
                    strokeWidth={2.3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                />
            </Svg>

            <UIText className="text-[26px] font-extrabold text-text-strong">
                FoodDelivery
            </UIText>
        </View>
    )
}
