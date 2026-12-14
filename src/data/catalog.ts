export type GenderFilter = 'WOMAN' | 'ALL' | 'MEN';

export type CategorySlug =
  | 'NEW IN'
  | 'SALE'
  | 'CLOTHING'
  | 'SHOES'
  | 'SPORTSWEAR'
  | 'BAGS'
  | 'ACCESSORIES';

export type SubCategorySlug = 'ALL' | 'COATS' | 'DENIM' | 'JACKETS' | 'SUITS' | 'SHIRTS';

export type GarmentModelType = 'parka' | 'anorak' | 'poncho' | 'coat' | 'trench' | 'boots' | 'loafers' | 'bag';

export interface ProductColorOption {
  name: string;
  hex: string;
}

export interface ProductGalleryAngle {
  id: string;
  label: string;
  type: 'image' | '3d';
  image?: string;
  objectPosition?: string;
  scale?: number;
}

export interface ProductItem {
  id: string;
  designer: string;
  title: string;
  price: number;
  originalPrice?: number;
  category: CategorySlug;
  subCategory: SubCategorySlug;
  gender: 'WOMAN' | 'MEN' | 'UNISEX';
  image: string;
  objectPosition?: string;
  imageScale?: number;
  productCode: string;
  sizes: string[];
  colors: ProductColorOption[];
  theLook: string;
  about: string[];
  washing: string;
  modelType: GarmentModelType;
  angles: ProductGalleryAngle[];
}

export interface WheelCategoryConfig {
  slug: CategorySlug;
  leftPreview: {
    productId: string;
    image: string;
    price: number;
    originalPrice?: number;
    objectPosition?: string;
    scale?: number;
  };
  rightPreview: {
    productId: string;
    image: string;
    price: number;
    originalPrice?: number;
    objectPosition?: string;
    scale?: number;
  };
}

export const IMAGES = {
  camelParka: '/src/assets/images/fashion_camel_parka_1796375368703.jpg',
  techParka: '/src/assets/images/fashion_technical_parka_1796375367801.jpg',
  silverPoncho: '/src/assets/images/fashion_silver_poncho_1796375369048.jpg',
  yellowCoat: '/src/assets/images/fashion_yellow_coat_1796375369092.jpg',
  ivoryTrench: '/src/assets/images/fashion_ivory_trench_1796375368790.jpg',
  accessories: '/src/assets/images/fashion_editorial_accessories_1796375369531.jpg',
};

