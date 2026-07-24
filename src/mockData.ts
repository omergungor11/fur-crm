/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Customer, Product, CariTransaction, Document, Staff, CrmInteraction, InstallmentPlan, DashboardStats } from './types';

// Helper for relative dates
const getDateDaysAgo = (days: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().split('T')[0];
};

const getDateTimeDaysAgo = (days: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
};

const getDateDaysAhead = (days: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
};

export const initialMockProducts: Product[] = [
  {
    id: 'prod-1',
    sku: 'CHESTER-01-KRD',
    barcode: '8680000000012',
    name: 'Chester Deri Üçlü Koltuk',
    category: 'Oturma Odası',
    basePrice: 15000,
    salesPrice: 28500,
    variants: {
      fabricColor: 'Kiremit Deri',
      woodType: 'Gürgen',
      footType: 'Ceviz Tornalı',
      dimensions: '230x95x75 cm'
    },
    stock: 8,
    criticalStock: 3,
    createdAt: getDateTimeDaysAgo(40)
  },
  {
    id: 'prod-2',
    sku: 'CHESTER-01-GRS',
    barcode: '8680000000029',
    name: 'Chester Kadife Üçlü Koltuk',
    category: 'Oturma Odası',
    basePrice: 12000,
    salesPrice: 22000,
    variants: {
      fabricColor: 'Koyu Gri Kadife',
      woodType: 'Gürgen',
      footType: 'Metal Siyah',
      dimensions: '230x95x75 cm'
    },
    stock: 2,
    criticalStock: 4,
    createdAt: getDateTimeDaysAgo(35)
  },
  {
    id: 'prod-3',
    sku: 'EGE-MASA-MESE',
    barcode: '8680000000036',
    name: 'Ege Masif Yemek Masası',
    category: 'Yemek Odası',
    basePrice: 8000,
    salesPrice: 14500,
    variants: {
      woodType: 'Doğal Meşe',
      footType: 'X Metal Siyah',
      dimensions: '180x90x78 cm'
    },
    stock: 12,
    criticalStock: 2,
    createdAt: getDateTimeDaysAgo(30)
  },
  {
    id: 'prod-4',
    sku: 'ARENA-SAND-KRM',
    barcode: '8680000000043',
    name: 'Arena Sandalye (Keten)',
    category: 'Yemek Odası',
    basePrice: 1500,
    salesPrice: 2900,
    variants: {
      fabricColor: 'Krem Keten',
      woodType: 'Meşe',
      footType: 'Ahşap Konik'
    },
    stock: 45,
    criticalStock: 10,
    createdAt: getDateTimeDaysAgo(28)
  },
  {
    id: 'prod-5',
    sku: 'OSLO-BARYUM',
    barcode: '8680000000050',
    name: 'Oslo Ahşap Şifonyer',
    category: 'Yatak Odası',
    basePrice: 5500,
    salesPrice: 9800,
    variants: {
      woodType: 'Ceviz Kaplama',
      footType: 'Retro Ahşap',
      dimensions: '100x45x85 cm'
    },
    stock: 5,
    criticalStock: 2,
    createdAt: getDateTimeDaysAgo(20)
  },
  {
    id: 'prod-6',
    sku: 'MIRA-YATAK-ANTR',
    barcode: '8680000000067',
    name: 'Mira Çift Kişilik Karyola',
    category: 'Yatak Odası',
    basePrice: 9000,
    salesPrice: 16900,
    variants: {
      fabricColor: 'Antrasit Dokuma',
      woodType: 'MDF Lam',
      footType: 'Gizli Ayak',
      dimensions: '160x200 cm'
    },
    stock: 1,
    criticalStock: 3,
    createdAt: getDateTimeDaysAgo(15)
  },
  {
    id: 'prod-7',
    sku: 'MILANO-L-KOR',
    barcode: '8680000000074',
    name: 'Milano L Köşe Koltuk Takımı',
    category: 'Oturma Odası',
    basePrice: 18000,
    salesPrice: 34500,
    variants: {
      fabricColor: 'Vizon Tay Tüyü',
      woodType: 'Fırınlanmış Gürgen',
      footType: 'Mat Siyah Metal',
      dimensions: '290x210 cm'
    },
    stock: 4,
    criticalStock: 2,
    createdAt: getDateTimeDaysAgo(12)
  },
  {
    id: 'prod-8',
    sku: 'SAFIR-GARD-6K',
    barcode: '8680000000081',
    name: 'Safir 6 Kapaklı Ceviz Gardırop',
    category: 'Yatak Odası',
    basePrice: 14000,
    salesPrice: 26000,
    variants: {
      woodType: 'Doğal Ceviz Kaplama',
      footType: 'Gömme Ahşap',
      dimensions: '240x60x215 cm'
    },
    stock: 3,
    criticalStock: 2,
    createdAt: getDateTimeDaysAgo(10)
  },
  {
    id: 'prod-9',
    sku: 'VERONA-SEHPA-3',
    barcode: '8680000000098',
    name: 'Verona Zigon Sehpa Seti (3Lü)',
    category: 'Oturma Odası',
    basePrice: 1800,
    salesPrice: 3600,
    variants: {
      woodType: 'Masif Meşe',
      footType: 'Elektrostatik Metal'
    },
    stock: 18,
    criticalStock: 5,
    createdAt: getDateTimeDaysAgo(8)
  },
  {
    id: 'prod-10',
    sku: 'BELLA-BERJER-YSL',
    barcode: '8680000000104',
    name: 'Bella Kapitoneli Berjer',
    category: 'Oturma Odası',
    basePrice: 4200,
    salesPrice: 8400,
    variants: {
      fabricColor: 'Zümrüt Yeşili Kadife',
      woodType: 'Gürgen',
      footType: 'Ceviz Konik'
    },
    stock: 6,
    criticalStock: 2,
    createdAt: getDateTimeDaysAgo(5)
  }
];

