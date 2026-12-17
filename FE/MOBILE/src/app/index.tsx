import { useRef, useState } from "react"
import { FlatList, NativeScrollEvent, NativeSyntheticEvent, Pressable, View, useWindowDimensions } from "react-native"
import { Text } from "../shared/ui/text"
import { Button } from "../shared/ui/button"
import { SafeAreaView } from "react-native-safe-area-context"
import { StatusBar } from "expo-status-bar"
import { useRouter } from "expo-router"
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from "react-native-svg"
import AppBackground from "../shared/components/app-background"

type Slide = {
  key: string
  title: string
  description: string
}
const slides: Slide[] = [
  {
    key: "discover",
    title: "Món ngon, tìm thật nhanh",
    description: "Khám phá nhà hàng và món ăn phù hợp với bạn.",
  },
  {
    key: "delivery",
    title: "Đặt món, giao tận nơi",
    description: "Chọn món yêu thích và nhận hàng tại địa chỉ của bạn.",
  },
  {
    key: "tracking",
    title: "Theo dõi đơn dễ dàng",
    description: "Biết đơn hàng đang ở trạng thái nào trong suốt hành trình.",
  },
]
function Illustration({ type }: { type: Slide["key"] }) {
  return (
    <View className="h-80 w-full items-center justify-center">
      <Svg
        width="310"
        height="300"
        viewBox="0 0 310 300"
        accessibilityLabel="Minh họa giới thiệu FoodDelivery"
      >
        <Defs>
          <LinearGradient id="bowlGradient" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FFB13B" />
            <Stop offset="1" stopColor="#F47713" />
          </LinearGradient>

          <LinearGradient id="soupGradient" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FFE69A" />
            <Stop offset="1" stopColor="#F8B83D" />
          </LinearGradient>

          <LinearGradient id="scooterGradient" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#FFB13B" />
            <Stop offset="1" stopColor="#F47713" />
          </LinearGradient>

          <LinearGradient id="bagGradient" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FFC15A" />
            <Stop offset="1" stopColor="#F28A20" />
          </LinearGradient>
        </Defs>

        {/* Background */}
        <Ellipse cx="155" cy="252" rx="119" ry="17" fill="#F7E9D9" />

        {type === "discover" && (
          <>
            {/* Soft background */}
            <Circle cx="155" cy="145" r="105" fill="#FFF0D9" />
            <Circle cx="72" cy="170" r="30" fill="#FCE6C9" />
            <Circle cx="240" cy="160" r="35" fill="#FCE6C9" />

            {/* Green leaves */}
            <Path
              d="M45 193C21 157 38 127 73 119C81 151 71 179 45 193Z"
              fill="#91B65B"
            />
            <Path
              d="M47 190L62 144"
              stroke="#6F9848"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <Path
              d="M61 190C57 151 83 129 112 137C107 167 89 185 61 190Z"
              fill="#A8C879"
            />
            <Path
              d="M64 185L91 147"
              stroke="#7FA451"
              strokeWidth="3"
              strokeLinecap="round"
            />

            {/* Noodles bowl shadow */}
            <Ellipse cx="145" cy="234" rx="91" ry="12" fill="#EED6B9" />

            {/* Bowl body */}
            <Path
              d="M57 169C61 218 91 245 145 245C198 245 228 218 233 169Z"
              fill="url(#bowlGradient)"
            />
            <Path
              d="M59 171C75 190 105 199 145 199C185 199 216 190 231 171"
              fill="none"
              stroke="#E9680C"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <Path
              d="M72 202C83 223 108 235 145 237"
              fill="none"
              stroke="#FFCA6B"
              strokeWidth="5"
              strokeLinecap="round"
              opacity="0.65"
            />

            {/* Soup */}
            <Ellipse cx="145" cy="169" rx="88" ry="34" fill="#F7B64A" />
            <Ellipse cx="145" cy="164" rx="79" ry="27" fill="url(#soupGradient)" />

            {/* Noodles */}
            <Path
              d="M84 165C95 138 118 147 129 162C141 179 159 179 171 158C185 135 203 148 210 164"
              fill="none"
              stroke="#FFF1BD"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <Path
              d="M89 174C105 191 120 147 143 153C163 158 165 186 185 179C196 175 201 163 204 158"
              fill="none"
              stroke="#FFE7A1"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <Path
              d="M103 157C116 143 129 149 140 163C152 178 172 173 180 156"
              fill="none"
              stroke="#F5C75B"
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Egg */}
            <Ellipse cx="144" cy="162" rx="24" ry="19" fill="#FFFDF0" />
            <Circle cx="144" cy="162" r="11" fill="#FFC644" />
            <Circle cx="140" cy="158" r="3" fill="#FFE58A" />

            {/* Pizza */}
            <Path
              d="M47 98L92 49C98 45 106 50 104 57L91 126Z"
              fill="#F6A22D"
            />
            <Path
              d="M53 98L94 57L84 115Z"
              fill="#FFD36D"
            />
            <Path
              d="M54 98L91 124"
              stroke="#E98A1D"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <Circle cx="78" cy="81" r="6" fill="#E65F24" />
            <Circle cx="88" cy="99" r="5" fill="#E65F24" />
            <Circle cx="93" cy="68" r="5" fill="#E65F24" />

            {/* Sushi */}
            <Ellipse cx="208" cy="85" rx="26" ry="13" fill="#E8D6C3" />
            <Path
              d="M182 81C183 67 230 67 233 81V105C229 122 188 122 182 105Z"
              fill="#37302E"
            />
            <Ellipse cx="208" cy="81" rx="22" ry="11" fill="#FFF8E9" />
            <Ellipse cx="208" cy="81" rx="12" ry="6" fill="#F39A35" />
            <Ellipse cx="208" cy="78" rx="5" ry="2" fill="#FFD57D" />

            {/* Burger */}
            <Path
              d="M218 153C222 132 254 129 273 145C282 152 286 163 284 170H215Z"
              fill="#ECA13D"
            />
            <Path
              d="M220 154C233 137 264 138 278 155"
              fill="none"
              stroke="#FFD17A"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <Path
              d="M216 171C235 179 264 179 283 169L279 184C259 195 234 193 218 184Z"
              fill="#5C3C27"
            />
            <Path
              d="M218 165C238 175 260 174 282 165"
              fill="none"
              stroke="#78A64A"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <Path
              d="M220 185C240 199 268 196 280 183C277 204 252 212 232 203C224 199 220 193 220 185Z"
              fill="#F5B34B"
            />

            {/* Sparkles */}
            <Path
              d="M37 133L29 122M42 119L39 105M55 116L62 103"
              stroke="#F5B52F"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <Circle cx="257" cy="112" r="4" fill="#F4A32E" />
          </>
        )}

        {type === "delivery" && (
          <>
            {/* Background */}
            <Circle cx="155" cy="137" r="108" fill="#FFF0DF" />

            {/* Decorative shapes */}
            <Circle cx="70" cy="91" r="13" fill="#FFE0B8" />
            <Circle cx="247" cy="163" r="10" fill="#FFE0B8" />
            <Path
              d="M42 178L49 168L56 178M253 83L260 73L267 83"
              stroke="#F5A13A"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />

            {/* Ground */}
            <Ellipse cx="155" cy="240" rx="105" ry="11" fill="#F2DCC4" />

            {/* Small drink */}
            <Path
              d="M207 132L247 132L242 190Q241 196 235 196H218Q212 196 211 190Z"
              fill="#D98B52"
            />
            <Path d="M211 147H244L241 184H215Z" fill="#F6C18A" />
            <Path
              d="M220 132L225 112"
              stroke="#8A6250"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <Rect x="204" y="126" width="46" height="9" rx="4" fill="#FFE3C2" />

            {/* Main takeaway box - side */}
            <Path
              d="M176 135L218 145V215L176 224Z"
              fill="#D96513"
            />

            {/* Main takeaway box */}
            <Path
              d="M82 137L176 135V224L82 214Z"
              fill="#F47C19"
            />

            {/* Box lid */}
            <Path
              d="M76 126L174 119L224 132L178 149L82 151L59 137Z"
              fill="#FFB44D"
            />
            <Path
              d="M82 151L178 149L224 132"
              stroke="#E96D12"
              strokeWidth="3"
              fill="none"
            />

            {/* Food inside */}
            <Path
              d="M94 124Q99 94 128 97Q157 95 164 124Z"
              fill="#F6C58D"
            />
            <Path
              d="M100 119Q110 101 125 108Q140 96 155 119"
              stroke="#E98B36"
              strokeWidth="7"
              strokeLinecap="round"
              fill="none"
            />
            <Circle cx="119" cy="112" r="5" fill="#E96D12" />
            <Circle cx="143" cy="108" r="5" fill="#7D9B55" />
            <Circle cx="132" cy="121" r="4" fill="#F3A52F" />

            {/* Box front label */}
            <Rect x="107" y="164" width="48" height="34" rx="10" fill="#FFF1DD" />
            <Circle cx="131" cy="177" r="9" fill="#F47C19" />
            <Path
              d="M124 180Q131 168 138 180"
              stroke="#FFF1DD"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
            />
            <Path
              d="M121 185H141"
              stroke="#FFF1DD"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Box side detail */}
            <Path
              d="M190 163L205 159V194L190 198Z"
              fill="#F58D2B"
              opacity="0.8"
            />

            {/* Small food accent */}
            <Path
              d="M62 204Q68 183 84 190Q97 195 91 211Z"
              fill="#7E9B55"
            />
            <Circle cx="77" cy="197" r="5" fill="#F5C15E" />

            {/* Sparkles */}
            <Path
              d="M54 112V126M47 119H61"
              stroke="#F4A13B"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <Path
              d="M254 207V219M248 213H260"
              stroke="#F4A13B"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </>
        )}

        {type === "tracking" && (
          <>
            {/* Background */}
            <Circle cx="151" cy="151" r="104" fill="#FFF0D9" />

            {/* Decorative leaves */}
            <Path
              d="M44 214C24 186 37 159 62 152C72 177 66 200 44 214Z"
              fill="#A8C879"
            />
            <Path
              d="M44 208L54 173"
              stroke="#7FA451"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <Path
              d="M248 218C231 191 244 166 271 160C278 187 268 207 248 218Z"
              fill="#A8C879"
            />

            {/* Phone shadow */}
            <Ellipse cx="150" cy="240" rx="76" ry="12" fill="#EEDCC6" />

            {/* Phone */}
            <G rotation={7} origin="150,145">
              <Rect x="84" y="36" width="133" height="198" rx="19" fill="#4B4141" />
              <Rect x="91" y="43" width="119" height="184" rx="13" fill="#FFF9F0" />
              <Rect x="130" y="49" width="40" height="5" rx="3" fill="#D8D0C7" />

              {/* Map background */}
              <Path
                d="M96 84L124 68L151 85L185 66M97 128L125 110L156 126L202 101M103 183L133 162L169 177L201 154"
                fill="none"
                stroke="#F3E8D9"
                strokeWidth="10"
                strokeLinecap="round"
              />

              <Path
                d="M108 164C130 156 129 120 156 121C174 121 174 94 187 87"
                fill="none"
                stroke="#F28B26"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray="7 8"
              />

              {/* Map destination */}
              <Path
                d="M174 91C174 80 183 72 194 76C207 80 208 94 198 105L190 116L180 105C176 100 174 96 174 91Z"
                fill="#F47C19"
              />
              <Circle cx="191" cy="90" r="5" fill="#FFF8EC" />

              {/* Starting point */}
              <Circle cx="108" cy="164" r="9" fill="#84B85A" />
              <Circle cx="108" cy="164" r="4" fill="#FFFFFF" />

              {/* Bottom map detail */}
              <Rect x="111" y="198" width="80" height="6" rx="3" fill="#E9DED2" />
              <Rect x="111" y="210" width="52" height="5" rx="3" fill="#E9DED2" />
            </G>

            {/* Food delivery bag */}
            <Path
              d="M187 176H269L279 229C280 238 274 244 265 244H195C186 244 180 237 182 229Z"
              fill="url(#bagGradient)"
            />
            <Path
              d="M207 178V166C207 151 219 144 229 144C242 144 253 153 253 166V178"
              fill="none"
              stroke="#F5A33B"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <Path
              d="M213 177V166C213 158 220 153 229 153C238 153 246 159 246 167V177"
              fill="none"
              stroke="#FFD28A"
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Bag logo */}
            <Path
              d="M214 198V218M242 198V218"
              stroke="#FFF6E7"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <Path
              d="M214 198C208 198 208 208 214 208M242 198C248 198 248 208 242 208"
              fill="none"
              stroke="#FFF6E7"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <Path
              d="M228 197V222"
              stroke="#FFF6E7"
              strokeWidth="5"
              strokeLinecap="round"
            />

            {/* Success badge */}
            <Circle cx="245" cy="58" r="29" fill="#84B85A" />
            <Circle cx="245" cy="58" r="23" fill="#94C56A" />
            <Path
              d="M232 58L241 67L258 48"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Sparkle */}
            <Path
              d="M57 102V119M49 110H65"
              stroke="#F3B34B"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </>
        )}
      </Svg>
    </View>
  )
}

