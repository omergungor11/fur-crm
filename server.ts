/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { Database } from './src/server/db';
import { Customer, Product, CariTransaction, Document } from './src/types';

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

  // Middleware
  app.use(express.json());

  // API ROUTES

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // PRODUCTS API
  app.get('/api/products', (req, res) => {
    try {
      const products = Database.getProducts();
      res.json(products);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/products', (req, res) => {
    try {
      const newProduct = Database.addProduct(req.body);
      res.status(201).json(newProduct);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.put('/api/products/:id', (req, res) => {
    try {
      const updated = Database.updateProduct(req.params.id, req.body);
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete('/api/products/:id', (req, res) => {
    try {
      Database.deleteProduct(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // CUSTOMERS API
  app.get('/api/customers', (req, res) => {
    try {
      const customers = Database.getCustomers();
      res.json(customers);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/customers', (req, res) => {
    try {
      const newCustomer = Database.addCustomer(req.body);
      res.status(201).json(newCustomer);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.put('/api/customers/:id', (req, res) => {
    try {
      const updated = Database.updateCustomer(req.params.id, req.body);
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete('/api/customers/:id', (req, res) => {
    try {
      Database.deleteCustomer(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // TRANSACTIONS API (Finans & Cari)
  app.get('/api/transactions', (req, res) => {
    try {
      const transactions = Database.getTransactions();
      res.json(transactions);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/transactions', (req, res) => {
    try {
      const newTrans = Database.addTransaction(req.body);
      
      // If a payment or collection, also check if we need to update some invoice status
      res.status(201).json(newTrans);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete('/api/transactions/:id', (req, res) => {
    try {
      Database.deleteTransaction(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // DOCUMENTS API (Teklif, Sipariş, Fatura)
  app.get('/api/documents', (req, res) => {
    try {
      const documents = Database.getDocuments();
      res.json(documents);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/documents', (req, res) => {
    try {
      const newDoc = Database.addDocument(req.body);
      res.status(201).json(newDoc);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.put('/api/documents/:id/status', (req, res) => {
    try {
      const { status } = req.body;
      const updated = Database.updateDocumentStatus(req.params.id, status);
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.put('/api/documents/:id', (req, res) => {
    try {
      const updated = Database.updateDocument(req.params.id, req.body);
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.post('/api/documents/:id/convert', (req, res) => {
    try {
      const { targetType } = req.body; // 'ORDER' | 'INVOICE'
      const converted = Database.convertOfferToOrderOrInvoice(req.params.id, targetType);
      res.json(converted);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete('/api/documents/:id', (req, res) => {
    try {
      Database.deleteDocument(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // STAFF API
  app.get('/api/staff', (req, res) => {
    try {
      const staffList = Database.getStaff();
      res.json(staffList);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/staff', (req, res) => {
    try {
      const newStaff = Database.addStaff(req.body);
      res.status(201).json(newStaff);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.put('/api/staff/:id', (req, res) => {
    try {
      const updated = Database.updateStaff(req.params.id, req.body);
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete('/api/staff/:id', (req, res) => {
    try {
      Database.deleteStaff(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // CRM INTERACTIONS API
  app.get('/api/interactions', (req, res) => {
    try {
      const list = Database.getInteractions();
      res.json(list);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/interactions', (req, res) => {
    try {
      const created = Database.addInteraction(req.body);
      res.status(201).json(created);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.put('/api/interactions/:id', (req, res) => {
    try {
      const updated = Database.updateInteraction(req.params.id, req.body);
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete('/api/interactions/:id', (req, res) => {
    try {
      Database.deleteInteraction(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // INSTALLMENT PLANS API (Veresiye Defteri / Elden Taksit)
  app.get('/api/installments', (req, res) => {
    try {
      const list = Database.getInstallmentPlans();
      res.json(list);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/installments', (req, res) => {
    try {
      const created = Database.addInstallmentPlan(req.body);
      res.status(201).json(created);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.post('/api/installments/:id/pay', (req, res) => {
    try {
      const { installmentNo, amount, date } = req.body;
      const updated = Database.payInstallment(req.params.id, installmentNo, amount, date);
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete('/api/installments/:id', (req, res) => {
    try {
      Database.deleteInstallmentPlan(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // DASHBOARD AGGREGATED STATS API
  app.get('/api/dashboard', (req, res) => {
    try {
      const products = Database.getProducts();
      const customers = Database.getCustomers();
      const transactions = Database.getTransactions();
      const documents = Database.getDocuments();

      const todayStr = new Date().toISOString().split('T')[0];
      const currentMonthPrefix = new Date().toISOString().substring(0, 7); // YYYY-MM

      // 1. Daily Sales
      const dailySales = documents
        .filter(d => (d.type === 'INVOICE' || d.type === 'ORDER') && d.date === todayStr)
        .reduce((sum, d) => sum + d.grandTotal, 0);

      // 2. Monthly Sales
      const monthlySales = documents
        .filter(d => (d.type === 'INVOICE' || d.type === 'ORDER') && d.date.startsWith(currentMonthPrefix))
        .reduce((sum, d) => sum + d.grandTotal, 0);

      // 3. Pending Collections and Balances
      // We calculate each customer's balance. Debt - Collection = Balance.
      // If Balance > 0, they owe us money.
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

      // 4. Incoming Payments (Unpaid invoices or future dated payments)
      const incomingPayments = documents
        .filter(d => d.type === 'INVOICE' && d.status === 'PENDING')
        .reduce((sum, d) => sum + d.grandTotal, 0);

      // 5. Sales history (last 7 days)
      const salesHistory: { date: string; amount: number }[] = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dStr = d.toISOString().split('T')[0];
        const dayTotal = documents
          .filter(doc => (doc.type === 'INVOICE' || doc.type === 'ORDER') && doc.date === dStr)
          .reduce((sum, doc) => sum + doc.grandTotal, 0);
        
        // Format date to DD/MM
        const parts = dStr.split('-');
        const formattedDate = `${parts[2]}/${parts[1]}`;
        salesHistory.push({ date: formattedDate, amount: dayTotal });
      }

      // 6. Top Selling Products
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

      // 7. Critical Stock Products
      const criticalStockProducts = products.filter(p => p.stock <= p.criticalStock);

      // 8. Recent Documents
      const recentDocuments = [...documents]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5);

      res.json({
        dailySales,
        monthlySales,
        pendingCollections,
        incomingPayments,
        salesHistory,
        topSellingProducts,
        criticalStockProducts,
        recentDocuments
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Vite development middleware vs Static Production build
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // Serve client SPA for any unhandled routes
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Server] Mobilya CRM Server running on port ${PORT}`);
  });
}

startServer();