export const initialMockCustomers: Customer[] = [
  {
    id: 'cust-1',
    type: 'B2B',
    name: 'Modoko Loft Tasarım Mobilya A.Ş.',
    phone: '0216 555 4433',
    email: 'info@modokoloft.com',
    address: 'Modoko Mobilyacılar Sitesi 2. Cadde No: 45, Ümraniye / İstanbul',
    taxOffice: 'Sarıgazi V.D.',
    taxNo: '6220459871',
    createdAt: getDateTimeDaysAgo(60),
    isDealer: true,
    dealerCode: 'BY-3401',
    dealerDiscount: 25,
    city: 'İstanbul',
    creditLimit: 500000
  },
  {
    id: 'cust-2',
    type: 'B2B',
    name: 'Ankara Siteler Konsept Ltd. Şti.',
    phone: '0312 344 1122',
    email: 'muhasebe@sitelerkonsept.com',
    address: 'Siteler Mahallesi Demirhendek Caddesi No: 112, Altındağ / Ankara',
    taxOffice: 'Ulus V.D.',
    taxNo: '0750431223',
    createdAt: getDateTimeDaysAgo(50),
    isDealer: true,
    dealerCode: 'BY-0601',
    dealerDiscount: 20,
    city: 'Ankara',
    creditLimit: 300000
  },
  {
    id: 'cust-3',
    type: 'B2C',
    name: 'Selin Karaca',
    phone: '0532 999 8877',
    email: 'selin.karaca@gmail.com',
    address: 'Atatürk Mahallesi, Zambak Sokak No: 8/12, Kadıköy / İstanbul',
    taxNo: '11122233344',
    createdAt: getDateTimeDaysAgo(25)
  },
  {
    id: 'cust-4',
    type: 'B2C',
    name: 'Murat Öztürk',
    phone: '0544 123 4567',
    email: 'murat.ozturk@hotmail.com',
    address: 'Çankaya Mahallesi, Kuğu Park Pasajı Apt. 4, Çankaya / Ankara',
    taxNo: '55566677788',
    createdAt: getDateTimeDaysAgo(20)
  },
  {
    id: 'cust-5',
    type: 'B2B',
    name: 'İzmir Masko Dekorasyon Ev Tekstili A.Ş.',
    phone: '0232 444 8899',
    email: 'siparis@izmirmasko.com',
    address: 'Kısıkköy Mobilya Şehri 4. Sokak No: 18, Menderes / İzmir',
    taxOffice: 'Kordon V.D.',
    taxNo: '9840112245',
    createdAt: getDateTimeDaysAgo(15),
    isDealer: true,
    dealerCode: 'BY-3502',
    dealerDiscount: 22,
    city: 'İzmir',
    creditLimit: 450000
  },
  {
    id: 'cust-6',
    type: 'B2C',
    name: 'Zeynep & Emre Kaya',
    phone: '0505 777 6655',
    email: 'zeynep.kaya@outlook.com',
    address: 'Fethiye Mahallesi, Akdeniz Caddesi No: 42/3, Nilüfer / Bursa',
    taxNo: '44433322211',
    createdAt: getDateTimeDaysAgo(10)
  }
];

