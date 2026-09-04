/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Package,
  Users,
  Receipt,
  FileText,
  Plus,
  Search,
  Trash2,
  Edit,
  Printer,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  DollarSign,
  RefreshCw,
  X,
  Layers,
  Percent,
  Calculator,
  Calendar,
  Phone,
  Mail,
  MapPin,
  Building,
  User,
  PlusCircle,
  TrendingDown,
  ChevronRight,
  Eye,
  Briefcase,
  Shield,
  Lock,
  Wrench,
  MessageSquare,
  Award,
  BookOpen
} from 'lucide-react';
import {
  Customer,
  Product,
  CariTransaction,
  Document,
  DashboardStats,
  CustomerType,
  PaymentMethod,
  OrderStatus,
  InvoiceStatus,
  DocumentType,
  TransactionType,
  Staff,
  StaffRole,
  InstallmentPlan
} from './types';
import ProductionPanel from './components/ProductionPanel';
import StaffPerformancePanel from './components/StaffPerformancePanel';
import CrmInteractionsPanel from './components/CrmInteractionsPanel';
import InstallmentsPanel from './components/InstallmentsPanel';
import { CrmInteraction } from './types';
import {
  calculateMockDashboardStats,
  initialMockCustomers,
  initialMockDocuments,
  initialMockInstallments,
  initialMockInteractions,
  initialMockProducts,
  initialMockStaff,
  initialMockTransactions
} from './mockData';

