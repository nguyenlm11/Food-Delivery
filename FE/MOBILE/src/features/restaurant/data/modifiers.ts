// Nhóm tuỳ chọn (size, topping, mức đường...) gắn theo món.
// Shape bám ModifierGroup / ModifierOption / FoodModifierGroup của BE.
// Khi nối API: GET /modifier-groups?foodId= hoặc endpoint tương đương,
// chỉ cần thay ruột getModifierGroupsByFoodId.

export interface ModifierOption {
  _id: string
  groupId: string
  name: string
  priceAdjustment: number
  sortOrder: number
}

export interface ModifierGroup {
  _id: string
  name: string
  minSelect: number
  maxSelect: number
  options: ModifierOption[]
}

const MOCK_MODIFIERS: Record<string, ModifierGroup[]> = {
  "food-1": [
    {
      _id: "grp-size",
      name: "Chọn cỡ",
      minSelect: 1,
      maxSelect: 1,
      options: [
        { _id: "opt-size-s", groupId: "grp-size", name: "Vừa", priceAdjustment: 0, sortOrder: 1 },
        { _id: "opt-size-l", groupId: "grp-size", name: "Lớn", priceAdjustment: 10000, sortOrder: 2 },
      ],
    },
    {
      _id: "grp-topping",
      name: "Thêm topping",
      minSelect: 0,
      maxSelect: 3,
      options: [
        { _id: "opt-top-suon", groupId: "grp-topping", name: "Thêm sườn", priceAdjustment: 20000, sortOrder: 1 },
        { _id: "opt-top-trung", groupId: "grp-topping", name: "Thêm trứng", priceAdjustment: 8000, sortOrder: 2 },
        { _id: "opt-top-bi", groupId: "grp-topping", name: "Thêm bì", priceAdjustment: 10000, sortOrder: 3 },
      ],
    },
  ],
  "food-4": [
    {
      _id: "grp-sugar",
      name: "Mức đường",
      minSelect: 1,
      maxSelect: 1,
      options: [
        { _id: "opt-sugar-0", groupId: "grp-sugar", name: "Không đường", priceAdjustment: 0, sortOrder: 1 },
        { _id: "opt-sugar-50", groupId: "grp-sugar", name: "50% đường", priceAdjustment: 0, sortOrder: 2 },
        { _id: "opt-sugar-100", groupId: "grp-sugar", name: "100% đường", priceAdjustment: 0, sortOrder: 3 },
      ],
    },
    {
      _id: "grp-topping-drink",
      name: "Thêm topping",
      minSelect: 0,
      maxSelect: 2,
      options: [
        { _id: "opt-top-tranchau", groupId: "grp-topping-drink", name: "Trân châu", priceAdjustment: 5000, sortOrder: 1 },
        { _id: "opt-top-pudding", groupId: "grp-topping-drink", name: "Pudding", priceAdjustment: 7000, sortOrder: 2 },
      ],
    },
  ],
}

export function getModifierGroupsByFoodId(foodId: string) {
  return MOCK_MODIFIERS[foodId] ?? []
}