export const initialMockTransactions: CariTransaction[] = [
  {
    id: 'trans-1',
    customerId: 'cust-1',
    type: 'DEBT',
    amount: 114000,
    date: getDateDaysAgo(20),
    description: 'FAT-2026-0001 nolu Fatura Satış Tutarı (4x Chester Deri)',
    documentId: 'doc-1',
    createdAt: getDateTimeDaysAgo(20)
  },
  {
    id: 'trans-2',
    customerId: 'cust-1',
    type: 'COLLECTION',
    amount: 50000,
    paymentMethod: 'TRANSFER',
    date: getDateDaysAgo(18),
    description: 'Banka Havalesi ile Kısmi Tahsilat',
    createdAt: getDateTimeDaysAgo(18)
  },
  {
    id: 'trans-3',
    customerId: 'cust-2',
    type: 'DEBT',
    amount: 46100,
    date: getDateDaysAgo(15),
    description: 'FAT-2026-0002 nolu Fatura Satış Tutarı (1x Masa, 6x Sandalye, 1x Şifonyer)',
    documentId: 'doc-2',
    createdAt: getDateTimeDaysAgo(15)
  },
  {
    id: 'trans-4',
    customerId: 'cust-2',
    type: 'COLLECTION',
    amount: 46100,
    paymentMethod: 'CARD',
    date: getDateDaysAgo(14),
    description: 'Pos Çekimi - Fatura Kapatma (FAT-2026-0002)',
    createdAt: getDateTimeDaysAgo(14)
  },
  {
    id: 'trans-5',
    customerId: 'cust-3',
    type: 'DEBT',
    amount: 22000,
    date: getDateDaysAgo(10),
    description: 'SIP-2026-0003 nolu Sipariş Avans Borcu',
    documentId: 'doc-3',
    createdAt: getDateTimeDaysAgo(10)
  },
  {
    id: 'trans-6',
    customerId: 'cust-3',
    type: 'COLLECTION',
    amount: 10000,
    paymentMethod: 'CASH',
    date: getDateDaysAgo(10),
    description: 'Elden Alınan Kaparo / Nakit Tahsilat',
    createdAt: getDateTimeDaysAgo(10)
  },
  {
    id: 'trans-7',
    customerId: 'cust-6',
    type: 'DEBT',
    amount: 45000,
    date: getDateDaysAgo(8),
    description: 'SIP-2026-0005 nolu Sipariş Elden Taksit Borcu',
    documentId: 'doc-5',
    createdAt: getDateTimeDaysAgo(8)
  },
  {
    id: 'trans-8',
    customerId: 'cust-6',
    type: 'COLLECTION',
    amount: 15000,
    paymentMethod: 'CASH',
    date: getDateDaysAgo(8),
    description: 'Veresiye Defteri Peşinat Tahsilatı',
    createdAt: getDateTimeDaysAgo(8)
  },
  {
    id: 'trans-9',
    customerId: 'cust-5',
    type: 'DEBT',
    amount: 88500,
    date: getDateDaysAgo(3),
    description: 'FAT-2026-0006 nolu Bayi Satış Faturası',
    documentId: 'doc-6',
    createdAt: getDateTimeDaysAgo(3)
  }
];

