export type UnitType = 'Unspecified' | 'Pieces' | 'Kilograms' | 'Liters'
export type Category =
  | 'Unspecified'
  | 'Meat'
  | 'Vegetables'
  | 'Dairy'
  | 'DryGoods'
  | 'Spices'
  | 'Other'
export type StorageLocation = 'Unspecified' | 'Fridge' | 'Freezer' | 'Pantry'

export const UNIT_TYPES: UnitType[] = ['Unspecified', 'Pieces', 'Kilograms', 'Liters']
export const CATEGORIES: Category[] = [
  'Unspecified',
  'Meat',
  'Vegetables',
  'Dairy',
  'DryGoods',
  'Spices',
  'Other',
]
export const STORAGE_LOCATIONS: StorageLocation[] = [
  'Unspecified',
  'Fridge',
  'Freezer',
  'Pantry',
]

export const UNIT_LABELS: Record<UnitType, string> = {
  Unspecified: '-',
  Pieces: 'szt',
  Kilograms: 'kg',
  Liters: 'l',
}

export const CATEGORY_LABELS: Record<Category, string> = {
  Unspecified: '-',
  Meat: 'mięso',
  Vegetables: 'warzywa',
  Dairy: 'nabiał',
  DryGoods: 'sypkie',
  Spices: 'przyprawy',
  Other: 'inne',
}

export const LOCATION_LABELS: Record<StorageLocation, string> = {
  Unspecified: '-',
  Fridge: 'lodówka',
  Freezer: 'zamrażarka',
  Pantry: 'szafki',
}

// StockItem.location comes back from the API as a numeric enum value (0-3),
// not as a string, so it needs its own index-based mapping.
export const LOCATION_BY_INDEX: StorageLocation[] = STORAGE_LOCATIONS

export interface ProductDefinition {
  name: { value: string }
  unit: UnitType
  category: Category
}

export interface StockItem {
  id: { value: string }
  name: { value: string }
  amount: number
  location: number
  typeName: { value: string } | null
  type: ProductDefinition | null
}

export interface CreateProductDefinitionRequest {
  name: string
  unit: UnitType
  category: Category
}

export interface UpdateProductDefinitionRequest {
  unit?: UnitType
  category?: Category
}

export interface CreateStockItemRequest {
  name: string
  amount: number
  location?: StorageLocation
}

export interface UpdateStockItemRequest {
  name?: string
  amount?: number
  location?: StorageLocation
}
