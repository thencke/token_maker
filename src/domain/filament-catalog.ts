import type { FilamentColor } from './token-design'

export const filamentCatalog: FilamentColor[] = [
  { name: 'Jade White', hex: '#FFFFFF' },
  { name: 'Beige', hex: '#F7E6DE' },
  { name: 'Light Gray', hex: '#D1D3D5' },
  { name: 'Silver', hex: '#A6A9AA' },
  { name: 'Gray', hex: '#8E9089' },
  { name: 'Dark Gray', hex: '#545454' },
  { name: 'Blue Grey', hex: '#5B6579' },
  { name: 'Black', hex: '#000000' },
  { name: 'Magenta', hex: '#EC008C' },
  { name: 'Pink', hex: '#F55A74' },
  { name: 'Hot Pink', hex: '#F5547C' },
  { name: 'Maroon Red', hex: '#9D2235' },
  { name: 'Red', hex: '#C12E1F' },
  { name: 'Orange', hex: '#FF6A13' },
  { name: 'Pumpkin Orange', hex: '#FF9016' },
  { name: 'Gold', hex: '#E4BD68' },
  { name: 'Sunflower Yellow', hex: '#FEC600' },
  { name: 'Yellow', hex: '#F4EE2A' },
  { name: 'Bright Green', hex: '#BECF00' },
  { name: 'Bambu Green', hex: '#00AE42' },
  { name: 'Mistletoe Green', hex: '#3F8E43' },
  { name: 'Bronze', hex: '#847D48' },
  { name: 'Cocoa Brown', hex: '#6F5034' },
  { name: 'Brown', hex: '#9D432C' },
  { name: 'Turquoise', hex: '#00B1B7' },
  { name: 'Cyan', hex: '#0086D6' },
  { name: 'Blue', hex: '#0A2989' },
  { name: 'Cobalt Blue', hex: '#0056B8' },
  { name: 'Purple', hex: '#5E43B7' },
  { name: 'Indigo Purple', hex: '#482960' },
]

export function filamentByHex(hex: string): FilamentColor | undefined {
  return filamentCatalog.find((color) => color.hex.toLowerCase() === hex.toLowerCase())
}