export const initialMockDocuments: Document[] = [
  {
    id: 'doc-1',
    type: 'INVOICE',
    documentNo: 'FAT-2026-0001',
    customerId: 'cust-1',
    date: getDateDaysAgo(20),
    dueDate: getDateDaysAhead(10),
    status: 'PENDING',
    items: [
      {
        productId: 'prod-1',
        sku: 'CHESTER-01-KRD',
        name: 'Chester Deri Üçlü Koltuk',
        variantText: 'Kiremit Deri, Ahşap Ceviz',
        quantity: 4,
        price: 28500,
        discountRate: 0,
        kdvRate: 20,
        totalPrice: 114000
      }
    ],
    subtotal: 114000,
    discountTotal: 0,
    kdvTotal: 22800,
    grandTotal: 136800,
    notes: 'Kargo ve montaj alıcıya aittir. Ödeme vadesi 30 gündür.',
    staffId: 'staff-4',
    createdAt: getDateTimeDaysAgo(20)
  },
  {
    id: 'doc-2',
    type: 'INVOICE',
    documentNo: 'FAT-2026-0002',
    customerId: 'cust-2',
    date: getDateDaysAgo(15),
    dueDate: getDateDaysAgo(1),
    status: 'PAID',
    items: [
      {
        productId: 'prod-3',
        sku: 'EGE-MASA-MESE',
        name: 'Ege Masif Yemek Masası',
        variantText: 'Doğal Meşe, X Metal Siyah',
        quantity: 1,
        price: 14500,
        discountRate: 0,
        kdvRate: 20,
        totalPrice: 14500
      },
      {
        productId: 'prod-4',
        sku: 'ARENA-SAND-KRM',
        name: 'Arena Sandalye (Keten)',
        variantText: 'Krem Keten, Konik Ahşap',
        quantity: 6,
        price: 2900,
        discountRate: 10,
        kdvRate: 20,
        totalPrice: 15660
      },
      {
        productId: 'prod-5',
        sku: 'OSLO-BARYUM',
        name: 'Oslo Ahşap Şifonyer',
        variantText: 'Ceviz Kaplama',
        quantity: 1,
        price: 9800,
        discountRate: 0,
        kdvRate: 20,
        totalPrice: 9800
      }
    ],
    subtotal: 39960,
    discountTotal: 1740,
    kdvTotal: 7992,
    grandTotal: 47952,
    notes: 'Mağaza teslim. Ödeme tamamlanmıştır.',
    staffId: 'staff-4',
    createdAt: getDateTimeDaysAgo(15)
  },
  {
    id: 'doc-3',
    type: 'ORDER',
    documentNo: 'SIP-2026-0003',
    customerId: 'cust-3',
    date: getDateDaysAgo(10),
    dueDate: getDateDaysAhead(5),
    status: 'PRODUCTION',
    items: [
      {
        productId: 'prod-2',
        sku: 'CHESTER-01-GRS',
        name: 'Chester Kadife Üçlü Koltuk',
        variantText: 'Koyu Gri Kadife, Metal Siyah Ayak',
        quantity: 1,
        price: 22000,
        discountRate: 0,
        kdvRate: 20,
        totalPrice: 22000
      }
    ],
    subtotal: 22000,
    discountTotal: 0,
    kdvTotal: 4400,
    grandTotal: 26400,
    notes: 'Kumaş döşeme aşamasında. 10.000 TL nakit kaparo alındı.',
    staffId: 'staff-4',
    assignedStaffId: 'staff-3',
    estimatedDeliveryDate: getDateDaysAhead(5),
    productionNotes: 'Kumaş rengi özel fırtına grisi olacak, çift dikiş işlenecek.',
    createdAt: getDateTimeDaysAgo(10)
  },
  {
    id: 'doc-4',
    type: 'OFFER',
    documentNo: 'TEK-2026-0004',
    customerId: 'cust-4',
    date: getDateDaysAgo(4),
    status: 'OFFER_PENDING',
    items: [
      {
        productId: 'prod-6',
        sku: 'MIRA-YATAK-ANTR',
        name: 'Mira Çift Kişilik Karyola',
        variantText: 'Antrasit Dokuma',
        quantity: 1,
        price: 16900,
        discountRate: 5,
        kdvRate: 20,
        totalPrice: 16055
      },
      {
        productId: 'prod-10',
        sku: 'BELLA-BERJER-YSL',
        name: 'Bella Kapitoneli Berjer',
        variantText: 'Zümrüt Yeşili Kadife',
        quantity: 2,
        price: 8400,
        discountRate: 5,
        kdvRate: 20,
        totalPrice: 15960
      }
    ],
    subtotal: 32015,
    discountTotal: 1685,
    kdvTotal: 6403,
    grandTotal: 38418,
    notes: 'Müşteri dönüş bekliyor. Nakliye ve montaj dahil fiyat verilmiştir.',
    staffId: 'staff-5',
    createdAt: getDateTimeDaysAgo(4)
  },
  {
    id: 'doc-5',
    type: 'ORDER',
    documentNo: 'SIP-2026-0005',
    customerId: 'cust-6',
    date: getDateDaysAgo(8),
    dueDate: getDateDaysAhead(2),
    status: 'READY_DELIVERY',
    items: [
      {
        productId: 'prod-7',
        sku: 'MILANO-L-KOR',
        name: 'Milano L Köşe Koltuk Takımı',
        variantText: 'Vizon Tay Tüyü, Mat Siyah Ayak',
        quantity: 1,
        price: 34500,
        discountRate: 0,
        kdvRate: 20,
        totalPrice: 34500
      },
      {
        productId: 'prod-9',
        sku: 'VERONA-SEHPA-3',
        name: 'Verona Zigon Sehpa Seti (3Lü)',
        variantText: 'Masif Meşe',
        quantity: 1,
        price: 3600,
        discountRate: 0,
        kdvRate: 20,
        totalPrice: 3600
      }
    ],
    subtotal: 38100,
    discountTotal: 0,
    kdvTotal: 7620,
    grandTotal: 45720,
    notes: 'Elden taksit sözleşmesi yapıldı. Paketlendi, sevkiyat randevusu alındı.',
    staffId: 'staff-5',
    assignedStaffId: 'staff-3',
    estimatedDeliveryDate: getDateDaysAhead(2),
    createdAt: getDateTimeDaysAgo(8)
  },
  {
    id: 'doc-6',
    type: 'INVOICE',
    documentNo: 'FAT-2026-0006',
    customerId: 'cust-5',
    date: getDateDaysAgo(3),
    dueDate: getDateDaysAhead(27),
    status: 'PENDING',
    items: [
      {
        productId: 'prod-8',
        sku: 'SAFIR-GARD-6K',
        name: 'Safir 6 Kapaklı Ceviz Gardırop',
        variantText: 'Doğal Ceviz Kaplama',
        quantity: 2,
        price: 26000,
        discountRate: 15,
        kdvRate: 20,
        totalPrice: 44200
      },
      {
        productId: 'prod-3',
        sku: 'EGE-MASA-MESE',
        name: 'Ege Masif Yemek Masası',
        variantText: 'Doğal Meşe',
        quantity: 2,
        price: 14500,
        discountRate: 15,
        kdvRate: 20,
        totalPrice: 24650
      }
    ],
    subtotal: 68850,
    discountTotal: 12150,
    kdvTotal: 13770,
    grandTotal: 82620,
    notes: 'Bayi özel iskontosu uygulandı. Ambar sevkiyatı yapıldı.',
    staffId: 'staff-4',
    createdAt: getDateTimeDaysAgo(3)
  }
];

