import Payment from '../models/Payment.js';
import Order from '../models/Order.js';
import Reservation from '../models/Reservation.js';
import HallBooking from '../models/HallBooking.js';
import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const generatePaymentId = () => {
  return 'PAY' + Date.now() + Math.floor(Math.random() * 1000);
};

export const createPayment = async (req, res) => {
  try {
    const { type, referenceId, amount, paymentMethod } = req.body;

    const paymentId = generatePaymentId();
    const transactionId = 'TXN' + Date.now();

    const payment = await Payment.create({
      user: req.user._id,
      paymentId,
      type,
      referenceId,
      amount,
      paymentMethod,
      status: 'completed',
      transactionId,
    });

    // Mark corresponding resource as paid
    try {
      if (type === 'order') {
        await Order.findOneAndUpdate({ orderId: referenceId }, { isPaid: true, paidAt: new Date() });
      } else if (type === 'reservation') {
        await Reservation.findOneAndUpdate({ reservationId: referenceId }, { isPaid: true, paidAt: new Date() });
      } else if (type === 'hallBooking') {
        await HallBooking.findOneAndUpdate({ bookingId: referenceId }, { isPaid: true, paidAt: new Date() });
      }
    } catch (err) {
      // non-fatal: payment saved, but reference update failed
    }

    res.status(201).json(payment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getUserPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ user: req.user._id })
      .sort({ createdAt: -1 });

    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find({})
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const generateReceipt = async (req, res) => {
  try {
    const { paymentId, items = [], restaurant = {}, totalAmount } = req.body;

    // Try to load payment for authoritative amount/method/user
    let payment = null;
    try {
      payment = await Payment.findOne({ paymentId }).populate('user', 'name email');
    } catch {}

    const computedItems = Array.isArray(items) ? items : [];
    const computedTotalFromItems = computedItems.reduce((sum, it) => {
      const qty = Number(it.quantity || 1);
      const price = Number(it.price || 0);
      return sum + qty * price;
    }, 0);

    const finalTotal = payment?.amount != null ? Number(payment.amount) : (Number(totalAmount) || computedTotalFromItems);
    const customerName = payment?.user?.name || req.user?.name || 'Customer';
    const paymentMethod = payment?.paymentMethod || 'N/A';
    const transactionId = payment?.transactionId || 'N/A';

    const doc = new PDFDocument({ margin: 50 });
    const receiptsDir = path.join(__dirname, '../receipts');
    if (!fs.existsSync(receiptsDir)) {
      fs.mkdirSync(receiptsDir, { recursive: true });
    }
    const filename = `receipt-${paymentId}.pdf`;
    const filepath = path.join(receiptsDir, filename);
    doc.pipe(fs.createWriteStream(filepath));

    // Header
    doc
      .fontSize(22)
      .text('INVOICE', { align: 'center' })
      .moveDown(0.5);
    doc
      .fontSize(12)
      .text(restaurant.name || 'Restaurant', { align: 'center' })
      .text(restaurant.address || restaurant.location || '', { align: 'center' })
      .moveDown(1);

    // Info row
    const leftX = doc.x;
    doc
      .fontSize(11)
      .text(`Invoice #: ${paymentId}`)
      .text(`Date: ${new Date().toLocaleDateString()}`)
      .text(`Payment Method: ${paymentMethod}`)
      .moveUp(3)
      .text(`Billed To: ${customerName}`, 320)
      .text(`Transaction ID: ${transactionId}`, 320)
      .moveDown(1.5);

    // Items table header
    const tableTop = doc.y + 10;
    doc
      .moveTo(50, tableTop)
      .lineTo(550, tableTop)
      .strokeColor('#e5e7eb')
      .stroke();
    doc.fontSize(11).fillColor('#111827');
    doc.text('Item', 55, tableTop + 8, { width: 300 });
    doc.text('Qty', 355, tableTop + 8, { width: 50, align: 'right' });
    doc.text('Price', 415, tableTop + 8, { width: 70, align: 'right' });
    doc.text('Total', 495, tableTop + 8, { width: 55, align: 'right' });
    const headerBottom = tableTop + 28;
    doc
      .moveTo(50, headerBottom)
      .lineTo(550, headerBottom)
      .strokeColor('#e5e7eb')
      .stroke();

    // Items rows
    let y = headerBottom + 6;
    const formatInr = (n) => `₹${Number(n || 0).toFixed(2)}`;
    computedItems.forEach((it) => {
      const qty = Number(it.quantity || 1);
      const price = Number(it.price || 0);
      const lineTotal = qty * price;
      doc.text(it.name || 'Item', 55, y, { width: 300 });
      doc.text(String(qty), 355, y, { width: 50, align: 'right' });
      doc.text(formatInr(price), 415, y, { width: 70, align: 'right' });
      doc.text(formatInr(lineTotal), 495, y, { width: 55, align: 'right' });
      y += 20;
    });

    // Divider
    doc
      .moveTo(50, y + 6)
      .lineTo(550, y + 6)
      .strokeColor('#e5e7eb')
      .stroke();

    // Totals
    y += 16;
    doc.fontSize(12).fillColor('#111827');
    doc.text('Total', 415, y, { width: 70, align: 'right' });
    doc.text(formatInr(finalTotal), 495, y, { width: 55, align: 'right' });

    // Footer
    doc.moveDown(2);
    doc.fontSize(10).fillColor('#6b7280');
    doc.text('Thank you for your business!', { align: 'center' });

    doc.end();

    doc.on('finish', () => {
      res.json({
        message: 'Receipt generated successfully',
        filename,
        path: `/receipts/${filename}`,
      });
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const downloadReceipt = async (req, res) => {
  try {
    const filename = req.params.filename;
    const filepath = path.join(__dirname, '../receipts', filename);

    if (fs.existsSync(filepath)) {
      res.download(filepath);
    } else {
      res.status(404).json({ message: 'Receipt not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
