/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type CustomerType = 'B2C' | 'B2B';

export interface Customer {
  id: string;
  type: CustomerType;
  name: string; // Ad Soyad veya Firma Unvanı
  phone: string;
  email: string;
  address: string;
  taxOffice?: string; // Vergi Dairesi (B2B için)
  taxNo?: string;     // Vergi No veya T.C. Kimlik No
  createdAt: string;
  isDealer?: boolean;
  dealerCode?: string;
  dealerDiscount?: number; // Bayi Özel İskonto Oranı (%)
  city?: string;           // İl / Bölge
  creditLimit?: number;    // Teminat / Kredi Limiti
}

export interface FurnitureVariants {
  fabricColor?: string; // Kumaş Rengi (Örn: Antrasit, Krem)
  woodType?: string;    // Ahşap Türü (Örn: Meşe, Ceviz)
  footType?: string;    // Ayak Tipi (Örn: Metal Siyah, Ahşap)
  dimensions?: string;  // Ölçüler (Örn: 220x95x80 cm)
}

export interface Product {
  id: string;
  sku: string;         // Stok Kodu
  barcode?: string;     // Barkod
  name: string;        // Ürün Adı (Örn: Chester Koltuk)
  category: string;    // Kategori (Örn: Oturma Odası, Yemek Odası)
  basePrice: number;   // Alış / Taban Fiyatı
  salesPrice: number;  // Satış Fiyatı
  variants: FurnitureVariants; // Mobilya Varyantları
  stock: number;       // Mevcut Stok Adedi
  criticalStock: number; // Kritik Stok Seviyesi (Uyarı için)
  createdAt: string;
}

export type TransactionType = 'DEBT' | 'CREDIT' | 'PAYMENT' | 'COLLECTION';
// DEBT: Borçlandır (Müşteri bize borçlandı / Satış)
// CREDIT: Alacaklandır (Müşteri bizden alacaklı / Tedarikçiden alış veya ödeme)
// PAYMENT: Ödeme Yapıldı (Biz tedarikçiye ödedik)
// COLLECTION: Tahsilat Alındı (Müşteriden tahsil ettik)

export type PaymentMethod = 'CASH' | 'CARD' | 'TRANSFER' | 'BOND'; // Nakit, Kredi Kartı, Havale/EFT, Senet

export interface CariTransaction {
  id: string;
  customerId: string;
  type: TransactionType;
  amount: number;
  paymentMethod?: PaymentMethod;
  date: string;
  dueDate?: string;     // Vade Tarihi
  description: string;  // Açıklama
  documentId?: string;  // İlişkili Fatura/Sipariş ID'si
  createdAt: string;
}

export type DocumentType = 'OFFER' | 'ORDER' | 'INVOICE'; // Teklif, Sipariş, Fatura

export type OrderStatus = 'PRODUCTION' | 'WAREHOUSE' | 'READY_DELIVERY' | 'DELIVERED';
// Üretimde, Depoda, Teslimata Hazır, Teslim Edildi

export type InvoiceStatus = 'PENDING' | 'PAID' | 'CANCELLED';
// Bekliyor, Ödendi, İptal Edildi

export interface DocumentItem {
  productId: string;
  sku: string;
  name: string;
  variantText: string; // Varyant bilgisi (Kumaş, Ayak vb.)
  quantity: number;
  price: number;       // Birim Fiyat
  discountRate: number; // İskonto (%)
  kdvRate: number;      // KDV (%) - 1, 10, 20 vb.
  totalPrice: number;   // Satır Toplamı (KDV hariç, iskonto dahil)
}

export interface Document {
  id: string;
  type: DocumentType;
  documentNo: string;    // Teklif No, Sipariş No veya Fatura No
  customerId: string;
  date: string;
  dueDate?: string;
  status: OrderStatus | InvoiceStatus | 'OFFER_PENDING' | 'OFFER_ACCEPTED' | 'OFFER_REJECTED';
  items: DocumentItem[];
  subtotal: number;       // İskonto sonrası, KDV hariç matrah
  discountTotal: number;  // Toplam İskonto Tutarı
  kdvTotal: number;       // Toplam KDV Tutarı
  withholdingRate?: number; // Tevkifat Oranı (Örn: 5/10, 9/10 veya 0) - Tevkifat KDV üzerinden hesaplanır
  withholdingAmount?: number; // Tevkifat Tutarı
  grandTotal: number;     // Genel Toplam
  notes?: string;
  createdAt: string;
  // FurCRM - Yeni Üretim, Satış Prim & Takip Alanları
  staffId?: string;       // Satışı gerçekleştiren / Belgeyi düzenleyen personel (Prim takibi için)
  assignedStaffId?: string; // Üretim/Sevkiyat görevlisi personel
  estimatedDeliveryDate?: string; // Tahmini teslim tarihi
  productionNotes?: string; // Üretim özel notları (Örn: Döşemede nubuk kumaş çift dikiş olacak)
}

export type InstallmentStatus = 'PENDING' | 'PARTIAL' | 'PAID';
// Bekliyor, Kısmi Ödendi, Ödendi

export interface Installment {
  no: number;           // Taksit Sırası (1, 2, 3...)
  dueDate: string;      // Vade Tarihi
  amount: number;       // Taksit Tutarı
  paidAmount: number;   // Ödenen Tutar (kısmi ödeme desteklenir)
  paidDate?: string;    // Son Ödeme Tarihi
  status: InstallmentStatus;
}

export interface InstallmentPlan {
  id: string;
  customerId: string;
  title: string;          // Açıklama (Örn: Chester Koltuk Takımı - Elden Taksit)
  totalAmount: number;    // Toplam Veresiye Tutarı
  downPayment: number;    // Peşinat (Elden alınan kaparo)
  installments: Installment[];
  notes?: string;
  status: 'ACTIVE' | 'COMPLETED'; // Devam Ediyor, Kapandı
  createdAt: string;
}

export interface CrmInteraction {
  id: string;
  customerId: string;
  date: string;
  type: 'PHONE' | 'MEETING' | 'OFFER_REVISION' | 'COMPLAINT' | 'COLLECTION_FOLLOW'; // Arama, Yüz Yüze Görüşme, Teklif Revizyonu, Şikayet, Tahsilat Görüşmesi
  notes: string;
  nextFollowUpDate?: string; // Sonraki Takip/Arama Tarihi
  status: 'PENDING' | 'COMPLETED'; // Bekliyor, Tamamlandı
  staffId?: string; // Görüşmeyi yapan personel
  createdAt: string;
}

export interface DashboardStats {
  dailySales: number;
  monthlySales: number;
  pendingCollections: number; // Bekleyen Tahsilatlar (Vadesi gelmemiş/geçmiş ödenmemiş faturalar)
  incomingPayments: number;    // Yaklaşan Ödemeler
  salesHistory: { date: string; amount: number }[];
  topSellingProducts: { name: string; quantity: number; revenue: number }[];
  criticalStockProducts: Product[];
  recentDocuments: Document[];
}

export type StaffRole = 'ADMIN' | 'SALES' | 'PRODUCTION' | 'WAREHOUSE' | 'ACCOUNTING';

export interface Staff {
  id: string;
  name: string;
  phone: string;
  email: string;
  department: string;
  role: StaffRole;
  salary: number;
  status: 'ACTIVE' | 'INACTIVE';
  permissions: string[];
  createdAt: string;
}

