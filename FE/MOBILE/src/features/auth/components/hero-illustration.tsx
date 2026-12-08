import Svg, { Circle, Ellipse, Path, Rect } from "react-native-svg"

export default function HeroIllustration() {
  return (
    <Svg accessible accessibilityLabel="Người giao món ăn trên xe máy màu cam" width="100%" height="100%" viewBox="0 0 210 210">
      <Path d="M10 175V88h29v87m8 0V48h34v127m70 0V68h25v107m8 0V110h23v65" fill="#FFE5BA" />
      <Ellipse cx="110" cy="191" rx="96" ry="8" fill="#F3D3A0" />
      <Path d="M177 12c-10 0-17 7-17 16 0 12 17 29 17 29s17-17 17-29c0-9-7-16-17-16Z" fill="#F97316" />
      <Circle cx="177" cy="28" r="6" fill="#FFF7ED" />
      <Circle cx="58" cy="171" r="22" fill="#49342A" />
      <Circle cx="58" cy="171" r="12" fill="#EBDAC3" />
      <Circle cx="170" cy="171" r="22" fill="#49342A" />
      <Circle cx="170" cy="171" r="12" fill="#EBDAC3" />
      <Path d="M34 157c0-24 17-39 46-39h34l15-34h18l-9 51 22 7v22H34Z" fill="#F97316" />
      <Path d="M126 157h30l-12-63 14-4 21 68" fill="#FFA42C" />
      <Path d="M148 89h18" stroke="#49342A" strokeWidth="6" strokeLinecap="round" />
      <Ellipse cx="157" cy="94" rx="6" ry="9" fill="#FFF1D4" />
      <Rect x="18" y="85" width="43" height="45" rx="5" fill="#F97316" stroke="#B95412" strokeWidth="3" />
      <Path d="M40 87v42" stroke="#FFB343" strokeWidth="4" />
      <Path d="M70 119h43" stroke="#49342A" strokeWidth="10" strokeLinecap="round" />
      <Path d="m98 110 23 15-9 31h-15l7-26-25-9" fill="#56392B" />
      <Path d="M97 155h18v7H95Z" fill="#332720" />
      <Path d="M78 70c-10 8-14 28-12 42l32 4 5-30-9-15Z" fill="#FF9620" />
      <Path d="m94 79 16 21 27-7" fill="none" stroke="#FF9620" strokeWidth="13" strokeLinecap="round" />
      <Path d="m136 93 9-1" stroke="#E9AA74" strokeWidth="7" strokeLinecap="round" />
      <Path d="M81 65v12l13 3V64" fill="#E9AA74" />
      <Ellipse cx="91" cy="51" rx="17" ry="21" fill="#F3BC87" />
      <Path d="M71 52c-5-29 35-37 40-8l-23-3-8 17Z" fill="#F97316" />
      <Path d="M78 46c5-9 17-11 26-7" fill="none" stroke="#FFBA4F" strokeWidth="4" strokeLinecap="round" />
      <Path d="M98 48v7m-8-7v6" stroke="#49342A" strokeWidth="2" strokeLinecap="round" />
      <Path d="M92 61q5 4 9-1" fill="none" stroke="#9D5A36" strokeWidth="2" strokeLinecap="round" />
      <Path d="m39 64-8-11m21 5-2-14" stroke="#F9B64D" strokeWidth="5" strokeLinecap="round" />
    </Svg>
  )
}