export const PRODUCTS: ProductItem[] = [
  {
    id: 'moon-choi-parka',
    designer: 'MOON CHOI',
    title: 'METALLIC-PANNELED COTTON PARKA',
    price: 1340,
    category: 'CLOTHING',
    subCategory: 'COATS',
    gender: 'WOMAN',
    image: IMAGES.camelParka,
    objectPosition: '50% 18%',
    imageScale: 1.05,
    productCode: '1802635',
    sizes: ['UK 6', 'UK 8', 'UK 10', 'UK 12', 'UK 14', 'UK 16'],
    colors: [
      { name: 'Camel Gabardine', hex: '#B99E7E' },
      { name: 'Obsidian', hex: '#1B1A19' },
      { name: 'Stone Grey', hex: '#8F8B85' },
      { name: 'Sage Olive', hex: '#5E6455' },
      { name: 'Chalk Ivory', hex: '#EAE6DE' },
      { name: 'Espresso', hex: '#4B3E35' },
    ],
    theLook:
      "Moon Choi's parka puts a sporty spin on the timeless trench, featuring oversized lapels and a sculpted storm flap. Tailored from double-faced brushed cotton with subtle metallic hardware and a belted silhouette designed for effortless everyday layering.",
    about: ['Lining: Polyester 100%', 'Outer: Cotton Gabardine 100%'],
    washing: 'Dry Clean Only',
    modelType: 'parka',
    angles: [
      { id: 'front', label: 'FRONT', type: 'image', image: IMAGES.camelParka, objectPosition: '50% 18%', scale: 1.05 },
      { id: 'detail', label: 'LAPEL', type: 'image', image: IMAGES.camelParka, objectPosition: '50% 42%', scale: 1.38 },
      { id: 'silhouette', label: 'DRAPE', type: 'image', image: IMAGES.ivoryTrench, objectPosition: '50% 25%', scale: 1.05 },
      { id: 'hardware', label: 'BELT', type: 'image', image: IMAGES.camelParka, objectPosition: '50% 62%', scale: 1.45 },
      { id: 'studio-3d', label: '3D', type: '3d' },
    ],
  },
  {
    id: 'acw-storm-anorak',
    designer: 'A-COLD-WALL*',
    title: 'TECHNICAL UTILITY STORM PARKA',
    price: 1240,
    category: 'CLOTHING',
    subCategory: 'JACKETS',
    gender: 'MEN',
    image: IMAGES.techParka,
    objectPosition: '50% 15%',
    imageScale: 1.05,
    productCode: '1904412',
    sizes: ['UK 8', 'UK 10', 'UK 12', 'UK 14', 'UK 16'],
    colors: [
      { name: 'Charcoal Olive', hex: '#2D302A' },
      { name: 'Tarmac Black', hex: '#191919' },
      { name: 'Signal Ochre', hex: '#C66A2B' },
      { name: 'Ash Mist', hex: '#9A9B96' },
    ],
    theLook:
      'Constructed in weather-sealed technical ripstop with articulated storm hood, tonal matte zip closures, and signature burnt-orange webbing hardware.',
    about: ['Lining: Recycled Nylon 100%', 'Outer: Technical Ripstop 100%'],
    washing: 'Specialist Clean Only',
    modelType: 'anorak',
    angles: [
      { id: 'front', label: 'FRONT', type: 'image', image: IMAGES.techParka, objectPosition: '50% 15%', scale: 1.05 },
      { id: 'detail', label: 'STRAP', type: 'image', image: IMAGES.techParka, objectPosition: '52% 45%', scale: 1.4 },
      { id: 'profile', label: 'SIDE', type: 'image', image: IMAGES.silverPoncho, objectPosition: '48% 22%', scale: 1.05 },
      { id: 'studio-3d', label: '3D', type: '3d' },
    ],
  },
  {
    id: 'yproject-silver-cape',
    designer: 'Y/PROJECT',
    title: 'REFLECTIVE METALLIC HOODED CAPE',
    price: 560,
    category: 'CLOTHING',
    subCategory: 'JACKETS',
    gender: 'MEN',
    image: IMAGES.silverPoncho,
    objectPosition: '50% 15%',
    imageScale: 1.06,
    productCode: '1740982',
    sizes: ['UK 6', 'UK 8', 'UK 10', 'UK 12', 'UK 14'],
    colors: [
      { name: 'Liquid Silver', hex: '#B8BDC2' },
      { name: 'Graphite', hex: '#43464B' },
      { name: 'Frost White', hex: '#EAECEE' },
    ],
    theLook:
      'Fluid metallic-coated technical nylon cape engineered with an exaggerated sculptural hood and dropped raglan shoulders that catch ambient studio light.',
    about: ['Lining: Cupro 100%', 'Outer: Metallic Coated Nylon 100%'],
    washing: 'Wipe Clean / Cold Hand Wash',
    modelType: 'poncho',
    angles: [
      { id: 'front', label: 'SIDE', type: 'image', image: IMAGES.silverPoncho, objectPosition: '50% 15%', scale: 1.06 },
      { id: 'hood', label: 'HOOD', type: 'image', image: IMAGES.silverPoncho, objectPosition: '52% 28%', scale: 1.42 },
      { id: 'drape', label: 'BACK', type: 'image', image: IMAGES.silverPoncho, objectPosition: '55% 48%', scale: 1.3 },
      { id: 'studio-3d', label: '3D', type: '3d' },
    ],
  },
  {
    id: 'vetements-yellow-coat',
    designer: 'VETEMENTS',
    title: 'CHARTREUSE GRAPHIC WOOL COAT',
    price: 560,
    originalPrice: 890,
    category: 'SALE',
    subCategory: 'COATS',
    gender: 'WOMAN',
    image: IMAGES.yellowCoat,
    objectPosition: '50% 14%',
    imageScale: 1.05,
    productCode: '2108841',
    sizes: ['UK 6', 'UK 8', 'UK 10', 'UK 12'],
    colors: [
      { name: 'Chartreuse', hex: '#D4DB1F' },
      { name: 'Onyx', hex: '#181818' },
      { name: 'Camel', hex: '#B99E7E' },
    ],
    theLook:
      'Sharp editorial overcoat cut in heavyweight virgin wool with architectural sleeve proportions and contrast typographic screenprint detailing.',
    about: ['Lining: Viscose 100%', 'Outer: Virgin Wool 100%'],
    washing: 'Dry Clean Only',
    modelType: 'coat',
    angles: [
      { id: 'profile', label: 'SIDE', type: 'image', image: IMAGES.yellowCoat, objectPosition: '50% 14%', scale: 1.05 },
      { id: 'print', label: 'SLEEVE', type: 'image', image: IMAGES.yellowCoat, objectPosition: '54% 44%', scale: 1.4 },
      { id: 'bag', label: 'DETAIL', type: 'image', image: IMAGES.yellowCoat, objectPosition: '48% 64%', scale: 1.45 },
      { id: 'studio-3d', label: '3D', type: '3d' },
    ],
  },
  {
    id: 'toteme-ivory-trench',
    designer: 'TOTEME',
    title: 'ARCHITECTURAL BELTED IVORY TRENCH',
    price: 820,
    category: 'CLOTHING',
    subCategory: 'COATS',
    gender: 'WOMAN',
    image: IMAGES.ivoryTrench,
    objectPosition: '50% 15%',
    imageScale: 1.05,
    productCode: '1652019',
    sizes: ['UK 6', 'UK 8', 'UK 10', 'UK 12', 'UK 14'],
    colors: [
      { name: 'Warm Ivory', hex: '#EDE8DD' },
      { name: 'Sandstone', hex: '#C7B8A1' },
      { name: 'Moss Knit', hex: '#4E5540' },
    ],
    theLook:
      'Relaxed full-length ivory coat tailored with crisp notch lapels, concealed placket, and D-ring self-fabric belt styled over tonal wide-leg wool trousers.',
    about: ['Lining: Silk Blend 100%', 'Outer: Organic Cotton Twill 100%'],
    washing: 'Dry Clean Only',
    modelType: 'trench',
    angles: [
      { id: 'front', label: 'FRONT', type: 'image', image: IMAGES.ivoryTrench, objectPosition: '50% 15%', scale: 1.05 },
      { id: 'collar', label: 'COLLAR', type: 'image', image: IMAGES.ivoryTrench, objectPosition: '50% 34%', scale: 1.38 },
      { id: 'belt', label: 'WAIST', type: 'image', image: IMAGES.ivoryTrench, objectPosition: '50% 52%', scale: 1.4 },
      { id: 'studio-3d', label: '3D', type: '3d' },
    ],
  },
  {
    id: 'lemaire-belted-coat',
    designer: 'LEMAIRE',
    title: 'DOUBLE-FACED GABARDINE OVERCOAT',
    price: 930,
    category: 'CLOTHING',
    subCategory: 'COATS',
    gender: 'WOMAN',
    image: IMAGES.camelParka,
    objectPosition: '50% 48%',
    imageScale: 1.24,
    productCode: '1589320',
    sizes: ['UK 6', 'UK 8', 'UK 10', 'UK 12', 'UK 14'],
    colors: [
      { name: 'Roasted Camel', hex: '#B19370' },
      { name: 'Deep Charcoal', hex: '#282725' },
      { name: 'Chalk', hex: '#EBE7DF' },
    ],
    theLook:
      'Clean architectural tailoring in double-faced brushed gabardine with horn buttons, deep welt pockets, and effortless fluid volume.',
    about: ['Lining: Cupro 100%', 'Outer: Virgin Wool & Cotton 100%'],
    washing: 'Dry Clean Only',
    modelType: 'trench',
    angles: [
      { id: 'front', label: 'FRONT', type: 'image', image: IMAGES.camelParka, objectPosition: '50% 48%', scale: 1.24 },
      { id: 'full', label: 'FULL', type: 'image', image: IMAGES.camelParka, objectPosition: '50% 18%', scale: 1.05 },
      { id: 'studio-3d', label: '3D', type: '3d' },
    ],
  },
  {
    id: 'jilsander-tunic-suit',
    designer: 'JIL SANDER',
    title: 'TAILORED IVORY ENSEMBLE',
    price: 670,
    category: 'CLOTHING',
    subCategory: 'SUITS',
    gender: 'WOMAN',
    image: IMAGES.ivoryTrench,
    objectPosition: '48% 58%',
    imageScale: 1.32,
    productCode: '1440271',
    sizes: ['UK 6', 'UK 8', 'UK 10', 'UK 12'],
    colors: [
      { name: 'Porcelain', hex: '#EAE5DA' },
      { name: 'Slate', hex: '#6F7276' },
    ],
    theLook:
      'Minimalist suiting silhouette pairing pleated wide-leg trousers with crisp sculptural tailoring and subtle tonal hardware.',
    about: ['Lining: Silk 100%', 'Outer: Wool Crepe 100%'],
    washing: 'Dry Clean Only',
    modelType: 'trench',
    angles: [
      { id: 'front', label: 'LOOK', type: 'image', image: IMAGES.ivoryTrench, objectPosition: '48% 58%', scale: 1.32 },
      { id: 'full', label: 'FULL', type: 'image', image: IMAGES.ivoryTrench, objectPosition: '50% 16%', scale: 1.05 },
      { id: 'studio-3d', label: '3D', type: '3d' },
    ],
  },
  {
    id: 'margiela-denim-parka',
    designer: 'MAISON MARGIELA',
    title: 'UTILITY OVERSIZED SHELL SHIRT',
    price: 475,
    category: 'CLOTHING',
    subCategory: 'SHIRTS',
    gender: 'MEN',
    image: IMAGES.techParka,
    objectPosition: '48% 36%',
    imageScale: 1.26,
    productCode: '1772034',
    sizes: ['UK 8', 'UK 10', 'UK 12', 'UK 14', 'UK 16'],
    colors: [
      { name: 'Dark Olive', hex: '#30332C' },
      { name: 'Washed Slate', hex: '#63666A' },
    ],
    theLook:
      'Relaxed utility overshirt crafted in matte cotton-nylon blend with concealed storm snaps and clean architectural seaming.',
    about: ['Outer: Cotton Nylon 65/35%'],
    washing: 'Cold Gentle Wash',
    modelType: 'anorak',
    angles: [
      { id: 'front', label: 'FRONT', type: 'image', image: IMAGES.techParka, objectPosition: '48% 36%', scale: 1.26 },
      { id: 'full', label: 'FULL', type: 'image', image: IMAGES.techParka, objectPosition: '50% 15%', scale: 1.05 },
      { id: 'studio-3d', label: '3D', type: '3d' },
    ],
  },
  {
    id: 'ourlegacy-raw-denim',
    designer: 'OUR LEGACY',
    title: 'COATED SILVER DENIM SHELL',
    price: 475,
    category: 'CLOTHING',
    subCategory: 'DENIM',
    gender: 'MEN',
    image: IMAGES.silverPoncho,
    objectPosition: '50% 44%',
    imageScale: 1.28,
    productCode: '1889012',
    sizes: ['UK 8', 'UK 10', 'UK 12', 'UK 14'],
    colors: [
      { name: 'Foil Indigo', hex: '#9DA3A8' },
      { name: 'Raw Charcoal', hex: '#2B2D2F' },
    ],
    theLook:
      'Resin-coated Japanese denim shell jacket with subtle silver sheen, articulated elbows, and structured collar.',
    about: ['Outer: Coated Cotton Denim 100%'],
    washing: 'Spot Clean Only',
    modelType: 'poncho',
    angles: [
      { id: 'front', label: 'DETAIL', type: 'image', image: IMAGES.silverPoncho, objectPosition: '50% 44%', scale: 1.28 },
      { id: 'full', label: 'FULL', type: 'image', image: IMAGES.silverPoncho, objectPosition: '50% 15%', scale: 1.05 },
      { id: 'studio-3d', label: '3D', type: '3d' },
    ],
  },
  {
    id: 'diemme-shearling-boots',
    designer: 'DIEMME',
    title: 'CREAM SHEARLING LUG BOOTS',
    price: 590,
    category: 'SHOES',
    subCategory: 'ALL',
    gender: 'WOMAN',
    image: IMAGES.accessories,
    objectPosition: '76% 62%',
    imageScale: 1.55,
    productCode: '1930114',
    sizes: ['UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8'],
    colors: [
      { name: 'Cream Shearling', hex: '#E3DACB' },
      { name: 'Oatmeal Suede', hex: '#C9BEA9' },
    ],
    theLook:
      'Handcrafted in Italy with plush natural shearling uppers, tonal suede mudguard, and lightweight Vibram lugged rubber outsole.',
    about: ['Lining: Shearling 100%', 'Sole: Vibram Rubber 100%'],
    washing: 'Specialist Suede Brush',
    modelType: 'boots',
    angles: [
      { id: 'pair', label: 'PAIR', type: 'image', image: IMAGES.accessories, objectPosition: '76% 62%', scale: 1.55 },
      { id: 'overview', label: 'STUDIO', type: 'image', image: IMAGES.accessories, objectPosition: '50% 60%', scale: 1.05 },
      { id: 'studio-3d', label: '3D', type: '3d' },
    ],
  },
  {
    id: 'celine-leather-loafers',
    designer: 'CELINE',
    title: 'SCULPTURAL BLOCK-HEEL LOAFERS',
    price: 685,
    category: 'SHOES',
    subCategory: 'ALL',
    gender: 'MEN',
    image: IMAGES.accessories,
    objectPosition: '24% 66%',
    imageScale: 1.55,
    productCode: '1930488',
    sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
    colors: [
      { name: 'Calfskin Black', hex: '#161616' },
      { name: 'Oxblood', hex: '#4A1F21' },
    ],
    theLook:
      'Full-grain grained calfskin loafers shaped on an architectural square-toe last with stacked leather block heel and hand-stitched apron.',
    about: ['Upper: Calfskin Leather 100%', 'Sole: Leather & Rubber'],
    washing: 'Leather Balm Care',
    modelType: 'loafers',
    angles: [
      { id: 'pair', label: 'PAIR', type: 'image', image: IMAGES.accessories, objectPosition: '24% 66%', scale: 1.55 },
      { id: 'overview', label: 'STUDIO', type: 'image', image: IMAGES.accessories, objectPosition: '50% 60%', scale: 1.05 },
      { id: 'studio-3d', label: '3D', type: '3d' },
    ],
  },
  {
    id: 'coperni-tophandle-bag',
    designer: 'COPERNI',
    title: 'ARCHITECTURAL CLASP HANDBAG',
    price: 890,
    category: 'BAGS',
    subCategory: 'ALL',
    gender: 'WOMAN',
    image: IMAGES.yellowCoat,
    objectPosition: '47% 65%',
    imageScale: 2.15,
    productCode: '2041990',
    sizes: ['ONE SIZE'],
    colors: [
      { name: 'Box Calf Black', hex: '#141414' },
      { name: 'Warm Camel', hex: '#B99E7E' },
    ],
    theLook:
      'Structured trapezoidal box-calf leather handbag finished with brushed champagne-gold clasp hardware and rolled top handle.',
    about: ['Lining: Lambskin 100%', 'Outer: Box Calf Leather 100%'],
    washing: 'Store in Dustbag',
    modelType: 'bag',
    angles: [
      { id: 'detail', label: 'CLASP', type: 'image', image: IMAGES.yellowCoat, objectPosition: '47% 65%', scale: 2.15 },
      { id: 'styled', label: 'STYLED', type: 'image', image: IMAGES.yellowCoat, objectPosition: '50% 45%', scale: 1.1 },
      { id: 'studio-3d', label: '3D', type: '3d' },
    ],
  },
];

