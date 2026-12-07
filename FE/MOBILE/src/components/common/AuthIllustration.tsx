import Svg, { Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from "react-native-svg"

// 3D-style food illustration matching the reference layout:
// orange fries box + drink cup (left/centre), paper delivery bag and
// hamburger (right), on a soft peach blob.
export default function AuthIllustration({ size = 168 }: { size?: number }) {
    return (
        <Svg width={size} height={size} viewBox="0 0 200 200">
            <Defs>
                <RadialGradient id="blob" cx="0.42" cy="0.3" r="0.8">
                    <Stop offset="0" stopColor="#FDE0C8" />
                    <Stop offset="0.65" stopColor="#F9D0AF" />
                    <Stop offset="1" stopColor="#F6BE98" />
                </RadialGradient>

                <LinearGradient id="friesBox" x1="0" y1="0" x2="1" y2="0.15">
                    <Stop offset="0" stopColor="#FFA85E" />
                    <Stop offset="0.3" stopColor="#FF8E3D" />
                    <Stop offset="1" stopColor="#DC5B0B" />
                </LinearGradient>
                <LinearGradient id="fries" x1="0" y1="0" x2="1" y2="0.2">
                    <Stop offset="0" stopColor="#FFD97A" />
                    <Stop offset="1" stopColor="#F5A82B" />
                </LinearGradient>

                <LinearGradient id="cupBody" x1="0" y1="0" x2="1" y2="0.12">
                    <Stop offset="0" stopColor="#FFB877" />
                    <Stop offset="0.22" stopColor="#FF9B4D" />
                    <Stop offset="0.62" stopColor="#F97C24" />
                    <Stop offset="1" stopColor="#DE5A0B" />
                </LinearGradient>
                <LinearGradient id="cupLid" x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor="#FFFFFF" />
                    <Stop offset="1" stopColor="#F3E3D5" />
                </LinearGradient>
                <LinearGradient id="straw" x1="0" y1="0" x2="1" y2="0.25">
                    <Stop offset="0" stopColor="#F8913A" />
                    <Stop offset="1" stopColor="#D2520B" />
                </LinearGradient>

                <LinearGradient id="bagBody" x1="0" y1="0" x2="1" y2="0.18">
                    <Stop offset="0" stopColor="#FFB169" />
                    <Stop offset="0.24" stopColor="#FF8E3D" />
                    <Stop offset="0.68" stopColor="#F4741F" />
                    <Stop offset="1" stopColor="#D65A0A" />
                </LinearGradient>
                <LinearGradient id="bagTop" x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor="#FFFFFF" />
                    <Stop offset="1" stopColor="#F0DFD1" />
                </LinearGradient>

                <LinearGradient id="bunTop" x1="0.15" y1="0" x2="0.55" y2="1">
                    <Stop offset="0" stopColor="#FFD289" />
                    <Stop offset="0.5" stopColor="#F6AC4C" />
                    <Stop offset="1" stopColor="#DE8C2B" />
                </LinearGradient>
                <LinearGradient id="bunBottom" x1="0.15" y1="0" x2="0.5" y2="1">
                    <Stop offset="0" stopColor="#F7BC70" />
                    <Stop offset="1" stopColor="#DA8C2E" />
                </LinearGradient>
                <LinearGradient id="cheese" x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor="#FFD64F" />
                    <Stop offset="1" stopColor="#F1AC1E" />
                </LinearGradient>
                <LinearGradient id="patty" x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor="#9C6335" />
                    <Stop offset="1" stopColor="#6B3D1D" />
                </LinearGradient>
                <LinearGradient id="lettuce" x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor="#9ED068" />
                    <Stop offset="1" stopColor="#64A63A" />
                </LinearGradient>
                <RadialGradient id="label" cx="0.35" cy="0.3" r="0.8">
                    <Stop offset="0" stopColor="#FFFFFF" />
                    <Stop offset="1" stopColor="#F4E5D7" />
                </RadialGradient>
            </Defs>

            {/* soft peach blob */}
            <Ellipse cx={100} cy={96} rx={94} ry={88} fill="url(#blob)" />

            {/* ground shadow */}
            <Ellipse cx={108} cy={186} rx={70} ry={9} fill="#C98A57" opacity={0.15} />

            {/* ===== fries box (front left) ===== */}
            <G>
                {/* fries */}
                <Path d="M40 76l4-34 10 2-4 32z" fill="url(#fries)" />
                <Path d="M54 74l2-36 10 1-1 35z" fill="#FFC53D" />
                <Path d="M68 75l7-32 9 3-7 29z" fill="url(#fries)" />
                <Path d="M80 78l11-28 8 5-10 25z" fill="#FFC53D" />

                {/* box */}
                <Path d="M32 74h58l-6 96a9 9 0 0 1-9 8H47a9 9 0 0 1-9-8z" fill="url(#friesBox)" />
                <Path d="M70 74h20l-6 96a9 9 0 0 1-9 8H61z" fill="#BE4A05" opacity={0.28} />
                <Path d="M38 84h7v88h-7z" fill="#FFFFFF" opacity={0.28} />
                <Path d="M30 68h62v10H30z" fill="#FFF6EC" />
                <Path d="M30 68h62v3H30z" fill="#FFFFFF" />

                {/* label */}
                <Ellipse cx={61} cy={116} rx={16} ry={13} fill="url(#label)" />
                <Ellipse cx={57} cy={112} rx={6} ry={4} fill="#FFFFFF" opacity={0.8} />
                <Path d="M54 116h14M61 109v14" stroke="#F4741F" strokeWidth={3} strokeLinecap="round" />
            </G>

            {/* ===== take-away drink cup (centre) ===== */}
            <G>
                <Path d="M100 48l-8-38 11-2 8 38z" fill="url(#straw)" />
                <Path d="M95 13l-7-2 11-2z" fill="#FFFFFF" opacity={0.35} />

                <Rect x={78} y={42} width={56} height={15} rx={7.5} fill="url(#cupLid)" />
                <Rect x={78} y={42} width={56} height={5} rx={2.5} fill="#FFFFFF" />
                <Rect x={85} y={57} width={42} height={7} rx={3.5} fill="#E9D2BE" />

                <Path d="M84 64h44l-7 106a11 11 0 0 1-11 10H102a11 11 0 0 1-11-10z" fill="url(#cupBody)" />
                <Path d="M114 64h14l-7 106a11 11 0 0 1-11 10h-8z" fill="#BE4A05" opacity={0.28} />
                <Path d="M89 68h7v100h-7z" fill="#FFFFFF" opacity={0.32} />

                <Rect x={93} y={108} width={28} height={26} rx={6} fill="#FFF8F2" opacity={0.94} />
                <Rect x={97} y={114} width={20} height={4.5} rx={2.2} fill="#F4D6BE" />
            </G>

            {/* ===== paper delivery bag (back right) ===== */}
            <G>
                <Path d="M140 30h46l7 124a11 11 0 0 1-11 12h-38a11 11 0 0 1-11-12z" fill="url(#bagBody)" />
                <Path d="M172 30h14l7 124a11 11 0 0 1-11 12h-12z" fill="#BF4B07" opacity={0.3} />
                <Path d="M144 44h7v108h-7z" fill="#FFFFFF" opacity={0.26} />

                <Path d="M140 30h46v13h-46z" fill="url(#bagTop)" />
                <Path d="M140 30h46v3h-46z" fill="#FFFFFF" opacity={0.85} />
                <Path
                    d="M150 30v-5a10 10 0 0 1 10-10h6a10 10 0 0 1 10 10v5"
                    stroke="url(#bagBody)"
                    strokeWidth={4}
                    fill="none"
                    strokeLinecap="round"
                />

                <Ellipse cx={163} cy={96} rx={16} ry={13} fill="url(#label)" />
                <Ellipse cx={159} cy={92} rx={5.5} ry={3.8} fill="#FFFFFF" opacity={0.8} />
                <Path d="M156 96h14M163 89v14" stroke="#F4741F" strokeWidth={2.8} strokeLinecap="round" />
            </G>

            {/* ===== hamburger (bottom right) ===== */}
            <G>
                <Path d="M112 148a32 26 0 0 1 64 0z" fill="url(#bunTop)" />
                <Ellipse cx={130} cy={135} rx={3.4} ry={2.3} fill="#FFF3DE" opacity={0.85} transform="rotate(-18 130 135)" />
                <Ellipse cx={145} cy={130} rx={2.9} ry={1.9} fill="#FFF3DE" opacity={0.85} transform="rotate(12 145 130)" />
                <Ellipse cx={159} cy={137} rx={3.2} ry={2.2} fill="#FFF3DE" opacity={0.85} transform="rotate(-8 159 137)" />
                <Path d="M144 123a32 26 0 0 1 32 25h-32z" fill="#C57B24" opacity={0.22} />

                <Path d="M112 148h64l-4 7h-56z" fill="url(#cheese)" />
                <Path d="M110 154h68l-3 7h-62z" fill="url(#lettuce)" />
                <Path d="M113 160h62l-3 6h-56z" fill="url(#patty)" />
                <Path d="M111 165h66l-2 5h-62z" fill="url(#cheese)" />

                <Path d="M109 169h70v13a10 10 0 0 1-10 10h-50a10 10 0 0 1-10-10z" fill="url(#bunBottom)" />
                <Path d="M109 169h70v4h-70z" fill="#FFD08F" opacity={0.5} />
                <Path d="M146 169h33v13a10 10 0 0 1-10 10h-23z" fill="#C57C26" opacity={0.22} />
            </G>
        </Svg>
    )
}
