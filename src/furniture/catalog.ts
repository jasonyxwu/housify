export interface CatalogItem {
  type: string
  name: string
  color: string
}
export interface ModelVariant {
  name: string
  build(): import('three').Group
}
export type VariantFamily = Record<string, ModelVariant[]>

export const catalog: CatalogItem[] = [
  ['sofa', 'Sofa', '#98b687'],
  ['chair', 'Armchair', '#eeaa66'],
  ['table', 'Coffee table', '#d49155'],
  ['lamp', 'Floor lamp', '#ffc060'],
  ['plant', 'Plant', '#eb9169'],
  ['shelf', 'Bookshelf', '#cb8452'],
  ['bed', 'Bed', '#92b7bc'],
  ['nightstand', 'Nightstand', '#df9f68'],
  ['stool', 'Stool', '#ee8b72'],
  ['rug', 'Rug', '#efcba0'],
  ['triangle', 'Triangle table', '#efa375'],
  ['desk', 'Writing desk', '#79b7aa'],
  ['dining', 'Dining table', '#dfab74'],
  ['diningChair', 'Dining chair', '#f7c568'],
  ['cabinet', 'Sideboard', '#82a899'],
  ['globe', 'Globe lamp', '#ffcc8d'],
  ['pouf', 'Flower pouf', '#e79394'],
  ['vase', 'Fluted vase', '#d78b67'],
  ['mirror', 'Arch mirror', '#c48752'],
  ['sculpture', 'Infinity loop', '#d68656'],
  ['palm', 'Fan palm', '#deb176'],
  ['pedestal', 'Plinth', '#ebd9ba'],
  ['magazine', 'Magazine rack', '#ac6a41'],
  ['screen', 'Folding screen', '#b6bf91'],
  ['planter', 'Herb trough', '#809b93'],
  ['clock', 'Studio clock', '#417b78'],
  ['art', 'Framed print', '#af6841'],
  ['wallShelf', 'Wall shelf', '#ca8754'],
  ['wallMirror', 'Wall mirror', '#cd905b'],
].map(([type, name, color]) => ({ type, name, color }))

export const categories: Record<string, string[]> = {
  Seating: ['sofa', 'chair', 'diningChair', 'pouf', 'stool'],
  Tables: ['desk', 'table', 'dining', 'triangle'],
  Bedroom: ['bed', 'nightstand'],
  Storage: ['shelf', 'cabinet', 'magazine'],
  Lighting: ['lamp', 'globe'],
  Plants: ['plant', 'planter', 'palm'],
  Decor: ['vase', 'mirror', 'sculpture', 'pedestal', 'screen', 'clock', 'rug'],
  Wall: ['art', 'wallShelf', 'wallMirror'],
}