export const WHEEL_CATEGORIES: WheelCategoryConfig[] = [
  {
    slug: 'NEW IN',
    leftPreview: {
      productId: 'toteme-ivory-trench',
      image: IMAGES.ivoryTrench,
      price: 820,
      objectPosition: '50% 18%',
      scale: 1.05,
    },
    rightPreview: {
      productId: 'moon-choi-parka',
      image: IMAGES.camelParka,
      price: 1340,
      objectPosition: '50% 18%',
      scale: 1.05,
    },
  },
  {
    slug: 'SALE',
    leftPreview: {
      productId: 'jilsander-tunic-suit',
      image: IMAGES.ivoryTrench,
      price: 210,
      originalPrice: 350,
      objectPosition: '50% 55%',
      scale: 1.25,
    },
    rightPreview: {
      productId: 'vetements-yellow-coat',
      image: IMAGES.yellowCoat,
      price: 120,
      originalPrice: 180,
      objectPosition: '50% 18%',
      scale: 1.05,
    },
  },
  {
    slug: 'CLOTHING',
    leftPreview: {
      productId: 'acw-storm-anorak',
      image: IMAGES.techParka,
      price: 1240,
      objectPosition: '50% 15%',
      scale: 1.06,
    },
    rightPreview: {
      productId: 'yproject-silver-cape',
      image: IMAGES.silverPoncho,
      price: 560,
      objectPosition: '50% 15%',
      scale: 1.06,
    },
  },
  {
    slug: 'SHOES',
    leftPreview: {
      productId: 'diemme-shearling-boots',
      image: IMAGES.accessories,
      price: 590,
      objectPosition: '76% 62%',
      scale: 1.55,
    },
    rightPreview: {
      productId: 'celine-leather-loafers',
      image: IMAGES.accessories,
      price: 685,
      objectPosition: '24% 66%',
      scale: 1.55,
    },
  },
  {
    slug: 'SPORTSWEAR',
    leftPreview: {
      productId: 'acw-storm-anorak',
      image: IMAGES.techParka,
      price: 1240,
      objectPosition: '50% 34%',
      scale: 1.22,
    },
    rightPreview: {
      productId: 'yproject-silver-cape',
      image: IMAGES.silverPoncho,
      price: 560,
      objectPosition: '50% 30%',
      scale: 1.2,
    },
  },
  {
    slug: 'BAGS',
    leftPreview: {
      productId: 'coperni-tophandle-bag',
      image: IMAGES.yellowCoat,
      price: 890,
      objectPosition: '47% 65%',
      scale: 2.1,
    },
    rightPreview: {
      productId: 'moon-choi-parka',
      image: IMAGES.camelParka,
      price: 1340,
      objectPosition: '50% 56%',
      scale: 1.35,
    },
  },
  {
    slug: 'ACCESSORIES',
    leftPreview: {
      productId: 'celine-leather-loafers',
      image: IMAGES.accessories,
      price: 685,
      objectPosition: '24% 66%',
      scale: 1.55,
    },
    rightPreview: {
      productId: 'diemme-shearling-boots',
      image: IMAGES.accessories,
      price: 590,
      objectPosition: '76% 62%',
      scale: 1.55,
    },
  },
];

export const SUB_CATEGORIES: SubCategorySlug[] = ['COATS', 'DENIM', 'JACKETS', 'SUITS', 'SHIRTS'];
