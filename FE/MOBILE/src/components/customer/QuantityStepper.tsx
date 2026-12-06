import { Text, TouchableOpacity, View } from "react-native"

// TODO: implement quantity stepper (- value +)

interface QuantityStepperProps {
    value: number
    min?: number
    max?: number
    onChange: (value: number) => void
}

export default function QuantityStepper({ value, min = 1, max = 99, onChange }: QuantityStepperProps) {
    return (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <TouchableOpacity onPress={() => onChange(Math.max(min, value - 1))} disabled={value <= min}>
                <Text>-</Text>
            </TouchableOpacity>
            <Text>{value}</Text>
            <TouchableOpacity onPress={() => onChange(Math.min(max, value + 1))} disabled={value >= max}>
                <Text>+</Text>
            </TouchableOpacity>
        </View>
    )
}