export default function App() {
  // Current active tab
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'customers' | 'cari' | 'installments' | 'documents' | 'reports' | 'dealers' | 'staff' | 'production' | 'performance' | 'crm_interactions'>('dashboard');

  // State arrays loaded from server
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [transactions, setTransactions] = useState<CariTransaction[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [interactions, setInteractions] = useState<CrmInteraction[]>([]);
  const [installmentPlans, setInstallmentPlans] = useState<InstallmentPlan[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [usingMockData, setUsingMockData] = useState<boolean>(false);

  // Search & Filter state
  const [productSearch, setProductSearch] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [dealerSearch, setDealerSearch] = useState('');
  const [staffSearch, setStaffSearch] = useState('');
  const [docFilterType, setDocFilterType] = useState<string>('ALL');

  // Modal forms states
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState({
    sku: '',
    barcode: '',
    name: '',
    category: 'Oturma Odası',
    basePrice: 0,
    salesPrice: 0,
    stock: 0,
    criticalStock: 5,
    fabricColor: '',
    woodType: '',
    footType: '',
    dimensions: ''
  });

  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [customerForm, setCustomerForm] = useState({
    type: 'B2C' as CustomerType,
    name: '',
    phone: '',
    email: '',
    address: '',
    taxOffice: '',
    taxNo: ''
  });

  // Dealer Modal States
  const [isDealerModalOpen, setIsDealerModalOpen] = useState(false);
  const [editingDealer, setEditingDealer] = useState<Customer | null>(null);
  const [dealerForm, setDealerForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    taxOffice: '',
    taxNo: '',
    dealerCode: '',
    dealerDiscount: 20,
    city: 'İstanbul',
    creditLimit: 300000
  });

  // Staff Modal States
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [staffForm, setStaffForm] = useState({
    name: '',
    phone: '',
    email: '',
    department: 'Satış & Pazarlama',
    role: 'SALES' as StaffRole,
    salary: 30000,
    status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE',
    permissions: [] as string[]
  });

  // Reports Date Filters
  const [reportStartDate, setReportStartDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() - 1); // Default to last 30 days
    return d.toISOString().split('T')[0];
  });
  const [reportEndDate, setReportEndDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [txForm, setTxForm] = useState({
    customerId: '',
    type: 'COLLECTION' as TransactionType,
    amount: 0,
    paymentMethod: 'CASH' as PaymentMethod,
    dueDate: '',
    description: ''
  });

  const [isDocModalOpen, setIsDocModalOpen] = useState(false);
  const [docFormType, setDocFormType] = useState<DocumentType>('OFFER');
  const [docCustomerId, setDocCustomerId] = useState('');
  const [docNotes, setDocNotes] = useState('');
  const [docItems, setDocItems] = useState<{ productId: string; quantity: number; discountRate: number; kdvRate: number }[]>([]);
  const [docWithholdingRate, setDocWithholdingRate] = useState<number>(0); // e.g., 0, 5 (for 5/10), 9 (for 9/10)

  // Selected Active Document for Details / Print View
  const [viewingDoc, setViewingDoc] = useState<Document | null>(null);

  // API Integration
  const fetchData = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const fetchJson = async (url: string) => {
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`${url} isteği ${response.status} ile başarısız oldu.`);
        }
        return response.json();
      };

      const [resProd, resCust, resTx, resDoc, resStats, resStaff, resInteractions, resInstallments] = await Promise.all([
        fetchJson('/api/products'),
        fetchJson('/api/customers'),
        fetchJson('/api/transactions'),
        fetchJson('/api/documents'),
        fetchJson('/api/dashboard'),
        fetchJson('/api/staff'),
        fetchJson('/api/interactions'),
        fetchJson('/api/installments')
      ]);

      if (Array.isArray(resProd)) setProducts(resProd);
      if (Array.isArray(resCust)) setCustomers(resCust);
      if (Array.isArray(resTx)) setTransactions(resTx);
      if (Array.isArray(resDoc)) setDocuments(resDoc);
      if (Array.isArray(resStaff)) setStaff(resStaff);
      if (Array.isArray(resInteractions)) setInteractions(resInteractions);
      if (Array.isArray(resInstallments)) setInstallmentPlans(resInstallments);
      if (resStats && !resStats.error) setStats(resStats);
      setUsingMockData(false);
    } catch (err) {
      console.warn('API kullanılamıyor; demo verileri yükleniyor.', err);

      const mockProducts = structuredClone(initialMockProducts);
      const mockCustomers = structuredClone(initialMockCustomers);
      const mockTransactions = structuredClone(initialMockTransactions);
      const mockDocuments = structuredClone(initialMockDocuments);

      setProducts(mockProducts);
      setCustomers(mockCustomers);
      setTransactions(mockTransactions);
      setDocuments(mockDocuments);
      setStaff(structuredClone(initialMockStaff));
      setInteractions(structuredClone(initialMockInteractions));
      setInstallmentPlans(structuredClone(initialMockInstallments));
      setStats(calculateMockDashboardStats(mockProducts, mockCustomers, mockTransactions, mockDocuments));
      setUsingMockData(true);
      setErrorMsg(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- INSTALLMENT PLAN (VERESİYE DEFTERİ) ACTIONS ---
  const handleAddInstallmentPlan = async (payload: {
    customerId: string;
    title: string;
    totalAmount: number;
    downPayment: number;
    installmentCount: number;
    firstDueDate: string;
    notes?: string;
  }) => {
    const response = await fetch('/api/installments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!response.ok) {
      const err = await response.json().catch(() => null);
      throw new Error(err?.error || 'Veresiye kaydı oluşturulamadı.');
    }
    fetchData();
  };

  const handlePayInstallment = async (planId: string, installmentNo: number, amount: number, date: string) => {
    const response = await fetch(`/api/installments/${planId}/pay`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ installmentNo, amount, date })
    });
    if (!response.ok) {
      const err = await response.json().catch(() => null);
      throw new Error(err?.error || 'Tahsilat kaydedilemedi.');
    }
    fetchData();
  };

  const handleDeleteInstallmentPlan = async (id: string) => {
    try {
      await fetch(`/api/installments/${id}`, { method: 'DELETE' });
      fetchData();
    } catch (err) {
      alert('Veresiye kaydı silinemedi.');
    }
  };

  // --- CRM INTERACTION ACTIONS ---
  const handleAddInteraction = async (payload: Omit<CrmInteraction, 'id' | 'createdAt'>) => {
    try {
      await fetch('/api/interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      fetchData();
    } catch (err) {
      alert('Görüşme kaydedilemedi.');
    }
  };

  const handleUpdateInteraction = async (id: string, payload: Partial<CrmInteraction>) => {
    try {
      await fetch(`/api/interactions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      fetchData();
    } catch (err) {
      alert('Görüşme güncellenemedi.');
    }
  };

  const handleDeleteInteraction = async (id: string) => {
    try {
      await fetch(`/api/interactions/${id}`, {
        method: 'DELETE'
      });
      fetchData();
    } catch (err) {
      alert('Görüşme silinemedi.');
    }
  };

  // --- ACTIONS ---

  // SAVE PRODUCT
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      sku: productForm.sku || `PROD-${Date.now()}`,
      barcode: productForm.barcode || undefined,
      name: productForm.name,
      category: productForm.category,
      basePrice: Number(productForm.basePrice),
      salesPrice: Number(productForm.salesPrice),
      stock: Number(productForm.stock),
      criticalStock: Number(productForm.criticalStock),
      variants: {
        fabricColor: productForm.fabricColor || undefined,
        woodType: productForm.woodType || undefined,
        footType: productForm.footType || undefined,
        dimensions: productForm.dimensions || undefined
      }
    };

    try {
      if (editingProduct) {
        await fetch(`/api/products/${editingProduct.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }
      setIsProductModalOpen(false);
      setEditingProduct(null);
      fetchData();
    } catch (err) {
      alert('Kaydedilirken hata oluştu.');
    }
  };

  // DELETE PRODUCT
  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Bu ürünü silmek istediğinize emin misiniz?')) return;
    try {
      await fetch(`/api/products/${id}`, { method: 'DELETE' });
      fetchData();
    } catch (err) {
      alert('Silinirken hata oluştu.');
    }
  };

  // SAVE CUSTOMER
  const handleSaveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      type: customerForm.type,
      name: customerForm.name,
      phone: customerForm.phone,
      email: customerForm.email,
      address: customerForm.address,
      taxOffice: customerForm.type === 'B2B' ? customerForm.taxOffice : undefined,
      taxNo: customerForm.taxNo || undefined
    };

    try {
      if (editingCustomer) {
        await fetch(`/api/customers/${editingCustomer.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        await fetch('/api/customers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }
      setIsCustomerModalOpen(false);
      setEditingCustomer(null);
      fetchData();
    } catch (err) {
      alert('Kaydedilirken hata oluştu.');
    }
  };

  // DELETE CUSTOMER
  const handleDeleteCustomer = async (id: string) => {
    if (!confirm('Bu müşteriyi ve tüm ilişkili verilerini silmek istediğinize emin misiniz?')) return;
    try {
      await fetch(`/api/customers/${id}`, { method: 'DELETE' });
      fetchData();
    } catch (err) {
      alert('Silinirken hata oluştu.');
    }
  };

  // SAVE DEALER
  const handleSaveDealer = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      type: 'B2B' as CustomerType,
      name: dealerForm.name,
      phone: dealerForm.phone,
      email: dealerForm.email,
      address: dealerForm.address,
      taxOffice: dealerForm.taxOffice || undefined,
      taxNo: dealerForm.taxNo || undefined,
      isDealer: true,
      dealerCode: dealerForm.dealerCode || `BY-${Date.now().toString().slice(-4)}`,
      dealerDiscount: Number(dealerForm.dealerDiscount) || 0,
      city: dealerForm.city || 'İstanbul',
      creditLimit: Number(dealerForm.creditLimit) || 0
    };

    try {
      if (editingDealer) {
        await fetch(`/api/customers/${editingDealer.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        await fetch('/api/customers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }
      setIsDealerModalOpen(false);
      setEditingDealer(null);
      fetchData();
    } catch (err) {
      alert('Bayi kaydedilirken hata oluştu.');
    }
  };

  const openDealerEdit = (d: Customer) => {
    setEditingDealer(d);
    setDealerForm({
      name: d.name,
      phone: d.phone,
      email: d.email,
      address: d.address,
      taxOffice: d.taxOffice || '',
      taxNo: d.taxNo || '',
      dealerCode: d.dealerCode || '',
      dealerDiscount: d.dealerDiscount ?? 20,
      city: d.city || 'İstanbul',
      creditLimit: d.creditLimit ?? 300000
    });
    setIsDealerModalOpen(true);
  };

  // SAVE TRANSACTION (Finans Kaydı)
  const handleSaveTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!txForm.customerId) return alert('Lütfen bir cari hesap seçiniz.');
    
    const payload = {
      customerId: txForm.customerId,
      type: txForm.type,
      amount: Number(txForm.amount),
      paymentMethod: ['COLLECTION', 'PAYMENT'].includes(txForm.type) ? txForm.paymentMethod : undefined,
      date: new Date().toISOString().split('T')[0],
      dueDate: txForm.dueDate || undefined,
      description: txForm.description
    };

    try {
      await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      setIsTxModalOpen(false);
      setTxForm({
        customerId: '',
        type: 'COLLECTION',
        amount: 0,
        paymentMethod: 'CASH',
        dueDate: '',
        description: ''
      });
      fetchData();
    } catch (err) {
      alert('Finans kaydı eklenirken hata oluştu.');
    }
  };

  // SAVE DOCUMENT (Offer/Order/Invoice)
  const handleSaveDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docCustomerId) return alert('Lütfen bir müşteri seçiniz.');
    if (docItems.length === 0) return alert('Lütfen en az bir ürün ekleyiniz.');

    // Calculate totals on client to send to backend helper safely
    let subtotal = 0;
    let discountTotal = 0;
    let kdvTotal = 0;

    const items = docItems.map(item => {
      const prod = products.find(p => p.id === item.productId);
      if (!prod) throw new Error('Ürün geçersiz.');
      const variantDesc = [
        prod.variants.fabricColor,
        prod.variants.woodType,
        prod.variants.footType,
        prod.variants.dimensions
      ].filter(Boolean).join(', ');

      const rawLineTotal = prod.salesPrice * item.quantity;
      const discountAmount = rawLineTotal * (item.discountRate / 100);
      const lineAfterDiscount = rawLineTotal - discountAmount;
      const lineKdv = lineAfterDiscount * (item.kdvRate / 100);

      subtotal += lineAfterDiscount;
      discountTotal += discountAmount;
      kdvTotal += lineKdv;

      return {
        productId: prod.id,
        sku: prod.sku,
        name: prod.name,
        variantText: variantDesc || 'Standart',
        quantity: item.quantity,
        price: prod.salesPrice,
        discountRate: item.discountRate,
        kdvRate: item.kdvRate,
        totalPrice: lineAfterDiscount
      };
    });

    let withholdingAmount = 0;
    if (docWithholdingRate > 0) {
      // Withholding calculated as (Rate/10) * KDV
      withholdingAmount = (docWithholdingRate / 10) * kdvTotal;
    }

    const grandTotal = subtotal + kdvTotal - withholdingAmount;

    const documentNo = docFormType === 'OFFER' 
      ? `TEK-${Date.now().toString().substring(7)}`
      : docFormType === 'ORDER'
      ? `SIP-${Date.now().toString().substring(7)}`
      : `FAT-${Date.now().toString().substring(7)}`;

    const payload = {
      type: docFormType,
      documentNo,
      customerId: docCustomerId,
      date: new Date().toISOString().split('T')[0],
      dueDate: docFormType === 'INVOICE' ? new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] : undefined,
      status: docFormType === 'OFFER' ? 'OFFER_PENDING' : docFormType === 'ORDER' ? 'PRODUCTION' : 'PENDING',
      items,
      subtotal,
      discountTotal,
      kdvTotal,
      withholdingRate: docWithholdingRate > 0 ? docWithholdingRate : undefined,
      withholdingAmount: docWithholdingRate > 0 ? withholdingAmount : undefined,
      grandTotal,
      notes: docNotes
    };

    try {
      await fetch('/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      setIsDocModalOpen(false);
      setDocItems([]);
      setDocCustomerId('');
      setDocNotes('');
      setDocWithholdingRate(0);
      fetchData();
    } catch (err) {
      alert('Belge oluşturulurken hata oluştu.');
    }
  };

  // CHANGE DOCUMENT STATUS (e.g. Paid, production status)
  const handleUpdateDocStatus = async (id: string, status: string) => {
    try {
      await fetch(`/api/documents/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      fetchData();
      if (viewingDoc && viewingDoc.id === id) {
        setViewingDoc(prev => prev ? { ...prev, status: status as any } : null);
      }
    } catch (err) {
      alert('Durum güncellenemedi.');
    }
  };

  // CONVERT OFFER TO ORDER OR INVOICE
  const handleConvertOffer = async (id: string, targetType: 'ORDER' | 'INVOICE') => {
    try {
      const res = await fetch(`/api/documents/${id}/convert`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetType })
      }).then(r => r.json());

      if (res.error) {
        alert(res.error);
      } else {
        alert(`Teklif başarıyla ${targetType === 'ORDER' ? 'Siparişe' : 'Faturaya'} dönüştürüldü!`);
        setViewingDoc(null);
        setActiveTab('documents');
        fetchData();
      }
    } catch (err) {
      alert('Dönüştürme başarısız.');
    }
  };

  // DELETE DOCUMENT
  const handleDeleteDocument = async (id: string) => {
    if (!confirm('Bu belgeyi silmek istediğinize emin misiniz? (Stok ve Cari kayıtlar geri alınacaktır!)')) return;
    try {
      await fetch(`/api/documents/${id}`, { method: 'DELETE' });
      setViewingDoc(null);
      fetchData();
    } catch (err) {
      alert('Silinemedi.');
    }
  };

  // UTILS
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(val);
  };

  const getCustomerBalance = (custId: string) => {
    const custTrans = transactions.filter(t => t.customerId === custId);
    const debt = custTrans.filter(t => t.type === 'DEBT').reduce((sum, t) => sum + t.amount, 0);
    const collection = custTrans.filter(t => t.type === 'COLLECTION' || t.type === 'CREDIT').reduce((sum, t) => sum + t.amount, 0);
    return debt - collection; // Positive means they owe us money, negative we owe them
  };

  const getOrderStatusBadge = (status: OrderStatus | any) => {
    switch (status) {
      case 'PRODUCTION': return <span className="bg-[#EAE2B7] text-[#3E362E] px-3 py-1 rounded-full text-xs font-semibold">Üretimde</span>;
      case 'WAREHOUSE': return <span className="bg-sky-100 text-sky-800 px-3 py-1 rounded-full text-xs font-semibold">Depoda</span>;
      case 'READY_DELIVERY': return <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-xs font-semibold">Teslimata Hazır</span>;
      case 'DELIVERED': return <span className="bg-[#A09489] text-white px-3 py-1 rounded-full text-xs font-semibold">Teslim Edildi</span>;
      default: return null;
    }
  };

  const getInvoiceStatusBadge = (status: InvoiceStatus | any) => {
    switch (status) {
      case 'PENDING': return <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-xs font-semibold">Ödeme Bekliyor</span>;
      case 'PAID': return <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-xs font-semibold">Ödendi (Kapalı)</span>;
      case 'CANCELLED': return <span className="bg-rose-100 text-rose-800 px-3 py-1 rounded-full text-xs font-semibold">İptal Edildi</span>;
      default: return null;
    }
  };

  const getOfferStatusBadge = (status: string) => {
    switch (status) {
      case 'OFFER_PENDING': return <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-xs font-semibold">Beklemede</span>;
      case 'OFFER_ACCEPTED': return <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-xs font-semibold">Kabul Edildi</span>;
      case 'OFFER_REJECTED': return <span className="bg-rose-100 text-rose-800 px-3 py-1 rounded-full text-xs font-semibold">Reddedildi</span>;
      default: return null;
    }
  };

  // Setup form with selected item for Editing
  const openProductEdit = (p: Product) => {
    setEditingProduct(p);
    setProductForm({
      sku: p.sku,
      barcode: p.barcode || '',
      name: p.name,
      category: p.category,
      basePrice: p.basePrice,
      salesPrice: p.salesPrice,
      stock: p.stock,
      criticalStock: p.criticalStock,
      fabricColor: p.variants.fabricColor || '',
      woodType: p.variants.woodType || '',
      footType: p.variants.footType || '',
      dimensions: p.variants.dimensions || ''
    });
    setIsProductModalOpen(true);
  };

  const openCustomerEdit = (c: Customer) => {
    setEditingCustomer(c);
    setCustomerForm({
      type: c.type,
      name: c.name,
      phone: c.phone,
      email: c.email,
      address: c.address,
      taxOffice: c.taxOffice || '',
      taxNo: c.taxNo || ''
    });
    setIsCustomerModalOpen(true);
  };

  // STAFF ACTIONS
  const handleSaveStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: staffForm.name,
      phone: staffForm.phone,
      email: staffForm.email,
      department: staffForm.department,
      role: staffForm.role,
      salary: Number(staffForm.salary) || 0,
      status: staffForm.status,
      permissions: staffForm.permissions
    };

    try {
      if (editingStaff) {
        await fetch(`/api/staff/${editingStaff.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        await fetch('/api/staff', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }
      setIsStaffModalOpen(false);
      setEditingStaff(null);
      fetchData();
    } catch (err) {
      alert('Personel kaydedilirken hata oluştu.');
    }
  };

  const openStaffEdit = (s: Staff) => {
    setEditingStaff(s);
    setStaffForm({
      name: s.name,
      phone: s.phone,
      email: s.email,
      department: s.department,
      role: s.role,
      salary: s.salary,
      status: s.status,
      permissions: s.permissions || []
    });
    setIsStaffModalOpen(true);
  };

  const handleDeleteStaff = async (id: string) => {
    if (!confirm('Bu personeli silmek istediğinize emin misiniz?')) return;
    try {
      await fetch(`/api/staff/${id}`, {
        method: 'DELETE'
      });
      fetchData();
    } catch (err) {
      alert('Personel silinirken hata oluştu.');
    }
  };

  const getStaffRoleLabel = (role: StaffRole) => {
    switch (role) {
      case 'ADMIN': return 'Sistem Yöneticisi';
      case 'SALES': return 'Satış Temsilcisi';
      case 'PRODUCTION': return 'Üretim Sorumlusu';
      case 'WAREHOUSE': return 'Depo Görevlisi';
      case 'ACCOUNTING': return 'Muhasebe / Finans';
      default: return role;
    }
  };

  return (
    <div id="app-root" className="min-h-screen bg-[#F5F2ED] text-[#2D2A26] flex flex-col md:flex-row antialiased font-sans">
      
      {/* SIDEBAR */}
      <aside className="w-full md:w-64 bg-[#3E362E] text-[#F5F2ED] flex flex-col shrink-0 no-print border-r border-[#E6E0D5]/10">
        <div className="p-6 pb-4 flex items-center gap-3">
          <div className="w-9 h-9 bg-[#D4A373] rounded-xl flex items-center justify-center shadow-lg transform rotate-3">
            <Layers className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight block">FurCRM</span>
            <span className="text-[10px] text-white/50 uppercase tracking-widest block -mt-1 font-mono">Mobilya CRM & Cari v1.2</span>
          </div>
        </div>

        {/* User Account Capsule in Sidebar */}
        <div className="px-4 py-3 mx-4 my-2 rounded-xl bg-[#52483E] border border-white/5 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#D4A373]/20 border border-[#D4A373]/30 flex items-center justify-center text-[#D4A373] font-bold text-xs font-mono">
            MÖ
          </div>
          <div>
            <p className="text-xs font-semibold text-white/90">Mimar Ömer G.</p>
            <span className="text-[10px] text-white/50 block">Yönetici / Mimar</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-6 space-y-1">
          <button
            onClick={() => { setActiveTab('dashboard'); setViewingDoc(null); }}
            className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 transition-all duration-200 ${
              activeTab === 'dashboard'
                ? 'bg-[#D4A373] text-white font-medium shadow-md'
                : 'text-white/70 hover:bg-white/5 hover:text-white'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span>Gösterge Paneli</span>
          </button>

          <button
            onClick={() => { setActiveTab('products'); setViewingDoc(null); }}
            className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 transition-all duration-200 ${
              activeTab === 'products'
                ? 'bg-[#D4A373] text-white font-medium shadow-md'
                : 'text-white/70 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Package className="w-5 h-5" />
            <span>Ürünler & Varyantlar</span>
          </button>

          <button
            onClick={() => { setActiveTab('customers'); setViewingDoc(null); }}
            className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 transition-all duration-200 ${
              activeTab === 'customers'
                ? 'bg-[#D4A373] text-white font-medium shadow-md'
                : 'text-white/70 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Users className="w-5 h-5" />
            <span>Müşteriler (CRM)</span>
          </button>

          <button
            onClick={() => { setActiveTab('cari'); setViewingDoc(null); }}
            className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 transition-all duration-200 ${
              activeTab === 'cari'
                ? 'bg-[#D4A373] text-white font-medium shadow-md'
                : 'text-white/70 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Receipt className="w-5 h-5" />
            <span>Cari & Finans</span>
          </button>

          <button
            onClick={() => { setActiveTab('installments'); setViewingDoc(null); }}
            className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 transition-all duration-200 ${
              activeTab === 'installments'
                ? 'bg-[#D4A373] text-white font-medium shadow-md'
                : 'text-white/70 hover:bg-white/5 hover:text-white'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span>Veresiye Defteri</span>
          </button>

          <button
            onClick={() => { setActiveTab('documents'); setViewingDoc(null); }}
            className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 transition-all duration-200 ${
              activeTab === 'documents'
                ? 'bg-[#D4A373] text-white font-medium shadow-md'
                : 'text-white/70 hover:bg-white/5 hover:text-white'
            }`}
          >
            <FileText className="w-5 h-5" />
            <span>Teklif, Sipariş & Fatura</span>
          </button>

          <button
            onClick={() => { setActiveTab('dealers'); setViewingDoc(null); }}
            className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 transition-all duration-200 ${
              activeTab === 'dealers'
                ? 'bg-[#D4A373] text-white font-medium shadow-md'
                : 'text-white/70 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Building className="w-5 h-5" />
            <span>Bayiler Yönetimi</span>
          </button>

          <button
            onClick={() => { setActiveTab('reports'); setViewingDoc(null); }}
            className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 transition-all duration-200 ${
              activeTab === 'reports'
                ? 'bg-[#D4A373] text-white font-medium shadow-md'
                : 'text-white/70 hover:bg-white/5 hover:text-white'
            }`}
          >
            <TrendingUp className="w-5 h-5" />
            <span>Raporlama Ekranı</span>
          </button>

          <button
            onClick={() => { setActiveTab('staff'); setViewingDoc(null); }}
            className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 transition-all duration-200 ${
              activeTab === 'staff'
                ? 'bg-[#D4A373] text-white font-medium shadow-md'
                : 'text-white/70 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Briefcase className="w-5 h-5" />
            <span>Personel Sayfası</span>
          </button>

          <button
            onClick={() => { setActiveTab('production'); setViewingDoc(null); }}
            className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 transition-all duration-200 ${
              activeTab === 'production'
                ? 'bg-[#D4A373] text-white font-medium shadow-md'
                : 'text-white/70 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Wrench className="w-5 h-5" />
            <span>Üretim Takip Paneli</span>
          </button>

          <button
            onClick={() => { setActiveTab('crm_interactions'); setViewingDoc(null); }}
            className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 transition-all duration-200 ${
              activeTab === 'crm_interactions'
                ? 'bg-[#D4A373] text-white font-medium shadow-md'
                : 'text-white/70 hover:bg-white/5 hover:text-white'
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            <span>Müşteri Görüşmeleri</span>
          </button>

          <button
            onClick={() => { setActiveTab('performance'); setViewingDoc(null); }}
            className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 transition-all duration-200 ${
              activeTab === 'performance'
                ? 'bg-[#D4A373] text-white font-medium shadow-md'
                : 'text-white/70 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Award className="w-5 h-5" />
            <span>Prim & Performans</span>
          </button>
        </nav>

        {/* Quick Help Capsule */}
        <div className="p-4 m-4 rounded-xl bg-[#52483E] text-xs space-y-2 border border-white/5">
          <p className="text-white/60">Bakiye Limiti / Sistem Durumu</p>
          <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
            <div className="bg-[#D4A373] w-5/6 h-full rounded-full"></div>
          </div>
          <div className="flex justify-between text-white/80">
            <span>Premium Plan</span>
            <span className="font-semibold text-[#D4A373]">Aktif</span>
          </div>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <main className="flex-1 flex flex-col p-4 md:p-8 space-y-6 overflow-x-hidden print-area">
        
        {/* HEADER */}
        <header className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-[#E6E0D5] pb-5 no-print">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#3E362E]">
              {activeTab === 'dashboard' && 'Gösterge Paneli'}
              {activeTab === 'products' && 'Ürün ve Stok Yönetimi'}
              {activeTab === 'customers' && 'Müşteri Yönetimi (CRM)'}
              {activeTab === 'cari' && 'Cari Hesap ve Finans Takibi'}
              {activeTab === 'installments' && 'Veresiye Defteri (Elden Taksit)'}
              {activeTab === 'documents' && 'Sipariş ve Fatura Süreçleri'}
              {activeTab === 'dealers' && 'Bayiler ve B2B Yönetimi'}
              {activeTab === 'reports' && 'Raporlama & Kar Analizi'}
              {activeTab === 'staff' && 'Personel Sayfası'}
              {activeTab === 'production' && 'Üretim, İmalat ve Sevkiyat Takibi'}
              {activeTab === 'crm_interactions' && 'Müşteri Görüşme Geçmişi (CRM)'}
              {activeTab === 'performance' && 'Personel Hak Ediş, Performans & Prim Simülasyonu'}
            </h1>
            <p className="text-xs md:text-sm text-[#8B8378] mt-1">
              {activeTab === 'dashboard' && 'Mobilya üretim, sipariş ve stok durumlarına genel bakış.'}
              {activeTab === 'products' && 'Mobilyalara özel varyant, ölçü ve gerçek zamanlı kritik stok takibi.'}
              {activeTab === 'customers' && 'B2B and B2C müşteri kartları, işlem geçmişleri ve cari bakiye durumları.'}
              {activeTab === 'cari' && 'Müşteri ödemeleri, tahsilatlar, borç/alacak takipleri ve cari ekstreler.'}
              {activeTab === 'installments' && 'Elden taksitle ödeme yapan müşterilerin taksit planları, vade ve tahsilat takibi.'}
              {activeTab === 'documents' && 'Teklif hazırlama, üretime sipariş geçme, faturalandırma ve Tevkifat/KDV desteği.'}
              {activeTab === 'dealers' && 'Bayi unvanları, anlaşmalı iskonto oranları, teminat limitleri ve cari hesap durumları.'}
              {activeTab === 'reports' && 'Günlük, haftalık, aylık periyotlarda brüt karlar, tahsilat, ciro ve KDV raporları.'}
              {activeTab === 'staff' && 'Personel yetkileri, departmanlar, maaşlar ve çalışma durumları.'}
              {activeTab === 'production' && 'Atölyeye geçilen siparişlerin durumlarını yönetin, ustaları atayın ve sevkiyat tarihlerini planlayın.'}
              {activeTab === 'crm_interactions' && 'Müşterilerinizle yapılan tüm telefon görüşmeleri, fiyat teklifi revizyon istekleri ve takip hatırlatıcıları.'}
              {activeTab === 'performance' && 'Satış ekibi ciroları, prim oranları ve imalat personeli iş bitirme verimlilik oranları.'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={fetchData} 
              disabled={loading}
              className="p-2.5 bg-white border border-[#E6E0D5] rounded-xl hover:bg-[#FDFCFB] text-[#3E362E] transition-all"
              title="Yenile"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#D4A373]' : ''}`} />
            </button>
            <div className="bg-white px-4 py-2 rounded-xl text-xs font-medium border border-[#E6E0D5] flex items-center gap-2 text-[#3E362E]">
              <span className={`w-2.5 h-2.5 rounded-full animate-pulse ${usingMockData ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
              {usingMockData ? 'Demo Veri Modu Aktif' : 'Bulut Sunucu Bağlantısı Aktif'}
            </div>
          </div>
        </header>

        {errorMsg && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-xl flex items-center gap-3 no-print">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
            <p className="text-sm">{errorMsg}</p>
          </div>
        )}

        {/* -------------------- VIEWING DETAILED DOCUMENT / PRINT VIEW -------------------- */}
        {viewingDoc ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between no-print bg-white p-4 rounded-xl border border-[#E6E0D5]">
              <button 
                onClick={() => setViewingDoc(null)}
                className="px-4 py-2 text-sm font-medium text-[#3E362E] hover:bg-[#F5F2ED] rounded-lg border border-[#E6E0D5] flex items-center gap-2"
              >
                ← Belgelere Geri Dön
              </button>
              <div className="flex items-center gap-2">
                {viewingDoc.type === 'OFFER' && viewingDoc.status === 'OFFER_PENDING' && (
                  <>
                    <button 
                      onClick={() => handleConvertOffer(viewingDoc.id, 'ORDER')}
                      className="px-4 py-2 text-sm font-medium bg-[#3E362E] hover:bg-[#52483E] text-white rounded-lg flex items-center gap-1"
                    >
                      Siparişe Dönüştür (Üretime Geç)
                    </button>
                    <button 
                      onClick={() => handleConvertOffer(viewingDoc.id, 'INVOICE')}
                      className="px-4 py-2 text-sm font-medium bg-[#D4A373] hover:bg-[#c29363] text-white rounded-lg flex items-center gap-1"
                    >
                      Doğrudan Fatura Kes
                    </button>
                    <button 
                      onClick={() => handleUpdateDocStatus(viewingDoc.id, 'OFFER_REJECTED')}
                      className="px-4 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 rounded-lg"
                    >
                      Reddedildi İşaretle
                    </button>
                  </>
                )}

                {viewingDoc.type === 'ORDER' && (
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-[#8B8378] mr-2">Durumu Değiştir:</span>
                    {(['PRODUCTION', 'WAREHOUSE', 'READY_DELIVERY', 'DELIVERED'] as OrderStatus[]).map(st => (
                      <button
                        key={st}
                        onClick={() => handleUpdateDocStatus(viewingDoc.id, st)}
                        className={`px-3 py-1 text-xs font-semibold rounded-lg border ${
                          viewingDoc.status === st 
                            ? 'bg-[#3E362E] text-white' 
                            : 'bg-white text-[#3E362E] border-[#E6E0D5] hover:bg-[#FDFCFB]'
                        }`}
                      >
                        {st === 'PRODUCTION' && 'Üretimde'}
                        {st === 'WAREHOUSE' && 'Depoda'}
                        {st === 'READY_DELIVERY' && 'Teslimata Hazır'}
                        {st === 'DELIVERED' && 'Teslim Edildi'}
                      </button>
                    ))}
                  </div>
                )}

                {viewingDoc.type === 'INVOICE' && viewingDoc.status === 'PENDING' && (
                  <button 
                    onClick={() => handleUpdateDocStatus(viewingDoc.id, 'PAID')}
                    className="px-4 py-2 text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg"
                  >
                    Tahsilat Tamamlandı (Faturayı Kapat)
                  </button>
                )}

                <button 
                  onClick={() => window.print()}
                  className="px-4 py-2 text-sm font-medium bg-[#D4A373] text-white hover:bg-[#c29363] rounded-lg flex items-center gap-2"
                >
                  <Printer className="w-4 h-4" />
                  Yazdır / PDF Kaydet
                </button>

                <button 
                  onClick={() => handleDeleteDocument(viewingDoc.id)}
                  className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg border border-rose-200"
                  title="Belgeyi İptal Et ve Sil"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* A4 PRINTABLE INVOICE / ORDER FORM */}
            <div className="bg-white rounded-[2rem] border border-[#E6E0D5] p-8 md:p-12 shadow-sm max-w-4xl mx-auto print-card">
              
              {/* Header section */}
              <div className="flex justify-between items-start border-b border-[#F5F2ED] pb-8 mb-8">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-7 h-7 bg-[#3E362E] rounded-lg flex items-center justify-center text-white font-bold text-sm">M</div>
                    <span className="text-xl font-bold text-[#3E362E]">Mobilya Tasarım Ltd. Şti.</span>
                  </div>
                  <p className="text-xs text-[#8B8378] max-w-xs leading-relaxed">
                    Masko Mobilya Kenti 4B Blok No: 12<br />
                    Başakşehir / İstanbul<br />
                    Telefon: 0212 600 0000 | destek@mobilyacrm.com<br />
                    İkitelli Vergi Dairesi - 1234567890
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-xs uppercase tracking-widest font-bold text-[#D4A373] block">
                    {viewingDoc.type === 'OFFER' && 'FİYAT TEKLİFİ'}
                    {viewingDoc.type === 'ORDER' && 'ÜRETİM VE SİPARİŞ FORMU'}
                    {viewingDoc.type === 'INVOICE' && 'SATIŞ FATURASI'}
                  </span>
                  <h2 className="text-2xl font-mono font-bold text-[#3E362E] mt-1">{viewingDoc.documentNo}</h2>
                  <div className="mt-4 text-xs text-[#8B8378] space-y-1">
                    <p><span className="font-semibold text-[#3E362E]">Düzenleme Tarihi:</span> {viewingDoc.date}</p>
                    {viewingDoc.dueDate && (
                      <p><span className="font-semibold text-[#3E362E]">Vade / Teslim Tarihi:</span> {viewingDoc.dueDate}</p>
                    )}
                    <p>
                      <span className="font-semibold text-[#3E362E]">Durum:</span>{' '}
                      {viewingDoc.type === 'OFFER' && viewingDoc.status}
                      {viewingDoc.type === 'ORDER' && viewingDoc.status}
                      {viewingDoc.type === 'INVOICE' && viewingDoc.status}
                    </p>
                  </div>
                </div>
              </div>

              {/* Client Info / Address */}
              <div className="grid grid-cols-2 gap-8 mb-8 bg-[#FDFCFB] p-6 rounded-2xl border border-[#E6E0D5]">
                <div>
                  <h4 className="text-xs uppercase font-bold text-[#8B8378] tracking-wider mb-2">ALICI / MÜŞTERİ</h4>
                  {(() => {
                    const cust = customers.find(c => c.id === viewingDoc.customerId);
                    if (!cust) return <p className="text-sm">Bilinmeyen Müşteri</p>;
                    return (
                      <div className="text-sm space-y-1.5 text-[#3E362E]">
                        <p className="font-bold">{cust.name}</p>
                        <p className="text-xs leading-relaxed text-[#8B8378]">{cust.address}</p>
                        <p className="text-xs"><span className="font-semibold">Telefon:</span> {cust.phone}</p>
                        <p className="text-xs"><span className="font-semibold">E-posta:</span> {cust.email}</p>
                        {cust.type === 'B2B' && (
                          <p className="text-xs"><span className="font-semibold">Vergi Dairesi / No:</span> {cust.taxOffice} - {cust.taxNo}</p>
                        )}
                        {cust.type === 'B2C' && cust.taxNo && (
                          <p className="text-xs"><span className="font-semibold">T.C. Kimlik No:</span> {cust.taxNo}</p>
                        )}
                      </div>
                    );
                  })()}
                </div>

                <div>
                  <h4 className="text-xs uppercase font-bold text-[#8B8378] tracking-wider mb-2">AÇIKLAMA VE NOTLAR</h4>
                  <p className="text-xs text-[#3E362E] whitespace-pre-wrap leading-relaxed italic bg-white p-3 rounded-lg border border-[#E6E0D5]/50 h-full">
                    {viewingDoc.notes || 'Herhangi bir özel açıklama bulunmuyor.'}
                  </p>
                </div>
              </div>

              {/* Items Table */}
              <div className="mb-8">
                <table className="w-full text-left">
                  <thead className="bg-[#3E362E] text-white text-xs uppercase tracking-wider font-bold">
                    <tr>
                      <th className="py-3 px-4 rounded-l-lg">STOK KODU / ÜRÜN ADI</th>
                      <th className="py-3 px-4">ÖZELLİKLER & VARYANTLAR</th>
                      <th className="py-3 px-4 text-center">MİKTAR</th>
                      <th className="py-3 px-4 text-right">BİRİM FİYAT</th>
                      <th className="py-3 px-4 text-center">İSK.</th>
                      <th className="py-3 px-4 text-center">KDV</th>
                      <th className="py-3 px-4 text-right rounded-r-lg">TOPLAM TUTAR</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm text-[#3E362E] divide-y divide-[#F5F2ED]">
                    {viewingDoc.items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="py-4 px-4 font-medium">
                          <span className="text-xs font-mono text-[#8B8378] block">{item.sku}</span>
                          {item.name}
                        </td>
                        <td className="py-4 px-4 text-xs text-[#8B8378]">
                          {item.variantText}
                        </td>
                        <td className="py-4 px-4 text-center font-bold">
                          {item.quantity} Adet
                        </td>
                        <td className="py-4 px-4 text-right">
                          {formatCurrency(item.price)}
                        </td>
                        <td className="py-4 px-4 text-center text-xs">
                          {item.discountRate > 0 ? `%${item.discountRate}` : '-'}
                        </td>
                        <td className="py-4 px-4 text-center text-xs">
                          %{item.kdvRate}
                        </td>
                        <td className="py-4 px-4 text-right font-bold text-[#3E362E]">
                          {formatCurrency(item.totalPrice)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Subtotals & Calculations */}
              <div className="flex justify-end">
                <div className="w-80 bg-[#FDFCFB] p-6 rounded-2xl border border-[#E6E0D5] space-y-3">
                  <div className="flex justify-between text-xs text-[#8B8378]">
                    <span>Ara Toplam (KDV Hariç):</span>
                    <span className="font-semibold text-[#3E362E]">{formatCurrency(viewingDoc.subtotal + viewingDoc.discountTotal)}</span>
                  </div>
                  {viewingDoc.discountTotal > 0 && (
                    <div className="flex justify-between text-xs text-rose-600">
                      <span>Toplam İskonto:</span>
                      <span className="font-semibold">-{formatCurrency(viewingDoc.discountTotal)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-xs text-[#8B8378]">
                    <span>KDV Matrahı:</span>
                    <span className="font-semibold text-[#3E362E]">{formatCurrency(viewingDoc.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-[#8B8378]">
                    <span>Hesaplanan KDV:</span>
                    <span className="font-semibold text-[#3E362E]">{formatCurrency(viewingDoc.kdvTotal)}</span>
                  </div>

                  {viewingDoc.withholdingRate && viewingDoc.withholdingRate > 0 && (
                    <div className="flex justify-between text-xs text-amber-700 bg-amber-50 p-2 rounded-lg">
                      <span>KDV Tevkifatı ({viewingDoc.withholdingRate}/10):</span>
                      <span className="font-semibold">-{formatCurrency(viewingDoc.withholdingAmount || 0)}</span>
                    </div>
                  )}

                  <hr className="border-[#E6E0D5] my-2" />

                  <div className="flex justify-between text-base font-bold text-[#3E362E]">
                    <span>GENEL TOPLAM:</span>
                    <span className="text-lg text-[#D4A373]">{formatCurrency(viewingDoc.grandTotal)}</span>
                  </div>
                </div>
              </div>

              {/* Legal Signatures block */}
              <div className="mt-16 pt-8 border-t border-[#F5F2ED] grid grid-cols-2 gap-12 text-center text-xs text-[#8B8378]">
                <div>
                  <p className="font-semibold mb-8 text-[#3E362E]">Müşteri İmza / Kaşe</p>
                  <div className="border-b border-[#E6E0D5] w-48 mx-auto h-12"></div>
                  <p className="mt-2 text-[10px]">Yukarıdaki ürünleri eksiksiz teslim aldım.</p>
                </div>
                <div>
                  <p className="font-semibold mb-8 text-[#3E362E]">Teslim Eden Firma İmza</p>
                  <div className="border-b border-[#E6E0D5] w-48 mx-auto h-12"></div>
                  <p className="mt-2 text-[10px]">Mobilya Tasarım Sanayi ve Ticaret A.Ş.</p>
                </div>
              </div>

            </div>
          </div>
        ) : (
          <>
            {/* -------------------- TAB 1: DASHBOARD -------------------- */}
            {activeTab === 'dashboard' && stats && (
              <div className="space-y-6">
                
                {/* Stats Bento Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  <div className="bg-white p-6 rounded-[2rem] border border-[#E6E0D5] shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
                    <p className="text-[#8B8378] text-xs font-bold uppercase tracking-wider">Bugün Toplam Satış</p>
                    <h2 className="text-2xl lg:text-3xl font-bold mt-1.5 text-[#3E362E] font-mono">{formatCurrency(stats.dailySales)}</h2>
                    <div className="flex items-center gap-1.5 text-emerald-600 text-xs mt-3 font-semibold">
                      <TrendingUp className="w-4.5 h-4.5" />
                      <span>Sipariş & Faturalardan anlık</span>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-[2rem] border border-[#E6E0D5] shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
                    <p className="text-[#8B8378] text-xs font-bold uppercase tracking-wider">Aylık Toplam Satış</p>
                    <h2 className="text-2xl lg:text-3xl font-bold mt-1.5 text-[#3E362E] font-mono">{formatCurrency(stats.monthlySales)}</h2>
                    <div className="flex items-center gap-1.5 text-emerald-600 text-xs mt-3 font-semibold">
                      <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500" />
                      <span>Hedefe %82 ulaşıldı</span>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-[2rem] border border-[#E6E0D5] shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
                    <p className="text-[#8B8378] text-xs font-bold uppercase tracking-wider">Toplam Cari Alacaklar</p>
                    <h2 className="text-2xl lg:text-3xl font-bold mt-1.5 text-[#3E362E] font-mono">{formatCurrency(stats.pendingCollections)}</h2>
                    <div className="flex items-center gap-1.5 text-amber-600 text-xs mt-3 font-semibold">
                      <AlertTriangle className="w-4.5 h-4.5" />
                      <span>Aktif vadeli alacak toplamı</span>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-[2rem] border border-[#E6E0D5] shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
                    <p className="text-[#8B8378] text-xs font-bold uppercase tracking-wider">Kritik Stok Uyarıları</p>
                    <h2 className={`text-2xl lg:text-3xl font-bold mt-1.5 font-mono ${stats.criticalStockProducts.length > 0 ? 'text-amber-600' : 'text-[#3E362E]'}`}>
                      {stats.criticalStockProducts.length} Ürün
                    </h2>
                    <div className="flex items-center gap-1.5 text-xs mt-3 font-semibold">
                      {stats.criticalStockProducts.length > 0 ? (
                        <span className="text-amber-600 flex items-center gap-1"><AlertTriangle className="w-4 h-4 animate-bounce" /> Acil tedarik/üretim gerekli</span>
                      ) : (
                        <span className="text-[#8B8378]">Tüm stoklar güvenli seviyede</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Main Content Layout for Dashboard */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Sales History Trends Bar Chart */}
                  <div className="lg:col-span-2 bg-white rounded-[2rem] border border-[#E6E0D5] p-6 shadow-sm flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                      <div>
                        <h3 className="text-lg font-bold text-[#3E362E]">Son 7 Günlük Satış Hacmi</h3>
                        <p className="text-xs text-[#8B8378]">Gün bazında toplam sipariş ve fatura tutarları</p>
                      </div>
                      <span className="bg-[#D4A373]/10 text-[#D4A373] px-3 py-1 rounded-full text-xs font-semibold font-mono">Haftalık Trend</span>
                    </div>

                    <div className="flex-1 min-h-[220px] flex items-end justify-between gap-2.5 pt-4">
                      {stats.salesHistory.map((day, idx) => {
                        // Find max sales to scale chart heights proportionally
                        const maxSales = Math.max(...stats.salesHistory.map(h => h.amount), 5000);
                        const pct = Math.min(100, (day.amount / maxSales) * 100);

                        return (
                          <div key={idx} className="flex-1 flex flex-col items-center group h-full justify-end">
                            <div className="text-[10px] font-mono font-bold text-[#8B8378] mb-2 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap bg-[#3E362E] text-white px-1.5 py-0.5 rounded">
                              {formatCurrency(day.amount)}
                            </div>
                            <div 
                              style={{ height: `${pct || 4}%` }} 
                              className="w-full bg-[#EAE2B7] group-hover:bg-[#D4A373] rounded-t-lg transition-all duration-300 relative cursor-pointer"
                            >
                              {pct > 15 && (
                                <span className="absolute inset-x-0 bottom-2 text-[9px] text-center text-[#3E362E] font-bold rotate-90 origin-center">
                                  {Math.round(day.amount / 1000)}k
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] font-semibold text-[#8B8378] mt-2 block font-mono">
                              {day.date}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Top Selling & Critical Stocks */}
                  <div className="bg-white rounded-[2rem] border border-[#E6E0D5] p-6 shadow-sm flex flex-col justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-[#3E362E] mb-1">En Çok Satan Ürünler</h3>
                      <p className="text-xs text-[#8B8378] mb-4">Sipariş miktarı baz alınarak listelenmiştir.</p>
                      
                      <div className="space-y-4">
                        {stats.topSellingProducts.length > 0 ? (
                          stats.topSellingProducts.map((p, index) => (
                            <div key={index} className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="w-7 h-7 bg-[#F5F2ED] rounded-lg border border-[#E6E0D5] flex items-center justify-center font-bold text-xs text-[#D4A373]">
                                  {index + 1}
                                </div>
                                <div>
                                  <p className="text-sm font-semibold text-[#3E362E] truncate w-40">{p.name}</p>
                                  <span className="text-[10px] text-[#8B8378] block">{p.quantity} Adet Satıldı</span>
                                </div>
                              </div>
                              <span className="text-sm font-bold text-[#D4A373] font-mono">{formatCurrency(p.revenue)}</span>
                            </div>
                          ))
                        ) : (
                          <p className="text-xs text-[#8B8378] italic">Henüz satış yapılmamış.</p>
                        )}
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#F5F2ED]">
                      <h4 className="text-xs font-bold text-[#8B8378] uppercase mb-3">Hızlı İşlemler</h4>
                      <div className="grid grid-cols-2 gap-2">
                        <button 
                          onClick={() => { setDocFormType('OFFER'); setIsDocModalOpen(true); }}
                          className="p-3 bg-[#FDFCFB] border border-[#E6E0D5] rounded-xl text-xs font-medium text-[#3E362E] hover:bg-[#F5F2ED] flex items-center justify-center gap-1.5 transition-all"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Yeni Teklif
                        </button>
                        <button 
                          onClick={() => { setDocFormType('INVOICE'); setIsDocModalOpen(true); }}
                          className="p-3 bg-[#FDFCFB] border border-[#E6E0D5] rounded-xl text-xs font-medium text-[#3E362E] hover:bg-[#F5F2ED] flex items-center justify-center gap-1.5 transition-all"
                        >
                          <Calculator className="w-3.5 h-3.5" />
                          Fatura Kes
                        </button>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Recent documents of CRM */}
                <div className="bg-white rounded-[2rem] border border-[#E6E0D5] p-6 shadow-sm">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-[#3E362E]">Son Belgeler (Teklif, Sipariş, Fatura)</h3>
                      <p className="text-xs text-[#8B8378]">CRM ve satış işlemlerinin anlık akışı</p>
                    </div>
                    <button 
                      onClick={() => setActiveTab('documents')} 
                      className="text-[#D4A373] text-xs font-bold hover:underline flex items-center gap-1"
                    >
                      Tüm Belgeleri Gör <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="text-xs text-[#8B8378] uppercase font-bold border-b border-[#F5F2ED]">
                        <tr>
                          <th className="py-3 px-2">Belge No</th>
                          <th className="py-3 px-2">Tür</th>
                          <th className="py-3 px-2">Müşteri</th>
                          <th className="py-3 px-2">Düzenleme Tarihi</th>
                          <th className="py-3 px-2">Durum / Aşama</th>
                          <th className="py-3 px-2 text-right">Tutar</th>
                          <th className="py-3 px-2 text-center">İşlem</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm text-[#3E362E]">
                        {stats.recentDocuments.map((doc, idx) => {
                          const cust = customers.find(c => c.id === doc.customerId);
                          return (
                            <tr key={idx} className="border-b border-[#F5F2ED] last:border-0 hover:bg-[#FDFCFB]">
                              <td className="py-3 px-2 font-bold font-mono text-xs">{doc.documentNo}</td>
                              <td className="py-3 px-2">
                                {doc.type === 'OFFER' && <span className="text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded text-xs">Teklif</span>}
                                {doc.type === 'ORDER' && <span className="text-indigo-700 font-semibold bg-indigo-50 px-2 py-0.5 rounded text-xs">Sipariş</span>}
                                {doc.type === 'INVOICE' && <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded text-xs">Fatura</span>}
                              </td>
                              <td className="py-3 px-2 truncate max-w-xs">{cust?.name || 'Müşteri bulunamadı'}</td>
                              <td className="py-3 px-2 text-xs font-mono">{doc.date}</td>
                              <td className="py-3 px-2">
                                {doc.type === 'OFFER' && getOfferStatusBadge(doc.status)}
                                {doc.type === 'ORDER' && getOrderStatusBadge(doc.status)}
                                {doc.type === 'INVOICE' && getInvoiceStatusBadge(doc.status)}
                              </td>
                              <td className="py-3 px-2 text-right font-bold font-mono">{formatCurrency(doc.grandTotal)}</td>
                              <td className="py-3 px-2 text-center">
                                <button 
                                  onClick={() => setViewingDoc(doc)}
                                  className="text-[#D4A373] hover:underline flex items-center gap-1 text-xs justify-center mx-auto"
                                >
                                  <Eye className="w-3.5 h-3.5" /> Görüntüle
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* -------------------- TAB 2: PRODUCTS -------------------- */}
            {activeTab === 'products' && (
              <div className="space-y-6">
                
                {/* Search, Variant Filter and Product Add Button */}
                <div className="bg-white p-5 rounded-[2rem] border border-[#E6E0D5] flex flex-col md:flex-row gap-4 justify-between items-center shadow-sm">
                  <div className="relative w-full md:w-96">
                    <Search className="w-4 h-4 text-[#8B8378] absolute left-3.5 top-3.5" />
                    <input 
                      type="text" 
                      placeholder="Stok adı, varyant veya SKU kodu ara..."
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E6E0D5] bg-[#FDFCFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#D4A373] text-[#2D2A26]"
                    />
                  </div>

                  <div className="flex gap-3 w-full md:w-auto">
                    <button
                      onClick={() => {
                        setEditingProduct(null);
                        setProductForm({
                          sku: '',
                          barcode: '',
                          name: '',
                          category: 'Oturma Odası',
                          basePrice: 0,
                          salesPrice: 0,
                          stock: 0,
                          criticalStock: 5,
                          fabricColor: '',
                          woodType: '',
                          footType: '',
                          dimensions: ''
                        });
                        setIsProductModalOpen(true);
                      }}
                      className="w-full md:w-auto px-5 py-2.5 bg-[#3E362E] hover:bg-[#52483E] text-[#F5F2ED] text-sm font-semibold rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all"
                    >
                      <Plus className="w-4 h-4" /> Yeni Ürün / Varyant Ekle
                    </button>
                  </div>
                </div>

                {/* Products Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products
                    .filter(p => {
                      const s = productSearch.toLowerCase();
                      return p.name.toLowerCase().includes(s) || 
                        p.sku.toLowerCase().includes(s) || 
                        p.category.toLowerCase().includes(s) ||
                        (p.variants.fabricColor?.toLowerCase() || '').includes(s) ||
                        (p.variants.woodType?.toLowerCase() || '').includes(s);
                    })
                    .map((prod) => {
                      const isCritical = prod.stock <= prod.criticalStock;
                      return (
                        <div key={prod.id} className="bg-white rounded-[2rem] border border-[#E6E0D5] p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
                          <div>
                            {/* Card Header */}
                            <div className="flex justify-between items-start mb-4">
                              <div>
                                <span className="bg-[#F5F2ED] text-[#8B8378] text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                                  {prod.category}
                                </span>
                                <span className="text-xs font-mono text-[#8B8378] block mt-1.5">{prod.sku}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button 
                                  onClick={() => openProductEdit(prod)}
                                  className="p-1.5 hover:bg-[#F5F2ED] rounded-lg text-[#D4A373] transition-all"
                                  title="Düzenle"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button 
                                  onClick={() => handleDeleteProduct(prod.id)}
                                  className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-600 transition-all"
                                  title="Sil"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            {/* Title & Price */}
                            <h3 className="text-lg font-bold text-[#3E362E]">{prod.name}</h3>
                            <p className="text-2xl font-black text-[#D4A373] font-mono mt-1">{formatCurrency(prod.salesPrice)}</p>

                            {/* Variants Specification Pills */}
                            <div className="my-4 bg-[#FDFCFB] p-3 rounded-2xl border border-[#E6E0D5] text-xs space-y-1.5">
                              {prod.variants.fabricColor && (
                                <p><span className="text-[#8B8378] font-semibold">Kumaş:</span> {prod.variants.fabricColor}</p>
                              )}
                              {prod.variants.woodType && (
                                <p><span className="text-[#8B8378] font-semibold">İskelet / Ahşap:</span> {prod.variants.woodType}</p>
                              )}
                              {prod.variants.footType && (
                                <p><span className="text-[#8B8378] font-semibold">Ayak Tipi:</span> {prod.variants.footType}</p>
                              )}
                              {prod.variants.dimensions && (
                                <p><span className="text-[#8B8378] font-semibold">Ölçüler:</span> {prod.variants.dimensions}</p>
                              )}
                              {!prod.variants.fabricColor && !prod.variants.woodType && !prod.variants.footType && !prod.variants.dimensions && (
                                <p className="text-[#8B8378] italic text-center py-1">Standart varyantsız ürün</p>
                              )}
                            </div>
                          </div>

                          {/* Stock Status Bar */}
                          <div className="border-t border-[#F5F2ED] pt-4 mt-2">
                            <div className="flex justify-between items-center text-xs mb-1.5">
                              <span className="font-semibold text-[#8B8378]">Mevcut Stok Durumu:</span>
                              <span className={`font-bold font-mono ${isCritical ? 'text-red-600' : 'text-emerald-700'}`}>
                                {prod.stock} Adet
                              </span>
                            </div>
                            <div className="w-full bg-[#F5F2ED] h-2 rounded-full overflow-hidden">
                              <div 
                                style={{ width: `${Math.min(100, (prod.stock / 20) * 100)}%` }} 
                                className={`h-full rounded-full ${isCritical ? 'bg-red-500' : 'bg-[#3E362E]'}`}
                              ></div>
                            </div>
                            
                            {isCritical && (
                              <div className="mt-2.5 p-2 bg-amber-50 rounded-xl border border-amber-200/50 flex items-center gap-1.5 text-[11px] text-amber-700 font-medium">
                                <AlertTriangle className="w-3.5 h-3.5 animate-pulse" />
                                <span>Kritik stok uyarısı! (Minimum: {prod.criticalStock})</span>
                              </div>
                            )}
                          </div>

                        </div>
                      );
                    })}
                </div>

              </div>
            )}

            {/* -------------------- TAB 3: CUSTOMERS (CRM) -------------------- */}
            {activeTab === 'customers' && (
              <div className="space-y-6">
                
                {/* Search CRM & Customer add button */}
                <div className="bg-white p-5 rounded-[2rem] border border-[#E6E0D5] flex flex-col md:flex-row gap-4 justify-between items-center shadow-sm">
                  <div className="relative w-full md:w-96">
                    <Search className="w-4 h-4 text-[#8B8378] absolute left-3.5 top-3.5" />
                    <input 
                      type="text" 
                      placeholder="Müşteri adı, unvan, telefon veya vergi no ara..."
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E6E0D5] bg-[#FDFCFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#D4A373] text-[#2D2A26]"
                    />
                  </div>

                  <button
                    onClick={() => {
                      setEditingCustomer(null);
                      setCustomerForm({
                        type: 'B2C',
                        name: '',
                        phone: '',
                        email: '',
                        address: '',
                        taxOffice: '',
                        taxNo: ''
                      });
                      setIsCustomerModalOpen(true);
                    }}
                    className="w-full md:w-auto px-5 py-2.5 bg-[#3E362E] hover:bg-[#52483E] text-white text-sm font-semibold rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all"
                  >
                    <Plus className="w-4 h-4" /> Yeni Müşteri Kartı Ekle
                  </button>
                </div>

                {/* Customer List Card Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {customers
                    .filter(c => {
                      const s = customerSearch.toLowerCase();
                      return c.name.toLowerCase().includes(s) || 
                        c.phone.includes(s) || 
                        c.email.toLowerCase().includes(s) ||
                        (c.taxNo || '').includes(s);
                    })
                    .map((cust) => {
                      const balance = getCustomerBalance(cust.id);
                      return (
                        <div key={cust.id} className="bg-white rounded-[2rem] border border-[#E6E0D5] p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
                          <div>
                            {/* Card Header */}
                            <div className="flex justify-between items-start mb-3">
                              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                cust.type === 'B2B' ? 'bg-[#3E362E]/10 text-[#3E362E]' : 'bg-[#D4A373]/10 text-[#D4A373]'
                              }`}>
                                {cust.type === 'B2B' ? 'Kurumsal B2B' : 'Bireysel B2C'}
                              </span>

                              <div className="flex items-center gap-1">
                                <button 
                                  onClick={() => openCustomerEdit(cust)}
                                  className="p-1.5 hover:bg-[#F5F2ED] rounded-lg text-[#D4A373]"
                                  title="Kartı Düzenle"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button 
                                  onClick={() => handleDeleteCustomer(cust.id)}
                                  className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-600"
                                  title="Müşteri Kartını Sil"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            <h3 className="text-lg font-bold text-[#3E362E] mb-2">{cust.name}</h3>

                            {/* Customer Contact Details */}
                            <div className="space-y-1.5 text-xs text-[#8B8378] my-3">
                              <p className="flex items-center gap-2">
                                <Phone className="w-3.5 h-3.5 text-[#D4A373]" /> {cust.phone}
                              </p>
                              <p className="flex items-center gap-2">
                                <Mail className="w-3.5 h-3.5 text-[#D4A373]" /> {cust.email}
                              </p>
                              <p className="flex items-center gap-2">
                                <MapPin className="w-3.5 h-3.5 text-[#D4A373]" /> {cust.address}
                              </p>
                              {cust.type === 'B2B' && (
                                <p className="flex items-center gap-2 text-[11px] font-mono text-[#3E362E]">
                                  <Building className="w-3.5 h-3.5 text-[#D4A373]" /> 
                                  <span>{cust.taxOffice} - {cust.taxNo}</span>
                                </p>
                              )}
                              {cust.type === 'B2C' && cust.taxNo && (
                                <p className="flex items-center gap-2 text-[11px] font-mono text-[#3E362E]">
                                  <User className="w-3.5 h-3.5 text-[#D4A373]" /> 
                                  <span>T.C. No: {cust.taxNo}</span>
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Balance Box */}
                          <div className="border-t border-[#F5F2ED] pt-4 mt-4 flex items-center justify-between">
                            <div>
                              <span className="text-[11px] font-bold text-[#8B8378] uppercase tracking-wider block">Cari Hesap Durumu</span>
                              {balance === 0 ? (
                                <span className="text-xs font-semibold text-emerald-700">Dengeli / Borçsuz</span>
                              ) : balance > 0 ? (
                                <span className="text-xs font-semibold text-amber-700">Bize Borçlu</span>
                              ) : (
                                <span className="text-xs font-semibold text-indigo-700">Bizden Alacaklı</span>
                              )}
                            </div>
                            <div className="text-right">
                              <span className={`text-lg font-mono font-bold ${
                                balance === 0 ? 'text-[#3E362E]' : balance > 0 ? 'text-amber-700' : 'text-indigo-700'
                              }`}>
                                {formatCurrency(Math.abs(balance))}
                              </span>
                            </div>
                          </div>

                        </div>
                      );
                    })}
                </div>

              </div>
            )}

            {/* -------------------- TAB 4: CARI & FINANS -------------------- */}
            {activeTab === 'cari' && (
              <div className="space-y-6">
                
                {/* Financial overview bento row & quick transaction input */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Ledger Form Capsule */}
                  <div className="bg-white rounded-[2rem] border border-[#E6E0D5] p-6 shadow-sm">
                    <h3 className="text-base font-bold text-[#3E362E] mb-1">Yeni Finansal Hareket / Tahsilat</h3>
                    <p className="text-xs text-[#8B8378] mb-4">Cari hesaplara elden ödeme veya tahsilat girişi.</p>

                    <form onSubmit={handleSaveTransaction} className="space-y-4">
                      <div>
                        <label className="text-xs font-bold text-[#8B8378] block mb-1">Müşteri / Cari Kart</label>
                        <select
                          value={txForm.customerId}
                          onChange={(e) => setTxForm({ ...txForm, customerId: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] text-sm focus:outline-none focus:ring-1 focus:ring-[#D4A373]"
                          required
                        >
                          <option value="">-- Müşteri Seçiniz --</option>
                          {customers.map(c => (
                            <option key={c.id} value={c.id}>{c.name} ({c.type})</option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-bold text-[#8B8378] block mb-1">İşlem Türü</label>
                          <select
                            value={txForm.type}
                            onChange={(e) => setTxForm({ ...txForm, type: e.target.value as TransactionType })}
                            className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] text-sm focus:outline-none focus:ring-1 focus:ring-[#D4A373]"
                          >
                            <option value="COLLECTION">Tahsilat Alındı</option>
                            <option value="DEBT">Borç Girişi (Ek Borçlandır)</option>
                            <option value="PAYMENT">Ödeme Yapıldı (Tedarikçi vb)</option>
                            <option value="CREDIT">Alacaklandır (İade vb)</option>
                          </select>
                        </div>

                        <div>
                          <label className="text-xs font-bold text-[#8B8378] block mb-1">Ödeme Yöntemi</label>
                          <select
                            value={txForm.paymentMethod}
                            onChange={(e) => setTxForm({ ...txForm, paymentMethod: e.target.value as PaymentMethod })}
                            disabled={!['COLLECTION', 'PAYMENT'].includes(txForm.type)}
                            className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] text-sm focus:outline-none focus:ring-1 focus:ring-[#D4A373] disabled:opacity-50"
                          >
                            <option value="CASH">Nakit Ödeme</option>
                            <option value="CARD">Kredi Kartı / POS</option>
                            <option value="TRANSFER">Havale / EFT</option>
                            <option value="BOND">Senet İşlemi</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-bold text-[#8B8378] block mb-1">İşlem Tutarı (TL)</label>
                          <input
                            type="number"
                            placeholder="0.00"
                            value={txForm.amount || ''}
                            onChange={(e) => setTxForm({ ...txForm, amount: Number(e.target.value) })}
                            className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] text-sm focus:outline-none focus:ring-1 focus:ring-[#D4A373] font-mono font-bold"
                            required
                          />
                        </div>

                        <div>
                          <label className="text-xs font-bold text-[#8B8378] block mb-1">Vade Tarihi (Opsiyonel)</label>
                          <input
                            type="date"
                            value={txForm.dueDate}
                            onChange={(e) => setTxForm({ ...txForm, dueDate: e.target.value })}
                            className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] text-sm focus:outline-none focus:ring-1 focus:ring-[#D4A373] font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-[#8B8378] block mb-1">Açıklama</label>
                        <textarea
                          rows={2}
                          placeholder="Örn: Nakit kaparo alımı, çek senet teslimi..."
                          value={txForm.description}
                          onChange={(e) => setTxForm({ ...txForm, description: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] text-sm focus:outline-none focus:ring-1 focus:ring-[#D4A373] text-[#2D2A26]"
                          required
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 bg-[#D4A373] hover:bg-[#c29363] text-white text-sm font-semibold rounded-xl flex items-center justify-center gap-1 shadow-sm transition-all"
                      >
                        <PlusCircle className="w-4 h-4" /> Cari Hareketi Kaydet
                      </button>
                    </form>
                  </div>

                  {/* Financial Transactions Stream List */}
                  <div className="lg:col-span-2 bg-white rounded-[2rem] border border-[#E6E0D5] p-6 shadow-sm flex flex-col justify-between">
                    <div>
                      <h3 className="text-base font-bold text-[#3E362E] mb-1">Finansal Cari Hareket Kayıtları</h3>
                      <p className="text-xs text-[#8B8378] mb-4">Giriş/çıkış yapılan tüm muhasebe kayıt dökümü.</p>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left">
                          <thead className="text-[10px] uppercase tracking-wider font-bold text-[#8B8378] border-b border-[#F5F2ED]">
                            <tr>
                              <th className="py-2">Müşteri / Cari</th>
                              <th className="py-2">İşlem Türü</th>
                              <th className="py-2">Açıklama</th>
                              <th className="py-2 text-right">Tutar</th>
                              <th className="py-2 text-center">İşlem</th>
                            </tr>
                          </thead>
                          <tbody className="text-xs text-[#3E362E] divide-y divide-[#F5F2ED]">
                            {transactions.map((tx) => {
                              const cust = customers.find(c => c.id === tx.customerId);
                              const isAddition = tx.type === 'DEBT' || tx.type === 'PAYMENT';
                              return (
                                <tr key={tx.id} className="hover:bg-[#FDFCFB]">
                                  <td className="py-3 font-semibold">{cust?.name || 'Belirsiz Cari'}</td>
                                  <td className="py-3">
                                    {tx.type === 'COLLECTION' && (
                                      <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[10px] font-bold">
                                        Tahsilat ({tx.paymentMethod})
                                      </span>
                                    )}
                                    {tx.type === 'DEBT' && (
                                      <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded text-[10px] font-bold">
                                        Borçlandırıldı
                                      </span>
                                    )}
                                    {tx.type === 'PAYMENT' && (
                                      <span className="text-[#3E362E] bg-[#3E362E]/10 px-2 py-0.5 rounded text-[10px] font-bold">
                                        Ödeme yapıldı
                                      </span>
                                    )}
                                    {tx.type === 'CREDIT' && (
                                      <span className="text-sky-700 bg-sky-50 px-2 py-0.5 rounded text-[10px] font-bold">
                                        Alacaklandı iade
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-3 max-w-xs truncate text-[#8B8378]">{tx.description}</td>
                                  <td className={`py-3 text-right font-mono font-bold ${isAddition ? 'text-amber-700' : 'text-emerald-700'}`}>
                                    {isAddition ? '+' : '-'}{formatCurrency(tx.amount)}
                                  </td>
                                  <td className="py-3 text-center">
                                    <button
                                      onClick={async () => {
                                        if (confirm('Bu hareketi silmek istediğinize emin misiniz?')) {
                                          await fetch(`/api/transactions/${tx.id}`, { method: 'DELETE' });
                                          fetchData();
                                        }
                                      }}
                                      className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* -------------------- TAB 5: DOCUMENTS -------------------- */}
            {activeTab === 'documents' && (
              <div className="space-y-6">
                
                {/* Search / Filters / Document Add Buttons */}
                <div className="bg-white p-5 rounded-[2rem] border border-[#E6E0D5] flex flex-col md:flex-row gap-4 justify-between items-center shadow-sm">
                  <div className="flex gap-2 w-full md:w-auto overflow-x-auto">
                    {['ALL', 'OFFER', 'ORDER', 'INVOICE'].map(t => (
                      <button
                        key={t}
                        onClick={() => setDocFilterType(t)}
                        className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                          docFilterType === t 
                            ? 'bg-[#3E362E] text-white shadow-sm' 
                            : 'bg-white text-[#3E362E] border border-[#E6E0D5] hover:bg-[#FDFCFB]'
                        }`}
                      >
                        {t === 'ALL' && 'Tüm Belgeler'}
                        {t === 'OFFER' && 'Fiyat Teklifleri'}
                        {t === 'ORDER' && 'Üretim / Siparişler'}
                        {t === 'INVOICE' && 'Faturalar'}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-2 w-full md:w-auto">
                    <button
                      onClick={() => { setDocFormType('OFFER'); setIsDocModalOpen(true); }}
                      className="flex-1 md:flex-none px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Yeni Teklif Hazırla
                    </button>
                    <button
                      onClick={() => { setDocFormType('ORDER'); setIsDocModalOpen(true); }}
                      className="flex-1 md:flex-none px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Sipariş / Üretime Gir
                    </button>
                    <button
                      onClick={() => { setDocFormType('INVOICE'); setIsDocModalOpen(true); }}
                      className="flex-1 md:flex-none px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Satış Faturası Kes
                    </button>
                  </div>
                </div>

                {/* Documents Table List */}
                <div className="bg-white rounded-[2rem] border border-[#E6E0D5] p-6 shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="text-xs uppercase tracking-wider text-[#8B8378] font-bold border-b border-[#F5F2ED]">
                        <tr>
                          <th className="py-3 px-2">KOD</th>
                          <th className="py-3 px-2">TÜR</th>
                          <th className="py-3 px-2">MÜŞTERİ / UNVAN</th>
                          <th className="py-3 px-2">TARİH</th>
                          <th className="py-3 px-2">VADE / TESLİM</th>
                          <th className="py-3 px-2">DURUM / AŞAMA</th>
                          <th className="py-3 px-2 text-right">GENEL TOPLAM</th>
                          <th className="py-3 px-2 text-center">İŞLEMLER</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm text-[#3E362E] divide-y divide-[#F5F2ED]">
                        {documents
                          .filter(d => docFilterType === 'ALL' || d.type === docFilterType)
                          .map((doc) => {
                            const cust = customers.find(c => c.id === doc.customerId);
                            return (
                              <tr key={doc.id} className="hover:bg-[#FDFCFB]">
                                <td className="py-3 px-2 font-bold font-mono text-xs">{doc.documentNo}</td>
                                <td className="py-3 px-2">
                                  {doc.type === 'OFFER' && <span className="text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded text-xs">Teklif</span>}
                                  {doc.type === 'ORDER' && <span className="text-indigo-700 font-semibold bg-indigo-50 px-2 py-0.5 rounded text-xs">Sipariş</span>}
                                  {doc.type === 'INVOICE' && <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded text-xs">Fatura</span>}
                                </td>
                                <td className="py-3 px-2 truncate max-w-xs font-medium">{cust?.name || 'Müşteri Kaydı Yok'}</td>
                                <td className="py-3 px-2 text-xs font-mono">{doc.date}</td>
                                <td className="py-3 px-2 text-xs font-mono">{doc.dueDate || '-'}</td>
                                <td className="py-3 px-2">
                                  {doc.type === 'OFFER' && getOfferStatusBadge(doc.status)}
                                  {doc.type === 'ORDER' && getOrderStatusBadge(doc.status)}
                                  {doc.type === 'INVOICE' && getInvoiceStatusBadge(doc.status)}
                                </td>
                                <td className="py-3 px-2 text-right font-bold font-mono text-[#D4A373]">{formatCurrency(doc.grandTotal)}</td>
                                <td className="py-3 px-2 text-center">
                                  <div className="flex items-center justify-center gap-1.5">
                                    <button 
                                      onClick={() => setViewingDoc(doc)}
                                      className="px-2.5 py-1 text-xs font-semibold bg-[#F5F2ED] text-[#3E362E] hover:bg-[#E6E0D5] rounded-md flex items-center gap-1"
                                    >
                                      <Eye className="w-3 h-3" /> Detaylar / Yazdır
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* -------------------- TAB 6: DEALERS (BAYİLER YÖNETİMİ) -------------------- */}
            {activeTab === 'dealers' && (
              <div className="space-y-6">
                
                {/* Dealer KPI Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white p-5 rounded-[2rem] border border-[#E6E0D5] shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-700 font-bold text-xl">
                      <Building className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-xs text-[#8B8378] block">Toplam Bayi Sayısı</span>
                      <span className="text-xl font-bold text-[#3E362E]">{customers.filter(c => c.isDealer).length} Bayi</span>
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-[2rem] border border-[#E6E0D5] shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 bg-sky-50 rounded-2xl flex items-center justify-center text-sky-700 font-bold text-xl">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-xs text-[#8B8378] block">Bayi Siparişleri</span>
                      <span className="text-xl font-bold text-[#3E362E]">
                        {documents.filter(d => d.type === 'ORDER' && customers.find(c => c.id === d.customerId)?.isDealer).length} Adet
                      </span>
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-[2rem] border border-[#E6E0D5] shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-700 font-bold text-xl">
                      <DollarSign className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-xs text-[#8B8378] block">Toplam Alacak</span>
                      <span className="text-xl font-bold text-[#3E362E]">
                        {formatCurrency(
                          customers
                            .filter(c => c.isDealer)
                            .map(c => getCustomerBalance(c.id))
                            .filter(b => b > 0)
                            .reduce((sum, b) => sum + b, 0)
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-[2rem] border border-[#E6E0D5] shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-700 font-bold text-xl">
                      <Percent className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-xs text-[#8B8378] block">Ort. Bayi İskontosu</span>
                      <span className="text-xl font-bold text-[#3E362E]">
                        %{Math.round(
                          customers.filter(c => c.isDealer).reduce((sum, c) => sum + (c.dealerDiscount || 0), 0) /
                          Math.max(1, customers.filter(c => c.isDealer).length)
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Search & Actions Bar */}
                <div className="bg-white p-5 rounded-[2rem] border border-[#E6E0D5] flex flex-col md:flex-row gap-4 justify-between items-center shadow-sm">
                  <div className="relative w-full md:w-96">
                    <Search className="w-4 h-4 text-[#8B8378] absolute left-3.5 top-3.5" />
                    <input 
                      type="text" 
                      placeholder="Bayi adı, kodu, şehir veya vergi no ara..."
                      value={dealerSearch}
                      onChange={(e) => setDealerSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E6E0D5] bg-[#FDFCFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#D4A373] text-[#2D2A26]"
                    />
                  </div>

                  <button
                    onClick={() => {
                      setEditingDealer(null);
                      setDealerForm({
                        name: '',
                        phone: '',
                        email: '',
                        address: '',
                        taxOffice: '',
                        taxNo: '',
                        dealerCode: `BY-${Math.floor(1000 + Math.random() * 9000)}`,
                        dealerDiscount: 20,
                        city: 'İstanbul',
                        creditLimit: 300000
                      });
                      setIsDealerModalOpen(true);
                    }}
                    className="w-full md:w-auto px-5 py-2.5 bg-[#3E362E] hover:bg-[#52483E] text-white text-sm font-semibold rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all"
                  >
                    <Plus className="w-4 h-4" /> Yeni Bayi Kartı Ekle
                  </button>
                </div>

                {/* Dealers Table Grid */}
                <div className="bg-white rounded-[2rem] border border-[#E6E0D5] p-6 shadow-sm overflow-hidden">
                  <span className="text-sm font-bold text-[#3E362E] block mb-4 uppercase tracking-wider">Kayıtlı Bayiler & Cari Risk Durumları</span>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm border-collapse">
                      <thead>
                        <tr className="border-b border-[#F5F2ED] text-[#8B8378] text-xs uppercase font-bold tracking-wider">
                          <th className="py-3 px-2">Bayi Kodu</th>
                          <th className="py-3 px-2">Bayi Unvanı</th>
                          <th className="py-3 px-2">Bölge/Şehir</th>
                          <th className="py-3 px-2 text-center">İskonto Oranı</th>
                          <th className="py-3 px-2">Teminat / Kredi Limiti</th>
                          <th className="py-3 px-2">Cari Bakiye</th>
                          <th className="py-3 px-2 text-center">İşlemler</th>
                        </tr>
                      </thead>
                      <tbody>
                        {customers
                          .filter(c => {
                            if (!c.isDealer) return false;
                            const s = dealerSearch.toLowerCase();
                            return c.name.toLowerCase().includes(s) || 
                              (c.dealerCode || '').toLowerCase().includes(s) || 
                              (c.city || '').toLowerCase().includes(s) ||
                              c.phone.includes(s);
                          })
                          .map(dealer => {
                            const balance = getCustomerBalance(dealer.id);
                            const limit = dealer.creditLimit || 300000;
                            const utilizationPercent = Math.min(100, Math.max(0, (balance > 0 ? (balance / limit) * 100 : 0)));
                            const isOverLimit = balance > limit;

                            return (
                              <tr key={dealer.id} className="border-b border-[#F5F2ED] hover:bg-[#FDFCFB]/50 transition-colors">
                                <td className="py-4 px-2 font-mono font-bold text-[#D4A373]">{dealer.dealerCode || `BY-${dealer.id.slice(-4)}`}</td>
                                <td className="py-4 px-2">
                                  <div className="font-semibold text-[#3E362E]">{dealer.name}</div>
                                  <div className="text-xs text-[#8B8378]">{dealer.phone} • {dealer.email}</div>
                                </td>
                                <td className="py-4 px-2 text-xs font-medium text-[#8B8378]">{dealer.city || 'Belirtilmedi'}</td>
                                <td className="py-4 px-2 text-center font-bold font-mono text-emerald-700 bg-emerald-50/50 rounded-xl">
                                  %{dealer.dealerDiscount ?? 20}
                                </td>
                                <td className="py-4 px-2 min-w-[150px]">
                                  <div className="flex justify-between text-xs font-semibold text-[#8B8378] mb-1">
                                    <span>Limit: {formatCurrency(limit)}</span>
                                    <span className={isOverLimit ? 'text-rose-600 font-bold' : 'text-emerald-700'}>
                                      %{Math.round(utilizationPercent)}
                                    </span>
                                  </div>
                                  <div className="w-full bg-[#F5F2ED] h-2 rounded-full overflow-hidden border border-[#E6E0D5]/50">
                                    <div 
                                      className={`h-full rounded-full transition-all duration-500 ${isOverLimit ? 'bg-rose-600 animate-pulse' : 'bg-[#D4A373]'}`}
                                      style={{ width: `${utilizationPercent}%` }}
                                    ></div>
                                  </div>
                                  {isOverLimit && (
                                    <div className="text-[10px] text-rose-600 font-bold flex items-center gap-1 mt-1">
                                      <AlertTriangle className="w-3 h-3 animate-bounce" /> Teminat Limiti Aşılmıştır!
                                    </div>
                                  )}
                                </td>
                                <td className="py-4 px-2">
                                  <span className={`font-mono font-bold text-sm ${
                                    balance > 0 ? 'text-[#3E362E]' : balance < 0 ? 'text-emerald-700' : 'text-gray-400'
                                  }`}>
                                    {formatCurrency(balance)}
                                  </span>
                                  <div className="text-[10px] text-[#8B8378] mt-0.5">
                                    {balance > 0 ? 'Borçlu' : balance < 0 ? 'Alacaklı' : 'Bakiyesiz'}
                                  </div>
                                </td>
                                <td className="py-4 px-2 text-center">
                                  <div className="flex items-center justify-center gap-1.5">
                                    <button 
                                      onClick={() => openDealerEdit(dealer)}
                                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                                      title="Bayiyi Düzenle"
                                    >
                                      <Edit className="w-4 h-4" />
                                    </button>
                                    <button 
                                      onClick={() => handleDeleteCustomer(dealer.id)}
                                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                                      title="Bayiyi Sil"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                    <button 
                                      onClick={() => {
                                        setTxForm({
                                          customerId: dealer.id,
                                          type: 'COLLECTION',
                                          amount: 0,
                                          paymentMethod: 'CASH',
                                          dueDate: '',
                                          description: 'Bayi Tahsilatı'
                                        });
                                        setIsTxModalOpen(true);
                                      }}
                                      className="px-2.5 py-1 text-xs bg-[#F5F2ED] text-[#3E362E] hover:bg-[#E6E0D5] rounded-lg font-semibold flex items-center gap-1"
                                      title="Tahsilat Al"
                                    >
                                      <DollarSign className="w-3 h-3" /> Tahsilat
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* -------------------- TAB 7: REPORTS & KAR ANALİZİ -------------------- */}
            {activeTab === 'reports' && (() => {
              const isWithinRange = (dateStr: string) => {
                return dateStr >= reportStartDate && dateStr <= reportEndDate;
              };

              const rangeDocs = documents.filter(d => isWithinRange(d.date));
              const rangeInvoices = rangeDocs.filter(d => d.type === 'INVOICE');
              const rangeTx = transactions.filter(t => isWithinRange(t.date || t.dueDate || ''));

              const totalGrossCiro = rangeDocs.reduce((sum, d) => sum + d.grandTotal, 0);
              const totalDiscountGiven = rangeDocs.reduce((sum, d) => sum + d.discountTotal, 0);
              
              const totalKdvCollected = rangeInvoices.reduce((sum, d) => sum + d.kdvTotal, 0);
              const totalWithholdingAmount = rangeInvoices.reduce((sum, d) => sum + (d.withholdingAmount || 0), 0);

              const totalCollections = rangeTx.filter(t => t.type === 'COLLECTION').reduce((sum, t) => sum + t.amount, 0);
              const totalPaymentsMade = rangeTx.filter(t => t.type === 'PAYMENT').reduce((sum, t) => sum + t.amount, 0);
              const netCashInflow = totalCollections - totalPaymentsMade;

              let totalBaseCost = 0;
              let totalSalesRevenue = 0;

              rangeDocs.forEach(doc => {
                doc.items.forEach(item => {
                  const prod = products.find(p => p.id === item.productId);
                  if (prod) {
                    const itemCost = prod.basePrice * item.quantity;
                    const itemGrossSales = prod.salesPrice * item.quantity;
                    const itemNetSales = itemGrossSales * (1 - (item.discountRate || 0) / 100);
                    
                    totalBaseCost += itemCost;
                    totalSalesRevenue += itemNetSales;
                  }
                });
              });

              const estimatedNetProfit = totalSalesRevenue - totalBaseCost;
              const profitMarginPercent = totalSalesRevenue > 0 ? (estimatedNetProfit / totalSalesRevenue) * 100 : 0;

              const categorySales: { [key: string]: number } = {
                'Oturma Odası': 0,
                'Yemek Odası': 0,
                'Yatak Odası': 0,
                'Ofis Mobilyası': 0,
                'Antre & Aksesuar': 0
              };

              rangeDocs.forEach(doc => {
                doc.items.forEach(item => {
                  const prod = products.find(p => p.id === item.productId);
                  if (prod && categorySales[prod.category] !== undefined) {
                    const lineVal = (prod.salesPrice * item.quantity) * (1 - (item.discountRate || 0) / 100);
                    categorySales[prod.category] += lineVal;
                  }
                });
              });

              const paymentMethodsTotal: { [key: string]: number } = {
                'CASH': 0,
                'CARD': 0,
                'TRANSFER': 0,
                'BOND': 0
              };
              rangeTx.forEach(t => {
                if (t.paymentMethod && paymentMethodsTotal[t.paymentMethod] !== undefined) {
                  paymentMethodsTotal[t.paymentMethod] += t.amount;
                }
              });

              const setPreset = (preset: 'today' | 'week' | 'month') => {
                const todayStr = new Date().toISOString().split('T')[0];
                setReportEndDate(todayStr);

                const d = new Date();
                if (preset === 'today') {
                  setReportStartDate(todayStr);
                } else if (preset === 'week') {
                  d.setDate(d.getDate() - 7);
                  setReportStartDate(d.toISOString().split('T')[0]);
                } else if (preset === 'month') {
                  d.setMonth(d.getMonth() - 1);
                  setReportStartDate(d.toISOString().split('T')[0]);
                }
              };

              return (
                <div className="space-y-6">
                  
                  {/* Filter & Controls Card */}
                  <div className="bg-white p-6 rounded-[2rem] border border-[#E6E0D5] shadow-sm space-y-4">
                    <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                      <div>
                        <span className="text-sm font-bold text-[#3E362E] block uppercase tracking-wider">Raporlama Dönemi Seçimi</span>
                        <p className="text-xs text-[#8B8378]">Seçilen tarih aralığındaki tüm faturalar, siparişler ve finans hareketleri analiz edilir.</p>
                      </div>

                      {/* Presets */}
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => setPreset('today')}
                          className="px-3.5 py-1.5 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] hover:bg-[#F5F2ED] text-xs font-semibold text-[#3E362E] transition-all"
                        >
                          Bugün (Günlük)
                        </button>
                        <button 
                          onClick={() => setPreset('week')}
                          className="px-3.5 py-1.5 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] hover:bg-[#F5F2ED] text-xs font-semibold text-[#3E362E] transition-all"
                        >
                          Son 7 Gün (Haftalık)
                        </button>
                        <button 
                          onClick={() => setPreset('month')}
                          className="px-3.5 py-1.5 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] hover:bg-[#F5F2ED] text-xs font-semibold text-[#3E362E] transition-all"
                        >
                          Son 30 Gün (Aylık)
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                      <div>
                        <label className="text-[11px] font-bold text-[#8B8378] block mb-1">Başlangıç Tarihi</label>
                        <input 
                          type="date" 
                          value={reportStartDate}
                          onChange={(e) => setReportStartDate(e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] font-mono text-[#3E362E]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-[#8B8378] block mb-1">Bitiş Tarihi</label>
                        <input 
                          type="date" 
                          value={reportEndDate}
                          onChange={(e) => setReportEndDate(e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] font-mono text-[#3E362E]"
                        />
                      </div>
                      <div className="col-span-2 flex items-end justify-end">
                        <button 
                          onClick={() => window.print()} 
                          className="px-5 py-2 bg-[#3E362E] hover:bg-[#52483E] text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm"
                        >
                          <Printer className="w-4 h-4" /> Dönem Raporunu Yazdır / PDF Al
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Periodic Metrics Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    
                    <div className="bg-white p-5 rounded-[2rem] border border-[#E6E0D5] shadow-xs">
                      <span className="text-[11px] text-[#8B8378] block uppercase tracking-wider font-semibold">Toplam Ciro (Brüt)</span>
                      <span className="text-xl font-bold font-mono text-[#3E362E] block mt-1">{formatCurrency(totalGrossCiro)}</span>
                      <span className="text-[10px] text-emerald-700 block mt-1 font-semibold">
                        {rangeDocs.length} Belge (Sipariş/Fatura)
                      </span>
                    </div>

                    <div className="bg-white p-5 rounded-[2rem] border border-[#E6E0D5] shadow-xs">
                      <span className="text-[11px] text-[#8B8378] block uppercase tracking-wider font-semibold">Toplam İskonto</span>
                      <span className="text-xl font-bold font-mono text-amber-700 block mt-1">{formatCurrency(totalDiscountGiven)}</span>
                      <span className="text-[10px] text-[#8B8378] block mt-1">
                        Cirodan düşülen iskonto tutarı
                      </span>
                    </div>

                    <div className="bg-white p-5 rounded-[2rem] border border-[#E6E0D5] shadow-xs">
                      <span className="text-[11px] text-[#8B8378] block uppercase tracking-wider font-semibold">Net KDV & Tevkifat</span>
                      <span className="text-xl font-bold font-mono text-[#3E362E] block mt-1">{formatCurrency(totalKdvCollected)}</span>
                      <span className="text-[10px] text-rose-600 block mt-1 font-bold">
                        Tevkifat Tutarı: {formatCurrency(totalWithholdingAmount)}
                      </span>
                    </div>

                    <div className="bg-white p-5 rounded-[2rem] border border-[#E6E0D5] shadow-xs">
                      <span className="text-[11px] text-[#8B8378] block uppercase tracking-wider font-semibold">Nakit Akışı (Net)</span>
                      <span className={`text-xl font-bold font-mono block mt-1 ${netCashInflow >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                        {formatCurrency(netCashInflow)}
                      </span>
                      <span className="text-[10px] text-[#8B8378] block mt-1">
                        Tahsilat: {formatCurrency(totalCollections)} • Ödeme: {formatCurrency(totalPaymentsMade)}
                      </span>
                    </div>

                    <div className="bg-white p-5 rounded-[2rem] border border-[#E6E0D5] shadow-xs bg-[#FDFCFB]">
                      <span className="text-[11px] text-amber-800 block uppercase tracking-wider font-bold">Brüt Kar (Tahmini)</span>
                      <span className="text-xl font-bold font-mono text-emerald-700 block mt-1">{formatCurrency(estimatedNetProfit)}</span>
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md font-bold inline-block mt-1">
                        %{Math.round(profitMarginPercent)} Kar Marjı
                      </span>
                    </div>

                  </div>

                  {/* Charts & Distributions */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    
                    {/* Category Distribution progress chart */}
                    <div className="bg-white p-6 rounded-[2rem] border border-[#E6E0D5] shadow-sm">
                      <span className="text-xs font-bold text-[#3E362E] block uppercase tracking-wider mb-4">Kategori Bazlı Satış Hacmi</span>
                      <div className="space-y-4">
                        {Object.entries(categorySales).map(([category, amount]) => {
                          const percent = totalGrossCiro > 0 ? (amount / totalGrossCiro) * 100 : 0;
                          return (
                            <div key={category} className="space-y-1">
                              <div className="flex justify-between text-xs font-semibold">
                                <span className="text-[#3E362E]">{category}</span>
                                <span className="font-mono text-[#8B8378]">{formatCurrency(amount)} ({Math.round(percent)}%)</span>
                              </div>
                              <div className="w-full bg-[#F5F2ED] h-2.5 rounded-full overflow-hidden">
                                <div 
                                  className="bg-[#D4A373] h-full rounded-full transition-all duration-500"
                                  style={{ width: `${percent}%` }}
                                ></div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Payment breakdown */}
                    <div className="bg-white p-6 rounded-[2rem] border border-[#E6E0D5] shadow-sm">
                      <span className="text-xs font-bold text-[#3E362E] block uppercase tracking-wider mb-4">Ödeme Yöntemleri Dağılımı (Dönemsel)</span>
                      <div className="space-y-4">
                        {Object.entries(paymentMethodsTotal).map(([method, amount]) => {
                          const totalTxAmt = Object.values(paymentMethodsTotal).reduce((a, b) => a + b, 0);
                          const percent = totalTxAmt > 0 ? (amount / totalTxAmt) * 100 : 0;
                          const label = method === 'CASH' ? 'Nakit' : method === 'CARD' ? 'Kredi Kartı' : method === 'TRANSFER' ? 'Havale/EFT' : 'Senet/Çek';
                          return (
                            <div key={method} className="space-y-1">
                              <div className="flex justify-between text-xs font-semibold">
                                <span className="text-[#3E362E]">{label}</span>
                                <span className="font-mono text-[#8B8378]">{formatCurrency(amount)} ({Math.round(percent)}%)</span>
                              </div>
                              <div className="w-full bg-[#F5F2ED] h-2.5 rounded-full overflow-hidden">
                                <div 
                                  className="bg-[#3E362E] h-full rounded-full transition-all duration-500"
                                  style={{ width: `${percent}%` }}
                                ></div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </div>

                  {/* Dealer Performance & Transactions */}
                  <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
                    
                    {/* Top dealers */}
                    <div className="bg-white p-6 rounded-[2rem] border border-[#E6E0D5] shadow-sm">
                      <span className="text-xs font-bold text-[#3E362E] block uppercase tracking-wider mb-4">Dönemsel Bayi Satış Performans Sıralaması (Leaderboard)</span>
                      
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm border-collapse">
                          <thead>
                            <tr className="border-b border-[#F5F2ED] text-[#8B8378] text-xs font-bold uppercase tracking-wider">
                              <th className="py-2.5 px-2">Sıra</th>
                              <th className="py-2.5 px-2">Bayi Adı</th>
                              <th className="py-2.5 px-2">Şehir</th>
                              <th className="py-2.5 px-2 text-right">Dönem İçi Ciro (Brüt)</th>
                              <th className="py-2.5 px-2 text-right">Kazanılan İskonto</th>
                            </tr>
                          </thead>
                          <tbody>
                            {customers
                              .filter(c => c.isDealer)
                              .map(c => {
                                const dealerDocs = rangeDocs.filter(d => d.customerId === c.id);
                                const gross = dealerDocs.reduce((sum, d) => sum + d.grandTotal, 0);
                                const disc = dealerDocs.reduce((sum, d) => sum + d.discountTotal, 0);
                                return { dealer: c, gross, disc };
                              })
                              .sort((a, b) => b.gross - a.gross)
                              .map((item, idx) => (
                                <tr key={item.dealer.id} className="border-b border-[#F5F2ED] hover:bg-[#FDFCFB]/50 transition-colors">
                                  <td className="py-3 px-2 font-bold font-mono text-[#D4A373]">#{idx + 1}</td>
                                  <td className="py-3 px-2 font-semibold text-[#3E362E]">{item.dealer.name}</td>
                                  <td className="py-3 px-2 text-xs text-[#8B8378]">{item.dealer.city || 'Belirtilmedi'}</td>
                                  <td className="py-3 px-2 text-right font-bold font-mono text-emerald-700">{formatCurrency(item.gross)}</td>
                                  <td className="py-3 px-2 text-right font-bold font-mono text-amber-700">{formatCurrency(item.disc)}</td>
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                  </div>

                </div>
              );
            })()}

            {/* -------------------- TAB 8: STAFF / PERSONEL YÖNETİMİ -------------------- */}
            {activeTab === 'staff' && (() => {
              const filteredStaff = staff.filter(s => {
                const searchLower = staffSearch.toLowerCase();
                return (
                  s.name.toLowerCase().includes(searchLower) ||
                  s.department.toLowerCase().includes(searchLower) ||
                  s.email.toLowerCase().includes(searchLower) ||
                  s.phone.toLowerCase().includes(searchLower)
                );
              });

              const totalSalary = staff.reduce((sum, s) => sum + (s.salary || 0), 0);
              const activeCount = staff.filter(s => s.status === 'ACTIVE').length;
              
              const deptCounts = staff.reduce((acc: { [key: string]: number }, s) => {
                acc[s.department] = (acc[s.department] || 0) + 1;
                return acc;
              }, {});

              return (
                <div className="space-y-6">
                  {/* Stats Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-sans">
                    <div className="bg-white p-6 rounded-[2rem] border border-[#E6E0D5] shadow-xs">
                      <span className="text-[11px] text-[#8B8378] block uppercase tracking-wider font-semibold">Toplam Personel</span>
                      <span className="text-3xl font-bold font-mono text-[#3E362E] block mt-1">{staff.length} Kişi</span>
                      <span className="text-[10px] text-emerald-700 block mt-1 font-semibold">
                        {activeCount} Aktif Çalışan
                      </span>
                    </div>

                    <div className="bg-white p-6 rounded-[2rem] border border-[#E6E0D5] shadow-xs">
                      <span className="text-[11px] text-[#8B8378] block uppercase tracking-wider font-semibold">Aylık Toplam Maaş Gideri</span>
                      <span className="text-3xl font-bold font-mono text-[#3E362E] block mt-1">{formatCurrency(totalSalary)}</span>
                      <span className="text-[10px] text-[#8B8378] block mt-1">
                        Tüm departmanlar dahil brüt bütçe
                      </span>
                    </div>

                    <div className="bg-white p-6 rounded-[2rem] border border-[#E6E0D5] shadow-xs">
                      <span className="text-[11px] text-[#8B8378] block uppercase tracking-wider font-semibold">Departman Dağılımı</span>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {Object.entries(deptCounts).map(([dept, count]) => (
                          <span key={dept} className="bg-[#F5F2ED] text-[#3E362E] px-2.5 py-1 rounded-lg text-[10px] font-bold">
                            {dept}: {count}
                          </span>
                        ))}
                        {Object.keys(deptCounts).length === 0 && (
                          <span className="text-xs text-[#8B8378]">Personel kaydı yok</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Filter & Add Staff Bar */}
                  <div className="bg-white p-6 rounded-[2rem] border border-[#E6E0D5] shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="relative w-full md:w-96">
                      <Search className="w-4 h-4 text-[#8B8378] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Personel adı, e-posta veya departman ara..."
                        value={staffSearch}
                        onChange={(e) => setStaffSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2.5 bg-[#FDFCFB] border border-[#E6E0D5] rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#D4A373] text-[#3E362E]"
                      />
                    </div>

                    <button
                      onClick={() => {
                        setEditingStaff(null);
                        setStaffForm({
                          name: '',
                          phone: '',
                          email: '',
                          department: 'Satış & Pazarlama',
                          role: 'SALES',
                          salary: 35000,
                          status: 'ACTIVE',
                          permissions: ['view_products', 'view_customers']
                        });
                        setIsStaffModalOpen(true);
                      }}
                      className="w-full md:w-auto px-5 py-2.5 bg-[#3E362E] hover:bg-[#52483E] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all"
                    >
                      <Plus className="w-4 h-4" /> Yeni Personel Kaydı
                    </button>
                  </div>

                  {/* Staff Table Card */}
                  <div className="bg-white rounded-[2rem] border border-[#E6E0D5] shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm border-collapse">
                        <thead>
                          <tr className="border-b border-[#F5F2ED] bg-[#FDFCFB] text-[#8B8378] text-xs font-bold uppercase tracking-wider">
                            <th className="py-4 px-6">Personel / İletişim</th>
                            <th className="py-4 px-6">Departman / Rol</th>
                            <th className="py-4 px-6 text-right">Maaş Gideri</th>
                            <th className="py-4 px-6">Yetenek & Yetkiler (Rol Bazlı)</th>
                            <th className="py-4 px-6 text-center">Durum</th>
                            <th className="py-4 px-6 text-right">İşlemler</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F5F2ED]">
                          {filteredStaff.map((member) => {
                            const initials = member.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
                            return (
                              <tr key={member.id} className="hover:bg-[#FDFCFB]/50 transition-colors">
                                <td className="py-4 px-6">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-[#EAE2B7] text-[#3E362E] flex items-center justify-center font-bold text-xs font-mono shrink-0">
                                      {initials}
                                    </div>
                                    <div>
                                      <p className="font-semibold text-[#3E362E]">{member.name}</p>
                                      <div className="text-xs text-[#8B8378] space-y-0.5 mt-0.5">
                                        <p className="flex items-center gap-1 font-mono">{member.email}</p>
                                        <p className="flex items-center gap-1 font-mono">{member.phone}</p>
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-4 px-6">
                                  <span className="text-xs font-bold text-[#3E362E] block">{member.department}</span>
                                  <span className="inline-flex items-center gap-1 text-[10px] uppercase font-mono tracking-wider text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md mt-1 font-bold">
                                    <Shield className="w-3 h-3" /> {getStaffRoleLabel(member.role)}
                                  </span>
                                </td>
                                <td className="py-4 px-6 text-right font-semibold font-mono text-[#3E362E]">
                                  {formatCurrency(member.salary)}
                                </td>
                                <td className="py-4 px-6">
                                  <div className="flex flex-wrap gap-1 max-w-xs">
                                    {member.permissions && member.permissions.map(perm => {
                                      let label = perm;
                                      if (perm === 'view_products') label = 'Ürünleri Gör';
                                      if (perm === 'edit_products') label = 'Ürün Düzenle';
                                      if (perm === 'view_customers') label = 'Carileri Gör';
                                      if (perm === 'edit_customers') label = 'Cari Düzenle';
                                      if (perm === 'view_finance') label = 'Finans / Rapor';
                                      if (perm === 'create_documents') label = 'Fatura / Belge';
                                      return (
                                        <span key={perm} className="bg-stone-100 text-[#3E362E] px-2 py-0.5 rounded text-[10px] font-medium border border-stone-200">
                                          {label}
                                        </span>
                                      );
                                    })}
                                    {(!member.permissions || member.permissions.length === 0) && (
                                      <span className="text-xs text-[#8B8378] italic">Temel Yetkiler</span>
                                    )}
                                  </div>
                                </td>
                                <td className="py-4 px-6 text-center">
                                  {member.status === 'ACTIVE' ? (
                                    <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-xs font-bold">Aktif</span>
                                  ) : (
                                    <span className="bg-stone-200 text-stone-700 px-3 py-1 rounded-full text-xs font-bold">Pasif</span>
                                  )}
                                </td>
                                <td className="py-4 px-6 text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    <button
                                      onClick={() => openStaffEdit(member)}
                                      className="p-1.5 hover:bg-[#F5F2ED] text-sky-800 rounded-lg transition-colors"
                                      title="Bilgileri Düzenle"
                                    >
                                      <Edit className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteStaff(member.id)}
                                      className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-lg transition-colors"
                                      title="Kaydı Sil"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}

                          {filteredStaff.length === 0 && (
                            <tr>
                              <td colSpan={6} className="py-12 text-center text-sm text-[#8B8378] bg-[#FDFCFB]/20">
                                <Briefcase className="w-8 h-8 mx-auto text-[#8B8378]/40 mb-2" />
                                <p className="font-semibold">Personel Bulunamadı</p>
                                <p className="text-xs mt-1">Arama kriterlerinizi değiştirmeyi veya yeni bir personel eklemeyi deneyin.</p>
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* -------------------- TAB 9: PRODUCTION / ÜRETİM TAKİBİ -------------------- */}
            {activeTab === 'production' && (
              <ProductionPanel
                documents={documents}
                staff={staff}
                formatCurrency={formatCurrency}
                onUpdateDocument={async (id, payload) => {
                  try {
                    const response = await fetch(`/api/documents/${id}`, {
                      method: 'PUT',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(payload)
                    });
                    if (!response.ok) throw new Error('Yükleme başarısız');
                    fetchData();
                  } catch (err) {
                    alert('Sipariş güncellenirken bir hata oluştu.');
                  }
                }}
              />
            )}

            {/* -------------------- TAB: INSTALLMENTS / VERESİYE DEFTERİ -------------------- */}
            {activeTab === 'installments' && (
              <InstallmentsPanel
                plans={installmentPlans}
                customers={customers}
                formatCurrency={formatCurrency}
                onAddPlan={handleAddInstallmentPlan}
                onPayInstallment={handlePayInstallment}
                onDeletePlan={handleDeleteInstallmentPlan}
              />
            )}

            {/* -------------------- TAB 10: CRM_INTERACTIONS / GÖRÜŞME NOTLARI -------------------- */}
            {activeTab === 'crm_interactions' && (
              <CrmInteractionsPanel
                interactions={interactions}
                customers={customers}
                staff={staff}
                onAddInteraction={handleAddInteraction}
                onUpdateInteraction={handleUpdateInteraction}
                onDeleteInteraction={handleDeleteInteraction}
              />
            )}

            {/* -------------------- TAB 11: PERFORMANCE / MAAŞ VE PRİM -------------------- */}
            {activeTab === 'performance' && (
              <StaffPerformancePanel
                staff={staff}
                documents={documents}
                formatCurrency={formatCurrency}
              />
            )}
          </>
        )}

      </main>

      {/* -------------------- MODAL: PRODUCT ADD / EDIT -------------------- */}
      {isProductModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 no-print">
          <div className="bg-white rounded-[2rem] border border-[#E6E0D5] p-6 md:p-8 w-full max-w-2xl shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-[#F5F2ED] pb-4 mb-5">
              <h3 className="text-lg font-bold text-[#3E362E]">
                {editingProduct ? 'Ürün / Varyant Kartını Güncelle' : 'Yeni Mobilya Ürün / Varyant Girişi'}
              </h3>
              <button onClick={() => setIsProductModalOpen(false)} className="p-1 hover:bg-[#F5F2ED] rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-5 text-sm">
              {/* Product Basic Fields */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">Ürün / Mobilya İsmi *</label>
                  <input
                    type="text"
                    placeholder="Örn: Chester Deri Üçlü Koltuk"
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373]"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">Kategori *</label>
                  <select
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373]"
                  >
                    <option value="Oturma Odası">Oturma Odası</option>
                    <option value="Yemek Odası">Yemek Odası</option>
                    <option value="Yatak Odası">Yatak Odası</option>
                    <option value="Ofis Mobilyası">Ofis Mobilyası</option>
                    <option value="Antre & Aksesuar">Antre & Aksesuar</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">SKU (Stok Kodu) *</label>
                  <input
                    type="text"
                    placeholder="Örn: CHS-01-MESE"
                    value={productForm.sku}
                    onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373]"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">Barkod (EAN-13)</label>
                  <input
                    type="text"
                    placeholder="Elden giriş veya barkod tarayıcı"
                    value={productForm.barcode}
                    onChange={(e) => setProductForm({ ...productForm, barcode: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373]"
                  />
                </div>
              </div>

              {/* Mobilyaya Özel Varyant Yönetimi */}
              <div className="bg-[#FDFCFB] p-4 rounded-2xl border border-[#E6E0D5] space-y-3">
                <span className="text-xs font-bold text-[#3E362E] uppercase tracking-wider block">Mobilyaya Özel Varyant Özellikleri</span>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-[#8B8378] block mb-1">Kumaş Türü / Rengi</label>
                    <input
                      type="text"
                      placeholder="Örn: Antrasit Kadife, Kiremit Deri"
                      value={productForm.fabricColor}
                      onChange={(e) => setProductForm({ ...productForm, fabricColor: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-white focus:outline-none focus:ring-1 focus:ring-[#D4A373]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#8B8378] block mb-1">Ahşap / Materyal Tipi</label>
                    <input
                      type="text"
                      placeholder="Örn: Masif Meşe, Ceviz Kaplama"
                      value={productForm.woodType}
                      onChange={(e) => setProductForm({ ...productForm, woodType: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-white focus:outline-none focus:ring-1 focus:ring-[#D4A373]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-[#8B8378] block mb-1">Ayak Tipi</label>
                    <input
                      type="text"
                      placeholder="Örn: Tornalı Ahşap, Siyah Metal"
                      value={productForm.footType}
                      onChange={(e) => setProductForm({ ...productForm, footType: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-white focus:outline-none focus:ring-1 focus:ring-[#D4A373]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#8B8378] block mb-1">Boyutlar / Ölçü</label>
                    <input
                      type="text"
                      placeholder="Örn: 220x95x80 cm"
                      value={productForm.dimensions}
                      onChange={(e) => setProductForm({ ...productForm, dimensions: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-white focus:outline-none focus:ring-1 focus:ring-[#D4A373]"
                    />
                  </div>
                </div>
              </div>

              {/* Inventory & Pricing */}
              <div className="grid grid-cols-4 gap-3">
                <div className="col-span-2 sm:col-span-1">
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">Mevcut Stok</label>
                  <input
                    type="number"
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373] font-mono"
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">Kritik Stok</label>
                  <input
                    type="number"
                    value={productForm.criticalStock}
                    onChange={(e) => setProductForm({ ...productForm, criticalStock: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373] font-mono"
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">Alış / Taban Fiyat</label>
                  <input
                    type="number"
                    value={productForm.basePrice}
                    onChange={(e) => setProductForm({ ...productForm, basePrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373] font-mono"
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">Satış Fiyatı *</label>
                  <input
                    type="number"
                    value={productForm.salesPrice}
                    onChange={(e) => setProductForm({ ...productForm, salesPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373] font-mono font-bold text-[#D4A373]"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-[#F5F2ED]">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#E6E0D5] hover:bg-[#F5F2ED]"
                >
                  İptal Et
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#3E362E] text-white hover:bg-[#52483E] rounded-lg font-semibold"
                >
                  {editingProduct ? 'Kartı Güncelle' : 'Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* -------------------- MODAL: CUSTOMER ADD / EDIT -------------------- */}
      {isCustomerModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 no-print">
          <div className="bg-white rounded-[2rem] border border-[#E6E0D5] p-6 md:p-8 w-full max-w-xl shadow-xl">
            <div className="flex justify-between items-center border-b border-[#F5F2ED] pb-4 mb-5">
              <h3 className="text-lg font-bold text-[#3E362E]">
                {editingCustomer ? 'Müşteri Kartını Düzenle' : 'Yeni Müşteri (CRM) Kartı Girişi'}
              </h3>
              <button onClick={() => setIsCustomerModalOpen(false)} className="p-1 hover:bg-[#F5F2ED] rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomer} className="space-y-4 text-sm">
              <div>
                <label className="text-xs font-bold text-[#8B8378] block mb-1">Müşteri Türü</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                    <input
                      type="radio"
                      name="custType"
                      checked={customerForm.type === 'B2C'}
                      onChange={() => setCustomerForm({ ...customerForm, type: 'B2C' })}
                      className="text-[#D4A373] focus:ring-[#D4A373]"
                    />
                    <span>Bireysel Müşteri (B2C)</span>
                  </label>
                  <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                    <input
                      type="radio"
                      name="custType"
                      checked={customerForm.type === 'B2B'}
                      onChange={() => setCustomerForm({ ...customerForm, type: 'B2B' })}
                      className="text-[#D4A373] focus:ring-[#D4A373]"
                    />
                    <span>Kurumsal Firma (B2B)</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#8B8378] block mb-1">Müşteri Ad Soyad / Firma Ünvanı *</label>
                <input
                  type="text"
                  placeholder="Örn: Selin Karaca veya Modoko Mağazası A.Ş."
                  value={customerForm.name}
                  onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">Telefon Numarası *</label>
                  <input
                    type="tel"
                    placeholder="Örn: 0532..."
                    value={customerForm.phone}
                    onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373]"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">E-posta Adresi</label>
                  <input
                    type="email"
                    placeholder="iletisim@mail.com"
                    value={customerForm.email}
                    onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373]"
                  />
                </div>
              </div>

              {customerForm.type === 'B2B' ? (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-[#8B8378] block mb-1">Vergi Dairesi</label>
                    <input
                      type="text"
                      placeholder="Örn: İkitelli V.D."
                      value={customerForm.taxOffice}
                      onChange={(e) => setCustomerForm({ ...customerForm, taxOffice: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#8B8378] block mb-1">Vergi Numarası</label>
                    <input
                      type="text"
                      placeholder="10 Haneli Vergi No"
                      value={customerForm.taxNo}
                      onChange={(e) => setCustomerForm({ ...customerForm, taxNo: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373] font-mono"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">T.C. Kimlik No (Opsiyonel)</label>
                  <input
                    type="text"
                    placeholder="11 Haneli T.C. No"
                    value={customerForm.taxNo}
                    onChange={(e) => setCustomerForm({ ...customerForm, taxNo: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373] font-mono"
                  />
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-[#8B8378] block mb-1">Adres Bilgisi *</label>
                <textarea
                  rows={2}
                  placeholder="Sevkiyat adresi ve montaj detayları için detaylı adres yazınız..."
                  value={customerForm.address}
                  onChange={(e) => setCustomerForm({ ...customerForm, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373] text-[#2D2A26]"
                  required
                />
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-[#F5F2ED]">
                <button
                  type="button"
                  onClick={() => setIsCustomerModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#E6E0D5] hover:bg-[#F5F2ED]"
                >
                  İptal Et
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#3E362E] text-white hover:bg-[#52483E] rounded-lg font-semibold"
                >
                  {editingCustomer ? 'Güncelle' : 'Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* -------------------- MODAL: DOCUMENT GENERATION (TEKLİF / SİPARİŞ / FATURA) -------------------- */}
      {isDocModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 no-print">
          <div className="bg-white rounded-[2rem] border border-[#E6E0D5] p-6 md:p-8 w-full max-w-3xl shadow-xl max-h-[92vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-[#F5F2ED] pb-4 mb-5">
              <h3 className="text-lg font-bold text-[#3E362E]">
                {docFormType === 'OFFER' && 'Yeni Fiyat Teklifi Hazırla'}
                {docFormType === 'ORDER' && 'Yeni Üretim & Sipariş Kartı Girişi'}
                {docFormType === 'INVOICE' && 'Yeni Satış Faturası Kes'}
              </h3>
              <button onClick={() => setIsDocModalOpen(false)} className="p-1 hover:bg-[#F5F2ED] rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDocument} className="space-y-5 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">Müşteri / Cari Kart Seçimi *</label>
                  <select
                    value={docCustomerId}
                    onChange={(e) => {
                      const custId = e.target.value;
                      setDocCustomerId(custId);
                      const selectedCustomer = customers.find(c => c.id === custId);
                      if (selectedCustomer?.isDealer && selectedCustomer.dealerDiscount) {
                        const updatedItems = docItems.map(item => ({
                          ...item,
                          discountRate: selectedCustomer.dealerDiscount || 0
                        }));
                        setDocItems(updatedItems);
                      }
                    }}
                    className="w-full px-3 py-2.5 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373]"
                    required
                  >
                    <option value="">-- Müşteri Seçiniz --</option>
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.name} {c.isDealer ? `(Bayi: %${c.dealerDiscount} İsk.)` : `(${c.type})`}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">Vergi / KDV Tevkifat Desteği</label>
                  <select
                    value={docWithholdingRate}
                    onChange={(e) => setDocWithholdingRate(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373]"
                  >
                    <option value="0">Tevkifat Uygulama (Normal)</option>
                    <option value="5">5/10 Tevkifat Oranı (Mobilya / İskelet vb)</option>
                    <option value="9">9/10 Tevkifat Oranı (Hizmet / Sevkiyat vb)</option>
                  </select>
                </div>
              </div>

              {/* Items List in document */}
              <div className="bg-[#FDFCFB] p-4 rounded-2xl border border-[#E6E0D5] space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-[#3E362E] uppercase tracking-wider">Belge Satırları (Seçilen Ürünler)</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (products.length === 0) return alert('Sistemde kayıtlı ürün bulunmuyor.');
                      const selectedCustomer = customers.find(c => c.id === docCustomerId);
                      const defaultDiscount = selectedCustomer?.isDealer ? (selectedCustomer.dealerDiscount || 0) : 0;
                      setDocItems([...docItems, { productId: products[0].id, quantity: 1, discountRate: defaultDiscount, kdvRate: 20 }]);
                    }}
                    className="px-3 py-1 bg-[#3E362E] hover:bg-[#52483E] text-white text-xs font-semibold rounded-lg flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Ürün Ekle
                  </button>
                </div>

                {docItems.length === 0 ? (
                  <p className="text-xs text-[#8B8378] italic text-center py-4">Lütfen yukarıdaki butona tıklayarak en az bir mobilya ürünü ekleyiniz.</p>
                ) : (
                  <div className="space-y-3.5">
                    {docItems.map((item, idx) => {
                      const selProd = products.find(p => p.id === item.productId);
                      return (
                        <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-white p-3 rounded-xl border border-[#E6E0D5]">
                          
                          <div className="col-span-4">
                            <label className="text-[10px] font-bold text-[#8B8378] block">Ürün & Varyant</label>
                            <select
                              value={item.productId}
                              onChange={(e) => {
                                const newItems = [...docItems];
                                newItems[idx].productId = e.target.value;
                                setDocItems(newItems);
                              }}
                              className="w-full px-2 py-1.5 rounded-md border border-[#E6E0D5] text-xs"
                            >
                              {products.map(p => {
                                const vars = [p.variants.fabricColor, p.variants.dimensions].filter(Boolean).join(' - ');
                                return (
                                  <option key={p.id} value={p.id}>
                                    {p.name} {vars ? `(${vars})` : ''} - {formatCurrency(p.salesPrice)}
                                  </option>
                                );
                              })}
                            </select>
                          </div>

                          <div className="col-span-2">
                            <label className="text-[10px] font-bold text-[#8B8378] block text-center">Miktar</label>
                            <input
                              type="number"
                              min="1"
                              value={item.quantity}
                              onChange={(e) => {
                                const newItems = [...docItems];
                                newItems[idx].quantity = Number(e.target.value);
                                setDocItems(newItems);
                              }}
                              className="w-full px-2 py-1 rounded-md border border-[#E6E0D5] text-xs font-bold text-center"
                            />
                          </div>

                          <div className="col-span-2">
                            <label className="text-[10px] font-bold text-[#8B8378] block text-center">İskonto (%)</label>
                            <input
                              type="number"
                              min="0"
                              max="99"
                              value={item.discountRate}
                              onChange={(e) => {
                                const newItems = [...docItems];
                                newItems[idx].discountRate = Number(e.target.value);
                                setDocItems(newItems);
                              }}
                              className="w-full px-2 py-1 rounded-md border border-[#E6E0D5] text-xs text-center"
                            />
                          </div>

                          <div className="col-span-2">
                            <label className="text-[10px] font-bold text-[#8B8378] block text-center">KDV (%)</label>
                            <select
                              value={item.kdvRate}
                              onChange={(e) => {
                                const newItems = [...docItems];
                                newItems[idx].kdvRate = Number(e.target.value);
                                setDocItems(newItems);
                              }}
                              className="w-full px-2 py-1 rounded-md border border-[#E6E0D5] text-xs text-center"
                            >
                              <option value="1">%1</option>
                              <option value="10">%10</option>
                              <option value="20">%20</option>
                            </select>
                          </div>

                          <div className="col-span-1.5 text-right font-mono font-bold text-xs">
                            {selProd ? formatCurrency((selProd.salesPrice * item.quantity) * (1 - item.discountRate / 100)) : '-'}
                          </div>

                          <div className="col-span-0.5 text-center">
                            <button
                              type="button"
                              onClick={() => setDocItems(docItems.filter((_, i) => i !== idx))}
                              className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs font-bold text-[#8B8378] block mb-1">Açıklama, Notlar ve Ödeme Detayları</label>
                <textarea
                  rows={2}
                  placeholder="Kargo, montaj, teslimat vadesi vb. koşulları buraya yazabilirsiniz..."
                  value={docNotes}
                  onChange={(e) => setDocNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] text-[#2D2A26]"
                />
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-[#F5F2ED]">
                <button
                  type="button"
                  onClick={() => setIsDocModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#E6E0D5] hover:bg-[#F5F2ED]"
                >
                  İptal Et
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#3E362E] text-white hover:bg-[#52483E] rounded-lg font-semibold"
                >
                  Belgeyi Oluştur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* -------------------- MODAL: DEALER ADD / EDIT -------------------- */}
      {isDealerModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 no-print">
          <div className="bg-white rounded-[2rem] border border-[#E6E0D5] p-6 md:p-8 w-full max-w-2xl shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-[#F5F2ED] pb-4 mb-5">
              <h3 className="text-lg font-bold text-[#3E362E]">
                {editingDealer ? 'Bayi Kartı Bilgilerini Düzenle' : 'Yeni Bayi / B2B Cari Kart Girişi'}
              </h3>
              <button onClick={() => { setIsDealerModalOpen(false); setEditingDealer(null); }} className="p-1 hover:bg-[#F5F2ED] rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDealer} className="space-y-5 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">Bayi Kodu (Benzersiz) *</label>
                  <input
                    type="text"
                    placeholder="Örn: BY-102"
                    value={dealerForm.dealerCode}
                    onChange={(e) => setDealerForm({ ...dealerForm, dealerCode: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373] font-mono font-bold"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">Bayi Unvanı / Firma İsmi *</label>
                  <input
                    type="text"
                    placeholder="Örn: Ankara Siteler Mobilya Ltd."
                    value={dealerForm.name}
                    onChange={(e) => setDealerForm({ ...dealerForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">Anlaşmalı İskonto Oranı (%) *</label>
                  <input
                    type="number"
                    min="0"
                    max="99"
                    value={dealerForm.dealerDiscount}
                    onChange={(e) => setDealerForm({ ...dealerForm, dealerDiscount: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373] font-bold"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">Teminat / Kredi Limiti (₺) *</label>
                  <input
                    type="number"
                    min="0"
                    value={dealerForm.creditLimit}
                    onChange={(e) => setDealerForm({ ...dealerForm, creditLimit: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373] font-mono font-bold text-amber-800"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">Telefon Numarası *</label>
                  <input
                    type="tel"
                    placeholder="Örn: 0312..."
                    value={dealerForm.phone}
                    onChange={(e) => setDealerForm({ ...dealerForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373]"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">E-posta Adresi</label>
                  <input
                    type="email"
                    placeholder="bayi@mail.com"
                    value={dealerForm.email}
                    onChange={(e) => setDealerForm({ ...dealerForm, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">Bölge / Şehir *</label>
                  <input
                    type="text"
                    placeholder="Örn: Ankara"
                    value={dealerForm.city}
                    onChange={(e) => setDealerForm({ ...dealerForm, city: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373]"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">Vergi Dairesi</label>
                  <input
                    type="text"
                    placeholder="Örn: Siteler V.D."
                    value={dealerForm.taxOffice}
                    onChange={(e) => setDealerForm({ ...dealerForm, taxOffice: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">Vergi Numarası</label>
                  <input
                    type="text"
                    placeholder="10 Haneli Vergi No"
                    value={dealerForm.taxNo}
                    onChange={(e) => setDealerForm({ ...dealerForm, taxNo: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373] font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#8B8378] block mb-1">Fatura / Sevkiyat Adresi Bilgisi *</label>
                <textarea
                  rows={2}
                  placeholder="Sevkiyat adresi ve bölge detayları..."
                  value={dealerForm.address}
                  onChange={(e) => setDealerForm({ ...dealerForm, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373] text-[#2D2A26]"
                  required
                />
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-[#F5F2ED]">
                <button
                  type="button"
                  onClick={() => { setIsDealerModalOpen(false); setEditingDealer(null); }}
                  className="px-4 py-2 rounded-lg border border-[#E6E0D5] hover:bg-[#F5F2ED]"
                >
                  İptal Et
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#3E362E] text-white hover:bg-[#52483E] rounded-lg font-semibold"
                >
                  {editingDealer ? 'Bayiyi Güncelle' : 'Bayiyi Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* -------------------- MODAL: STAFF ADD / EDIT -------------------- */}
      {isStaffModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 no-print">
          <div className="bg-white rounded-[2rem] border border-[#E6E0D5] p-6 md:p-8 w-full max-w-2xl shadow-xl max-h-[90vh] overflow-y-auto font-sans">
            <div className="flex justify-between items-center border-b border-[#F5F2ED] pb-4 mb-5">
              <h3 className="text-lg font-bold text-[#3E362E]">
                {editingStaff ? 'Personel Kartını Düzenle' : 'Yeni Personel Kartı Girişi'}
              </h3>
              <button onClick={() => { setIsStaffModalOpen(false); setEditingStaff(null); }} className="p-1 hover:bg-[#F5F2ED] rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStaff} className="space-y-5 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">Adı Soyadı *</label>
                  <input
                    type="text"
                    placeholder="Örn: Ahmet Yılmaz"
                    value={staffForm.name}
                    onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373]"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">E-posta Adresi *</label>
                  <input
                    type="email"
                    placeholder="ahmet@furcrm.com"
                    value={staffForm.email}
                    onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">Telefon Numarası *</label>
                  <input
                    type="tel"
                    placeholder="Örn: 0555..."
                    value={staffForm.phone}
                    onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373]"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">Aylık Net/Brüt Maaş (₺) *</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Örn: 35000"
                    value={staffForm.salary}
                    onChange={(e) => setStaffForm({ ...staffForm, salary: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373] font-mono font-bold"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">Departman *</label>
                  <select
                    value={staffForm.department}
                    onChange={(e) => setStaffForm({ ...staffForm, department: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373] font-semibold"
                  >
                    <option value="Yönetim">Yönetim</option>
                    <option value="Satış & Pazarlama">Satış & Pazarlama</option>
                    <option value="Üretim Sorumluları">Üretim Sorumluları</option>
                    <option value="Depo & Lojistik">Depo & Lojistik</option>
                    <option value="Muhasebe & Finans">Muhasebe & Finans</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">Rol *</label>
                  <select
                    value={staffForm.role}
                    onChange={(e) => {
                      const selectedRole = e.target.value as StaffRole;
                      let suggestedPerms: string[] = [];
                      if (selectedRole === 'ADMIN') {
                        suggestedPerms = ['view_products', 'edit_products', 'view_customers', 'edit_customers', 'view_finance', 'create_documents'];
                      } else if (selectedRole === 'SALES') {
                        suggestedPerms = ['view_products', 'view_customers', 'edit_customers', 'create_documents'];
                      } else if (selectedRole === 'PRODUCTION') {
                        suggestedPerms = ['view_products', 'edit_products'];
                      } else if (selectedRole === 'WAREHOUSE') {
                        suggestedPerms = ['view_products'];
                      } else if (selectedRole === 'ACCOUNTING') {
                        suggestedPerms = ['view_products', 'view_customers', 'view_finance', 'create_documents'];
                      }
                      setStaffForm({ ...staffForm, role: selectedRole, permissions: suggestedPerms });
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373]"
                  >
                    <option value="ADMIN">ADMIN (Sistem Yöneticisi)</option>
                    <option value="SALES">SALES (Satış Temsilcisi)</option>
                    <option value="PRODUCTION">PRODUCTION (Üretim Sorumlusu)</option>
                    <option value="WAREHOUSE">WAREHOUSE (Depo Görevlisi)</option>
                    <option value="ACCOUNTING">ACCOUNTING (Muhasebe / Finans)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#8B8378] block mb-1">Çalışma Durumu *</label>
                  <select
                    value={staffForm.status}
                    onChange={(e) => setStaffForm({ ...staffForm, status: e.target.value as 'ACTIVE' | 'INACTIVE' })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E6E0D5] bg-[#FDFCFB] focus:outline-none focus:ring-1 focus:ring-[#D4A373]"
                  >
                    <option value="ACTIVE">Aktif (Görevde)</option>
                    <option value="INACTIVE">Pasif (İzinli / Ayrıldı)</option>
                  </select>
                </div>
              </div>

              {/* Granular Permissions Section */}
              <div className="bg-[#FDFCFB] p-4 rounded-2xl border border-[#E6E0D5]">
                <span className="text-xs font-bold text-[#3E362E] uppercase tracking-wider block mb-3">Sistem Erişim Yetkileri</span>
                <p className="text-[11px] text-[#8B8378] mb-4">Rol seçimine göre yetkiler otomatik yüklenmiştir, özelleştirebilirsiniz.</p>
                
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'view_products', label: 'Ürünleri Görüntüleme' },
                    { id: 'edit_products', label: 'Ürünleri Düzenleme / Ekleme' },
                    { id: 'view_customers', label: 'Müşterileri (Cari Kart) Görüntüleme' },
                    { id: 'edit_customers', label: 'Müşteri Düzenleme / Ekleme' },
                    { id: 'view_finance', label: 'Raporlama / Kar Analizi Görüntüleme' },
                    { id: 'create_documents', label: 'Teklif / Sipariş / Fatura Kesme' }
                  ].map((p) => {
                    const isChecked = staffForm.permissions.includes(p.id);
                    return (
                      <label key={p.id} className="flex items-start gap-2.5 p-2 bg-white rounded-xl border border-[#E6E0D5] cursor-pointer hover:bg-[#F5F2ED] transition-colors">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            const current = [...staffForm.permissions];
                            if (isChecked) {
                              setStaffForm({ ...staffForm, permissions: current.filter(x => x !== p.id) });
                            } else {
                              setStaffForm({ ...staffForm, permissions: [...current, p.id] });
                            }
                          }}
                          className="mt-0.5 accent-[#3E362E]"
                        />
                        <div>
                          <span className="text-xs font-semibold text-[#3E362E]">{p.label}</span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-[#F5F2ED]">
                <button
                  type="button"
                  onClick={() => { setIsStaffModalOpen(false); setEditingStaff(null); }}
                  className="px-4 py-2 rounded-lg border border-[#E6E0D5] hover:bg-[#F5F2ED]"
                >
                  İptal Et
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#3E362E] text-white hover:bg-[#52483E] rounded-lg font-semibold"
                >
                  {editingStaff ? 'Personeli Güncelle' : 'Personeli Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