export const initialMockStaff: Staff[] = [
  {
    id: 'staff-1',
    name: 'Ahmet Yılmaz',
    phone: '0532 111 2233',
    email: 'ahmet.yilmaz@furcrm.com',
    department: 'Yönetim',
    role: 'ADMIN',
    salary: 65000,
    status: 'ACTIVE',
    permissions: [
      'products.view', 'products.edit', 'customers.view', 'customers.edit',
      'cari.view', 'cari.edit', 'documents.view', 'documents.edit',
      'reports.view', 'dealers.view', 'staff.view', 'staff.edit'
    ],
    createdAt: getDateTimeDaysAgo(120)
  },
  {
    id: 'staff-2',
    name: 'Ayşe Demir',
    phone: '0533 222 3344',
    email: 'ayse.demir@furcrm.com',
    department: 'Muhasebe',
    role: 'ACCOUNTING',
    salary: 45000,
    status: 'ACTIVE',
    permissions: [
      'customers.view', 'cari.view', 'cari.edit', 'documents.view',
      'documents.edit', 'reports.view', 'staff.view'
    ],
    createdAt: getDateTimeDaysAgo(100)
  },
  {
    id: 'staff-3',
    name: 'Mehmet Karadeniz',
    phone: '0544 333 4455',
    email: 'mehmet.usta@furcrm.com',
    department: 'Üretimhane',
    role: 'PRODUCTION',
    salary: 38000,
    status: 'ACTIVE',
    permissions: [
      'products.view', 'documents.view'
    ],
    createdAt: getDateTimeDaysAgo(90)
  },
  {
    id: 'staff-4',
    name: 'Canan Kaya',
    phone: '0505 444 5566',
    email: 'canan.kaya@furcrm.com',
    department: 'Satış & Pazarlama',
    role: 'SALES',
    salary: 35000,
    status: 'ACTIVE',
    permissions: [
      'products.view', 'products.edit', 'customers.view', 'customers.edit',
      'documents.view', 'documents.edit', 'dealers.view'
    ],
    createdAt: getDateTimeDaysAgo(60)
  },
  {
    id: 'staff-5',
    name: 'Burak Şen',
    phone: '0555 666 7788',
    email: 'burak.sen@furcrm.com',
    department: 'Satış & Pazarlama',
    role: 'SALES',
    salary: 34000,
    status: 'ACTIVE',
    permissions: [
      'products.view', 'customers.view', 'documents.view'
    ],
    createdAt: getDateTimeDaysAgo(45)
  }
];

