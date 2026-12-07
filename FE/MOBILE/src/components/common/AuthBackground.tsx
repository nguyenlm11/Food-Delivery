import { View } from "react-native"
import Svg, { Defs, Ellipse, LinearGradient, Rect, Stop } from "react-native-svg"

interface AuthBackgroundProps {
    children?: React.ReactNode
}

// Peach backdrop: cream-to-peach wash with a large blush shape behind the
// illustration in the top-right corner.
export default function AuthBackground({ children }: AuthBackgroundProps) {
    return (
        <View className="flex-1">
            <View className="absolute inset-0" pointerEvents="none">
                <Svg width="100%" height="100%" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice">
                    <Defs>
                        <LinearGradient id="authBg" x1="0.1" y1="0" x2="0.6" y2="1">
                            <Stop offset="0" stopColor="#FCE7D8" />
                            <Stop offset="0.45" stopColor="#FBE3D2" />
                            <Stop offset="1" stopColor="#FDF2EA" />
                        </LinearGradient>
                        <LinearGradient id="blush" x1="0.4" y1="0" x2="0.8" y2="1">
                            <Stop offset="0" stopColor="#F6C3A4" />
                            <Stop offset="0.6" stopColor="#F8CDB0" />
                            <Stop offset="1" stopColor="#FADCC6" stopOpacity="0.35" />
                        </LinearGradient>
                    </Defs>

                    <Rect x={0} y={0} width={390} height={844} fill="url(#authBg)" />

                    {/* blush shape behind the illustration (top-right) */}
                    <Ellipse cx={296} cy={104} rx={142} ry={118} fill="url(#blush)" opacity={0.75} />
                    <Ellipse cx={352} cy={188} rx={92} ry={76} fill="url(#blush)" opacity={0.6} />

                    {/* faint wash bottom-left */}
                    <Ellipse cx={20} cy={700} rx={142} ry={122} fill="url(#blush)" opacity={0.4} />
                </Svg>
            </View>

            {children}
        </View>
    )
}
