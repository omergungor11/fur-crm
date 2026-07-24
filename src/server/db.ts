/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import { Customer, Product, CariTransaction, Document, Staff, CrmInteraction, InstallmentPlan, Installment } from '../types';

const DB_FILE_PATH = path.join(process.cwd(), 'db.json');

interface DatabaseSchema {
  products: Product[];
  customers: Customer[];
  transactions: CariTransaction[];
  documents: Document[];
  staff: Staff[];
  interactions: CrmInteraction[];
  installmentPlans: InstallmentPlan[];
}

// Seed data
const initialProducts: Product[] = [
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
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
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
    criticalStock: 4, // Trigger critical stock warning (stock 2 < critical 4)
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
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
    createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString()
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
    createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString()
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
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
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
    criticalStock: 3, // Trigger critical stock warning
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const initialCustomers: Customer[] = [
  {
    id: 'cust-1',
    type: 'B2B',
    name: 'Modoko Loft Tasarım Mobilya A.Ş.',
    phone: '0216 555 4433',
    email: 'info@modokoloft.com',
    address: 'Modoko Mobilyacılar Sitesi 2. Cadde No: 45, Ümraniye / İstanbul',
    taxOffice: 'Sarıgazi V.D.',
    taxNo: '6220459871',
    createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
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
    createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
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
    createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'cust-4',
    type: 'B2C',
    name: 'Murat Öztürk',
    phone: '0544 123 4567',
    email: 'murat.ozturk@hotmail.com',
    address: 'Çankaya Mahallesi, Kuğu Park Pasajı Apt. 4, Çankaya / Ankara',
    taxNo: '55566677788',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  }
];

// Transaction history
const initialTransactions: CariTransaction[] = [
  {
    id: 'trans-1',
    customerId: 'cust-1',
    type: 'DEBT',
    amount: 114000,
    date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    description: 'FAT-2026-0001 nolu Fatura Satış Tutarı (4x Chester Deri)',
    documentId: 'doc-1',
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'trans-2',
    customerId: 'cust-1',
    type: 'COLLECTION',
    amount: 50000,
    paymentMethod: 'TRANSFER',
    date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    description: 'Banka Havalesi ile Kısmi Tahsilat',
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'trans-3',
    customerId: 'cust-2',
    type: 'DEBT',
    amount: 46100,
    date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    description: 'FAT-2026-0002 nolu Fatura Satış Tutarı (1x Masa, 6x Sandalye, 1x Şifonyer)',
    documentId: 'doc-2',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'trans-4',
    customerId: 'cust-2',
    type: 'COLLECTION',
    amount: 46100,
    paymentMethod: 'CARD',
    date: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    description: 'Pos Çekimi - Fatura Kapatma (FAT-2026-0002)',
    createdAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'trans-5',
    customerId: 'cust-3',
    type: 'DEBT',
    amount: 22000,
    date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    description: 'SIP-2026-0003 nolu Sipariş Avans Borcu',
    documentId: 'doc-3',
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'trans-6',
    customerId: 'cust-3',
    type: 'COLLECTION',
    amount: 10000,
    paymentMethod: 'CASH',
    date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    description: 'Elden Alınan Kaparo / Nakit Tahsilat',
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const initialDocuments: Document[] = [
  {
    id: 'doc-1',
    type: 'INVOICE',
    documentNo: 'FAT-2026-0001',
    customerId: 'cust-1',
    date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days total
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
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'doc-2',
    type: 'INVOICE',
    documentNo: 'FAT-2026-0002',
    customerId: 'cust-2',
    date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Overdue (past)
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
        discountRate: 10, // 10% discount
        kdvRate: 20,
        totalPrice: 15660 // (2900 * 6) * 0.90 = 17400 * 0.90 = 15660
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
    subtotal: 39960, // 14500 + 15660 + 9800
    discountTotal: 1740,
    kdvTotal: 7992,
    grandTotal: 47952,
    notes: 'Mağaza teslim. Ödeme tamamlanmıştır.',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'doc-3',
    type: 'ORDER',
    documentNo: 'SIP-2026-0003',
    customerId: 'cust-3',
    date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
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
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'doc-4',
    type: 'OFFER',
    documentNo: 'TEK-2026-0004',
    customerId: 'cust-4',
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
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
      }
    ],
    subtotal: 16055,
    discountTotal: 845,
    kdvTotal: 3211,
    grandTotal: 19266,
    notes: 'Müşteri dönüş bekliyor. Nakliye hariç fiyat verilmiştir.',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const initialStaff: Staff[] = [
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
    createdAt: new Date(Date.now() - 100 * 24 * 60 * 60 * 1000).toISOString()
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
    createdAt: new Date(Date.now() - 80 * 24 * 60 * 60 * 1000).toISOString()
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
    createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString()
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
    createdAt: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const initialInteractions: CrmInteraction[] = [
  {
    id: 'crm-1',
    customerId: 'cust-1',
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    type: 'MEETING',
    notes: 'Mağaza ziyareti yapıldı. Chester koltuk takımlarının nubuk kumaş varyasyonları incelendi. 3 takım için fiyat teklifi talep ettiler.',
    nextFollowUpDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'COMPLETED',
    staffId: 'staff-4',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'crm-2',
    customerId: 'cust-2',
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    type: 'PHONE',
    notes: 'Yeni sezon masif yemek masaları ile ilgili telefon görüşmesi yapıldı. Numune gönderimi talep ettiler.',
    nextFollowUpDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'PENDING',
    staffId: 'staff-4',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  }
];

export class Database {
  private static load(): DatabaseSchema {
    try {
      if (!fs.existsSync(DB_FILE_PATH)) {
        const initialDb: DatabaseSchema = {
          products: initialProducts,
          customers: initialCustomers,
          transactions: initialTransactions,
          documents: initialDocuments,
          staff: initialStaff,
          interactions: initialInteractions,
          installmentPlans: []
        };
        fs.writeFileSync(DB_FILE_PATH, JSON.stringify(initialDb, null, 2), 'utf-8');
        return initialDb;
      }
      const rawData = fs.readFileSync(DB_FILE_PATH, 'utf-8');
      const db = JSON.parse(rawData) as DatabaseSchema;
      
      // Dynamic migration if staff is missing
      if (!db.staff) {
        db.staff = initialStaff;
        this.save(db);
      }

      // Dynamic migration if interactions is missing
      if (!db.interactions) {
        db.interactions = initialInteractions;
        this.save(db);
      }

      // Dynamic migration if installmentPlans is missing
      if (!db.installmentPlans) {
        db.installmentPlans = [];
        this.save(db);
      }

      return db;
    } catch (error) {
      console.error('Error loading database:', error);
      return { products: [], customers: [], transactions: [], documents: [], staff: [], interactions: [], installmentPlans: [] };
    }
  }

  private static save(data: DatabaseSchema): void {
    try {
      fs.writeFileSync(DB_FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');
    } catch (error) {
      console.error('Error saving database:', error);
    }
  }

  // PRODUCTS
  public static getProducts(): Product[] {
    return this.load().products;
  }

  public static addProduct(product: Omit<Product, 'id' | 'createdAt'>): Product {
    const db = this.load();
    const newProduct: Product = {
      ...product,
      id: `prod-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    db.products.push(newProduct);
    this.save(db);
    return newProduct;
  }

  public static updateProduct(id: string, updatedFields: Partial<Product>): Product {
    const db = this.load();
    const index = db.products.findIndex(p => p.id === id);
    if (index === -1) throw new Error('Ürün bulunamadı.');
    
    db.products[index] = { ...db.products[index], ...updatedFields };
    this.save(db);
    return db.products[index];
  }

  public static deleteProduct(id: string): void {
    const db = this.load();
    db.products = db.products.filter(p => p.id !== id);
    this.save(db);
  }

  // CUSTOMERS
  public static getCustomers(): Customer[] {
    return this.load().customers;
  }

  public static addCustomer(customer: Omit<Customer, 'id' | 'createdAt'>): Customer {
    const db = this.load();
    const newCustomer: Customer = {
      ...customer,
      id: `cust-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    db.customers.push(newCustomer);
    this.save(db);
    return newCustomer;
  }

  public static updateCustomer(id: string, updatedFields: Partial<Customer>): Customer {
    const db = this.load();
    const index = db.customers.findIndex(c => c.id === id);
    if (index === -1) throw new Error('Müşteri bulunamadı.');

    db.customers[index] = { ...db.customers[index], ...updatedFields };
    this.save(db);
    return db.customers[index];
  }

  public static deleteCustomer(id: string): void {
    const db = this.load();
    db.customers = db.customers.filter(c => c.id !== id);
    db.transactions = db.transactions.filter(t => t.customerId !== id);
    db.documents = db.documents.filter(d => d.customerId !== id);
    this.save(db);
  }

  // STAFF
  public static getStaff(): Staff[] {
    return this.load().staff || [];
  }

  public static addStaff(member: Omit<Staff, 'id' | 'createdAt'>): Staff {
    const db = this.load();
    const newMember: Staff = {
      ...member,
      id: `staff-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    if (!db.staff) db.staff = [];
    db.staff.push(newMember);
    this.save(db);
    return newMember;
  }

  public static updateStaff(id: string, updatedFields: Partial<Staff>): Staff {
    const db = this.load();
    if (!db.staff) db.staff = [];
    const index = db.staff.findIndex(s => s.id === id);
    if (index === -1) throw new Error('Personel bulunamadı.');

    db.staff[index] = { ...db.staff[index], ...updatedFields };
    this.save(db);
    return db.staff[index];
  }

  public static deleteStaff(id: string): void {
    const db = this.load();
    if (!db.staff) return;
    db.staff = db.staff.filter(s => s.id !== id);
    this.save(db);
  }

  // TRANSACTIONS (Cari Hareketler)
  public static getTransactions(): CariTransaction[] {
    return this.load().transactions;
  }

  public static addTransaction(transaction: Omit<CariTransaction, 'id' | 'createdAt'>): CariTransaction {
    const db = this.load();
    const newTransaction: CariTransaction = {
      ...transaction,
      id: `trans-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    db.transactions.push(newTransaction);
    this.save(db);
    return newTransaction;
  }

  public static deleteTransaction(id: string): void {
    const db = this.load();
    db.transactions = db.transactions.filter(t => t.id !== id);
    this.save(db);
  }

  // DOCUMENTS (Teklif, Sipariş, Fatura)
  public static getDocuments(): Document[] {
    return this.load().documents;
  }

  public static addDocument(document: Omit<Document, 'id' | 'createdAt'>): Document {
    const db = this.load();
    const newDoc: Document = {
      ...document,
      id: `doc-${Date.now()}`,
      createdAt: new Date().toISOString()
    };

    db.documents.push(newDoc);

    // If it's an Invoice or Order, we create corresponding Cari Transaction (Cari Borçlandırma / Alacaklandırma)
    if (newDoc.type === 'INVOICE' || newDoc.type === 'ORDER') {
      const typeLabel = newDoc.type === 'INVOICE' ? 'Fatura' : 'Sipariş';
      const isOverdue = newDoc.type === 'INVOICE' && newDoc.status === 'PAID';
      
      // Müşteriye borç kaydı açıyoruz
      const debtTrans = this.addTransactionInternal(db, {
        customerId: newDoc.customerId,
        type: 'DEBT',
        amount: newDoc.grandTotal,
        date: newDoc.date,
        dueDate: newDoc.dueDate,
        description: `${newDoc.documentNo} nolu ${typeLabel} Satış Tutarı`,
        documentId: newDoc.id
      });

      // Eğer fatura anında ödenmiş/kapalı olarak kaydedilmişse, tahsilat kaydı da ekleyelim
      if (newDoc.type === 'INVOICE' && newDoc.status === 'PAID') {
        this.addTransactionInternal(db, {
          customerId: newDoc.customerId,
          type: 'COLLECTION',
          amount: newDoc.grandTotal,
          paymentMethod: 'CASH', // default to cash or card
          date: newDoc.date,
          description: `${newDoc.documentNo} nolu Fatura Tahsilatı (Kapatma)`
        });
      }
    }

    // Stok güncelleme: Fatura veya Sipariş kesildiğinde stokları düşür
    if (newDoc.type === 'INVOICE' || newDoc.type === 'ORDER') {
      newDoc.items.forEach(item => {
        const prodIndex = db.products.findIndex(p => p.id === item.productId);
        if (prodIndex !== -1) {
          db.products[prodIndex].stock = Math.max(0, db.products[prodIndex].stock - item.quantity);
        }
      });
    }

    this.save(db);
    return newDoc;
  }

  private static addTransactionInternal(db: DatabaseSchema, transaction: Omit<CariTransaction, 'id' | 'createdAt'>): CariTransaction {
    const newTransaction: CariTransaction = {
      ...transaction,
      id: `trans-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      createdAt: new Date().toISOString()
    };
    db.transactions.push(newTransaction);
    return newTransaction;
  }

  public static updateDocumentStatus(id: string, status: Document['status']): Document {
    const db = this.load();
    const index = db.documents.findIndex(d => d.id === id);
    if (index === -1) throw new Error('Belge bulunamadı.');

    const oldDoc = db.documents[index];
    const oldStatus = oldDoc.status;
    db.documents[index].status = status;

    // Handle transition actions:
    // e.g., if a PENDING invoice transitions to PAID, add a COLLECTION record
    if (oldDoc.type === 'INVOICE' && oldStatus === 'PENDING' && status === 'PAID') {
      this.addTransactionInternal(db, {
        customerId: oldDoc.customerId,
        type: 'COLLECTION',
        amount: oldDoc.grandTotal,
        paymentMethod: 'TRANSFER',
        date: new Date().toISOString().split('T')[0],
        description: `${oldDoc.documentNo} nolu Fatura Tahsilatı`
      });
    }

    this.save(db);
    return db.documents[index];
  }

  public static convertOfferToOrderOrInvoice(offerId: string, targetType: 'ORDER' | 'INVOICE'): Document {
    const db = this.load();
    const offerIndex = db.documents.findIndex(d => d.id === offerId && d.type === 'OFFER');
    if (offerIndex === -1) throw new Error('Teklif bulunamadı.');

    const offer = db.documents[offerIndex];
    offer.status = 'OFFER_ACCEPTED';

    const documentNo = targetType === 'ORDER' 
      ? `SIP-2026-${String(db.documents.filter(d => d.type === 'ORDER').length + 1).padStart(4, '0')}`
      : `FAT-2026-${String(db.documents.filter(d => d.type === 'INVOICE').length + 1).padStart(4, '0')}`;

    const newDoc: Document = {
      ...offer,
      id: `doc-${Date.now()}`,
      type: targetType,
      documentNo,
      status: targetType === 'ORDER' ? 'PRODUCTION' : 'PENDING',
      date: new Date().toISOString().split('T')[0],
      dueDate: targetType === 'INVOICE' ? new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] : undefined,
      createdAt: new Date().toISOString()
    };

    db.documents.push(newDoc);

    // Cari hareketleri ve stok düşüşlerini uygula
    const typeLabel = targetType === 'INVOICE' ? 'Fatura' : 'Sipariş';
    this.addTransactionInternal(db, {
      customerId: newDoc.customerId,
      type: 'DEBT',
      amount: newDoc.grandTotal,
      date: newDoc.date,
      dueDate: newDoc.dueDate,
      description: `${newDoc.documentNo} nolu ${typeLabel} Satış Tutarı (Tekliften Dönüştürülen)`,
      documentId: newDoc.id
    });

    newDoc.items.forEach(item => {
      const prodIndex = db.products.findIndex(p => p.id === item.productId);
      if (prodIndex !== -1) {
        db.products[prodIndex].stock = Math.max(0, db.products[prodIndex].stock - item.quantity);
      }
    });

    this.save(db);
    return newDoc;
  }

  public static deleteDocument(id: string): void {
    const db = this.load();
    const docIndex = db.documents.findIndex(d => d.id === id);
    if (docIndex === -1) return;

    const doc = db.documents[docIndex];
    
    // Remove transactions linked to this document
    db.transactions = db.transactions.filter(t => t.documentId !== id);

    // Revert stock changes if applicable
    if (doc.type === 'INVOICE' || doc.type === 'ORDER') {
      doc.items.forEach(item => {
        const prodIndex = db.products.findIndex(p => p.id === item.productId);
        if (prodIndex !== -1) {
          db.products[prodIndex].stock += item.quantity;
        }
      });
    }

    db.documents.splice(docIndex, 1);
    this.save(db);
  }

  // GENERAL DOCUMENT UPDATE (For Production, Assignees, Sales Staff & Statuses)
  public static updateDocument(id: string, updatedFields: Partial<Document>): Document {
    const db = this.load();
    const index = db.documents.findIndex(d => d.id === id);
    if (index === -1) throw new Error('Belge bulunamadı.');

    const oldDoc = db.documents[index];
    const oldStatus = oldDoc.status;
    
    db.documents[index] = { ...oldDoc, ...updatedFields };

    // Handle transition actions:
    // If a PENDING invoice transitions to PAID, add a COLLECTION record
    if (oldDoc.type === 'INVOICE' && oldStatus === 'PENDING' && updatedFields.status === 'PAID') {
      this.addTransactionInternal(db, {
        customerId: oldDoc.customerId,
        type: 'COLLECTION',
        amount: oldDoc.grandTotal,
        paymentMethod: 'TRANSFER',
        date: new Date().toISOString().split('T')[0],
        description: `${oldDoc.documentNo} nolu Fatura Tahsilatı`
      });
    }

    this.save(db);
    return db.documents[index];
  }

  // CRM INTERACTIONS
  public static getInteractions(): CrmInteraction[] {
    return this.load().interactions || [];
  }

  public static addInteraction(interaction: Omit<CrmInteraction, 'id' | 'createdAt'>): CrmInteraction {
    const db = this.load();
    const newInteraction: CrmInteraction = {
      ...interaction,
      id: `crm-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    if (!db.interactions) db.interactions = [];
    db.interactions.push(newInteraction);
    this.save(db);
    return newInteraction;
  }

  public static updateInteraction(id: string, updatedFields: Partial<CrmInteraction>): CrmInteraction {
    const db = this.load();
    if (!db.interactions) db.interactions = [];
    const index = db.interactions.findIndex(x => x.id === id);
    if (index === -1) throw new Error('CRM görüşme kaydı bulunamadı.');

    db.interactions[index] = { ...db.interactions[index], ...updatedFields };
    this.save(db);
    return db.interactions[index];
  }

  public static deleteInteraction(id: string): void {
    const db = this.load();
    if (!db.interactions) return;
    db.interactions = db.interactions.filter(x => x.id !== id);
    this.save(db);
  }

  // INSTALLMENT PLANS (Veresiye Defteri / Elden Taksit)
  public static getInstallmentPlans(): InstallmentPlan[] {
    return this.load().installmentPlans || [];
  }

  public static addInstallmentPlan(data: {
    customerId: string;
    title: string;
    totalAmount: number;
    downPayment?: number;
    installmentCount: number;
    firstDueDate: string;
    notes?: string;
  }): InstallmentPlan {
    const db = this.load();
    if (!db.installmentPlans) db.installmentPlans = [];

    const downPayment = data.downPayment || 0;
    const financedAmount = data.totalAmount - downPayment;
    if (data.totalAmount <= 0) throw new Error('Toplam tutar sıfırdan büyük olmalıdır.');
    if (financedAmount <= 0) throw new Error('Peşinat, toplam tutardan küçük olmalıdır.');
    if (!data.installmentCount || data.installmentCount < 1) throw new Error('Taksit sayısı en az 1 olmalıdır.');
    if (!data.firstDueDate) throw new Error('İlk taksit vade tarihi gereklidir.');

    // Eşit taksitler; kuruş farkı son taksite eklenir
    const baseAmount = Math.floor((financedAmount / data.installmentCount) * 100) / 100;
    const installments: Installment[] = [];
    for (let i = 0; i < data.installmentCount; i++) {
      const due = new Date(data.firstDueDate);
      due.setMonth(due.getMonth() + i);
      const isLast = i === data.installmentCount - 1;
      installments.push({
        no: i + 1,
        dueDate: due.toISOString().split('T')[0],
        amount: isLast
          ? Math.round((financedAmount - baseAmount * (data.installmentCount - 1)) * 100) / 100
          : baseAmount,
        paidAmount: 0,
        status: 'PENDING'
      });
    }

    const newPlan: InstallmentPlan = {
      id: `inst-${Date.now()}`,
      customerId: data.customerId,
      title: data.title,
      totalAmount: data.totalAmount,
      downPayment,
      installments,
      notes: data.notes,
      status: 'ACTIVE',
      createdAt: new Date().toISOString()
    };
    db.installmentPlans.push(newPlan);

    // Cari entegrasyon: toplam tutar borç, peşinat varsa tahsilat olarak işlenir
    const today = new Date().toISOString().split('T')[0];
    this.addTransactionInternal(db, {
      customerId: newPlan.customerId,
      type: 'DEBT',
      amount: newPlan.totalAmount,
      date: today,
      dueDate: installments[installments.length - 1].dueDate,
      description: `Veresiye Defteri: ${newPlan.title} (${data.installmentCount} Taksit)`,
      documentId: newPlan.id
    });
    if (downPayment > 0) {
      this.addTransactionInternal(db, {
        customerId: newPlan.customerId,
        type: 'COLLECTION',
        amount: downPayment,
        paymentMethod: 'CASH',
        date: today,
        description: `Veresiye Peşinatı (Elden): ${newPlan.title}`,
        documentId: newPlan.id
      });
    }

    this.save(db);
    return newPlan;
  }

  public static payInstallment(planId: string, installmentNo: number, amount: number, date?: string): InstallmentPlan {
    const db = this.load();
    if (!db.installmentPlans) db.installmentPlans = [];
    const plan = db.installmentPlans.find(p => p.id === planId);
    if (!plan) throw new Error('Veresiye kaydı bulunamadı.');

    const installment = plan.installments.find(i => i.no === installmentNo);
    if (!installment) throw new Error('Taksit bulunamadı.');
    if (installment.status === 'PAID') throw new Error('Bu taksit zaten ödenmiş.');
    if (!amount || amount <= 0) throw new Error('Ödeme tutarı sıfırdan büyük olmalıdır.');

    const paymentDate = date || new Date().toISOString().split('T')[0];
    installment.paidAmount = Math.round((installment.paidAmount + amount) * 100) / 100;
    installment.paidDate = paymentDate;
    installment.status = installment.paidAmount >= installment.amount - 0.005 ? 'PAID' : 'PARTIAL';

    plan.status = plan.installments.every(i => i.status === 'PAID') ? 'COMPLETED' : 'ACTIVE';

    // Cari entegrasyon: elden taksit tahsilatı
    this.addTransactionInternal(db, {
      customerId: plan.customerId,
      type: 'COLLECTION',
      amount,
      paymentMethod: 'CASH',
      date: paymentDate,
      description: `Elden Taksit Tahsilatı: ${plan.title} - ${installmentNo}. Taksit`,
      documentId: plan.id
    });

    this.save(db);
    return plan;
  }

  public static deleteInstallmentPlan(id: string): void {
    const db = this.load();
    if (!db.installmentPlans) return;
    db.installmentPlans = db.installmentPlans.filter(p => p.id !== id);
    // Plana bağlı cari hareketleri de geri al
    db.transactions = db.transactions.filter(t => t.documentId !== id);
    this.save(db);
  }
}