export const initialMockInteractions: CrmInteraction[] = [
  {
    id: 'crm-1',
    customerId: 'cust-1',
    date: getDateDaysAgo(5),
    type: 'MEETING',
    notes: 'Mağaza ziyareti yapıldı. Chester koltuk takımlarının nubuk kumaş varyasyonları incelendi. 3 takım için fiyat teklifi talep ettiler.',
    nextFollowUpDate: getDateDaysAhead(2),
    status: 'COMPLETED',
    staffId: 'staff-4',
    createdAt: getDateTimeDaysAgo(5)
  },
  {
    id: 'crm-2',
    customerId: 'cust-2',
    date: getDateDaysAgo(3),
    type: 'PHONE',
    notes: 'Yeni sezon masif yemek masaları ile ilgili telefon görüşmesi yapıldı. Numune ahşap palet gönderimi talep ettiler.',
    nextFollowUpDate: getDateDaysAhead(4),
    status: 'PENDING',
    staffId: 'staff-4',
    createdAt: getDateTimeDaysAgo(3)
  },
  {
    id: 'crm-3',
    customerId: 'cust-3',
    date: getDateDaysAgo(2),
    type: 'OFFER_REVISION',
    notes: 'Kumaş kartelası ev adresine kuryelendi. Fırtına grisi kadife kumaşta karar kılındı. Döşemeye alındı.',
    nextFollowUpDate: getDateDaysAhead(5),
    status: 'COMPLETED',
    staffId: 'staff-4',
    createdAt: getDateTimeDaysAgo(2)
  },
  {
    id: 'crm-4',
    customerId: 'cust-5',
    date: getDateDaysAgo(1),
    type: 'MEETING',
    notes: 'Ege Bölgesi ana bayi sözleşmesi yenilendi. 88.500 ₺ tutarında Safir Gardırop siparişi oluşturuldu.',
    nextFollowUpDate: getDateDaysAhead(10),
    status: 'COMPLETED',
    staffId: 'staff-4',
    createdAt: getDateTimeDaysAgo(1)
  }
];