export default function OnboardingScreen() {
  const router = useRouter()
  const { width } = useWindowDimensions()
  const listRef = useRef<FlatList<Slide>>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  function handleScrollEnd(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const nextIndex = Math.max(
      0,
      Math.min(slides.length - 1, Math.round(event.nativeEvent.contentOffset.x / width)),
    )
    setActiveIndex(nextIndex)
  }

  function goTo(index: number) {
    listRef.current?.scrollToIndex({ index, animated: true })
    setActiveIndex(index)
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <AppBackground />
      <StatusBar style="dark" />
      <View className="flex-1">
        <View className="items-end px-6 pt-2">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Bỏ qua hướng dẫn"
            className="px-2 py-2"
            onPress={() => router.replace("/(auth)/login")}
          >
            <Text className="text-body font-medium text-muted-foreground">Bỏ qua</Text>
          </Pressable>
        </View>

        <FlatList
          ref={listRef}
          data={slides}
          horizontal
          pagingEnabled
          className="flex-1"
          removeClippedSubviews={false}
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.key}
          onMomentumScrollEnd={handleScrollEnd}
          getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
          renderItem={({ item }) => (
            <View style={{ width }} className="items-center justify-center px-7">
              <Illustration type={item.key} />
              <Text className="mt-1 text-center text-display-xl font-bold leading-9 text-heading">{item.title}</Text>
              <Text className="mt-4 max-w-xs text-center text-body leading-6 text-muted-foreground">{item.description}</Text>
            </View>
          )}
        />

        <View className="px-6 pb-2">
          <View className="mb-6 flex-row items-center justify-center gap-2" accessibilityRole="tablist">
            {slides.map((slide, index) => (
              <View
                key={slide.key}
                accessibilityLabel={`Trang ${index + 1} trên ${slides.length}`}
                className={index === activeIndex ? "h-3 w-3 rounded-full bg-primary" : "h-2.5 w-2.5 rounded-full bg-border"}
              />
            ))}
          </View>

          <Button
            accessibilityLabel={activeIndex === slides.length - 1 ? "Bắt đầu sử dụng" : "Tiếp tục"}
            className="h-14 items-center justify-center rounded-full bg-primary"
            onPress={() => {
              if (activeIndex < slides.length - 1) {
                goTo(activeIndex + 1)
              } else {
                router.replace("/(auth)/login")
              }
            }}
          >
            <Text className="text-body font-semibold text-white">{activeIndex === slides.length - 1 ? "Bắt đầu" : "Tiếp tục"}</Text>
          </Button>
        </View>
      </View>
    </SafeAreaView>
  )
}