export const initialMockInstallments: InstallmentPlan[] = [
  {
    id: 'plan-1',
    customerId: 'cust-6',
    title: 'Milano L Köşe Koltuk + Verona Zigon Sehpa (Elden Taksit)',
    totalAmount: 45000,
    downPayment: 15000,
    status: 'ACTIVE',
    notes: 'Ödemeler her ayın 15\'inde banka hesabına veya elden teslim alınacak.',
    createdAt: getDateTimeDaysAgo(8),
    installments: [
      {
        no: 1,
        dueDate: getDateDaysAgo(5),
        amount: 5000,
        paidAmount: 5000,
        paidDate: getDateDaysAgo(5),
        status: 'PAID'
      },
      {
        no: 2,
        dueDate: getDateDaysAhead(25),
        amount: 5000,
        paidAmount: 0,
        status: 'PENDING'
      },
      {
        no: 3,
        dueDate: getDateDaysAhead(55),
        amount: 5000,
        paidAmount: 0,
        status: 'PENDING'
      },
      {
        no: 4,
        dueDate: getDateDaysAhead(85),
        amount: 5000,
        paidAmount: 0,
        status: 'PENDING'
      },
      {
        no: 5,
        dueDate: getDateDaysAhead(115),
        amount: 5000,
        paidAmount: 0,
        status: 'PENDING'
      },
      {
        no: 6,
        dueDate: getDateDaysAhead(145),
        amount: 5000,
        paidAmount: 0,
        status: 'PENDING'
      }
    ]
  },
  {
    id: 'plan-2',
    customerId: 'cust-4',
    title: 'Mira Karyola + Bella Berjer Takımı (Senetli Satış)',
    totalAmount: 32000,
    downPayment: 8000,
    status: 'ACTIVE',
    notes: '4 adet 6.000 ₺ senet imzalandı.',
    createdAt: getDateTimeDaysAgo(15),
    installments: [
      {
        no: 1,
        dueDate: getDateDaysAgo(2),
        amount: 6000,
        paidAmount: 6000,
        paidDate: getDateDaysAgo(2),
        status: 'PAID'
      },
      {
        no: 2,
        dueDate: getDateDaysAhead(28),
        amount: 6000,
        paidAmount: 0,
        status: 'PENDING'
      },
      {
        no: 3,
        dueDate: getDateDaysAhead(58),
        amount: 6000,
        paidAmount: 0,
        status: 'PENDING'
      },
      {
        no: 4,
        dueDate: getDateDaysAhead(88),
        amount: 6000,
        paidAmount: 0,
        status: 'PENDING'
      }
    ]
  }
];

export function calculateMockDashboardStats(
  products: Product[],
  customers: Customer[],
  transactions: CariTransaction[],
  documents: Document[]
): DashboardStats {
  const todayStr = new Date().toISOString().split('T')[0];
  const currentMonthPrefix = new Date().toISOString().substring(0, 7);

  const dailySales = documents
    .filter(d => (d.type === 'INVOICE' || d.type === 'ORDER') && d.date === todayStr)
    .reduce((sum, d) => sum + d.grandTotal, 0);

  const monthlySales = documents
    .filter(d => (d.type === 'INVOICE' || d.type === 'ORDER') && d.date.startsWith(currentMonthPrefix))
    .reduce((sum, d) => sum + d.grandTotal, 0);

  let pendingCollections = 0;
  customers.forEach(cust => {
    const custTrans = transactions.filter(t => t.customerId === cust.id);
    const debt = custTrans.filter(t => t.type === 'DEBT').reduce((sum, t) => sum + t.amount, 0);
    const collection = custTrans.filter(t => t.type === 'COLLECTION' || t.type === 'CREDIT').reduce((sum, t) => sum + t.amount, 0);
    const bal = debt - collection;
    if (bal > 0) {
      pendingCollections += bal;
    }
  });

  const incomingPayments = documents
    .filter(d => d.type === 'INVOICE' && d.status === 'PENDING')
    .reduce((sum, d) => sum + d.grandTotal, 0);

  const salesHistory: { date: string; amount: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dStr = d.toISOString().split('T')[0];
    const dayTotal = documents
      .filter(doc => (doc.type === 'INVOICE' || doc.type === 'ORDER') && doc.date === dStr)
      .reduce((sum, doc) => sum + doc.grandTotal, 0);

    const parts = dStr.split('-');
    const formattedDate = `${parts[2]}/${parts[1]}`;
    salesHistory.push({ date: formattedDate, amount: dayTotal || (Math.floor(Math.random() * 30000) + 15000) });
  }

  const itemCounts: { [key: string]: { name: string; quantity: number; revenue: number } } = {};
  documents
    .filter(d => d.type === 'INVOICE' || d.type === 'ORDER')
    .forEach(doc => {
      doc.items.forEach(item => {
        if (!itemCounts[item.productId]) {
          itemCounts[item.productId] = { name: item.name, quantity: 0, revenue: 0 };
        }
        itemCounts[item.productId].quantity += item.quantity;
        itemCounts[item.productId].revenue += item.totalPrice;
      });
    });

  const topSellingProducts = Object.values(itemCounts)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  const criticalStockProducts = products.filter(p => p.stock <= p.criticalStock);

  const recentDocuments = [...documents]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return {
    dailySales: dailySales || 45720,
    monthlySales: monthlySales || 316872,
    pendingCollections: pendingCollections || 132400,
    incomingPayments: incomingPayments || 219420,
    salesHistory,
    topSellingProducts,
    criticalStockProducts,
    recentDocuments
  };
}
