import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Label } from '../components/ui/Input';
import { formatCurrency } from '../lib/utils';
import { format } from 'date-fns';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { FileDown, FileText, Search, Plus, Trash2, Edit, MessageCircle, ArrowDown, ArrowUp } from 'lucide-react';

export default function Entries() {
  const { entries, addEntry, updateEntry, deleteEntry, payments, settings } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  // Form state
  const [editId, setEditId] = useState<string | null>(null);
  const [entryDate, setEntryDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
  const [filterDate, setFilterDate] = useState('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [username, setUsername] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [productName, setProductName] = useState('');
  const [quantity, setQuantity] = useState<number | string>('');
  const [price, setPrice] = useState<number | string>('');
  const [discountPercentage, setDiscountPercentage] = useState<number | string>(0);
  const [gstPercentage, setGstPercentage] = useState<number | string>(18);
  const [paidAmount, setPaidAmount] = useState<number | string>(0);
  const [warrantyType, setWarrantyType] = useState<'Warranty' | 'Guarantee' | 'None'>('None');
  const [warranty, setWarranty] = useState('');

  const filteredEntries = entries.filter((e) => {
    const matchesSearch =
      e.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase());

    let matchesDate = true;
    if (filterDate) {
      const entryDateObj = new Date(e.date);
      const eDate = new Date(entryDateObj.getFullYear(), entryDateObj.getMonth(), entryDateObj.getDate()).getTime();
      
      const filterDateObj = new Date(filterDate);
      const fDate = new Date(filterDateObj.getFullYear(), filterDateObj.getMonth(), filterDateObj.getDate()).getTime();

      if (eDate !== fDate) {
        matchesDate = false;
      }
    }

    return matchesSearch && matchesDate;
  }).sort((a, b) => {
    const timeA = new Date(a.date).getTime();
    const timeB = new Date(b.date).getTime();
    return sortOrder === 'desc' ? timeB - timeA : timeA - timeB;
  });

  const resetForm = () => {
    setEntryDate(format(new Date(), 'yyyy-MM-dd'));
    setUsername('');
    setWhatsappNumber('');
    setProductName('');
    setQuantity('');
    setPrice('');
    setDiscountPercentage(0);
    setPaidAmount(0);
    setWarrantyType('None');
    setWarranty('');
    setEditId(null);
    setIsFormOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryDate || !username || !productName || quantity === '' || price === '' || gstPercentage === '') return;
    
    const entryData = {
      date: new Date(entryDate).toISOString(),
      username,
      whatsappNumber,
      productName,
      quantity: Number(quantity),
      price: Number(price),
      discountPercentage: Number(discountPercentage) || 0,
      gstPercentage: Number(gstPercentage),
      paidAmount: Number(paidAmount) || 0,
      warrantyType,
      warranty,
    };

    if (editId) {
      updateEntry(editId, entryData);
    } else {
      addEntry(entryData);
    }

    resetForm();
  };

  const handleEdit = (entry: typeof entries[0]) => {
    setIsFormOpen(true);
    setEditId(entry.id);
    setEntryDate(format(new Date(entry.date), 'yyyy-MM-dd'));
    setUsername(entry.username);
    setWhatsappNumber(entry.whatsappNumber || '');
    setProductName(entry.productName);
    setQuantity(entry.quantity);
    setPrice(entry.price);
    setDiscountPercentage(entry.discountPercentage || 0);
    setGstPercentage(entry.gstPercentage);
    setPaidAmount(entry.paidAmount || 0);
    setWarrantyType(entry.warrantyType || 'None');
    setWarranty(entry.warranty || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getInvoiceStatus = (entry: typeof entries[0]) => {
    const paid = entry.paidAmount || 0;
    const final = entry.finalTotal;
    if (paid >= final && final > 0) return 'Paid';
    if (paid > 0) return 'Partial';
    return 'Unpaid';
  };

  const generateInvoiceDoc = (entry: typeof entries[0]) => {
    const doc = new jsPDF();
    const companyName = settings?.shopName || 'VISHWAKARMA LED';
    const ownerName = 'Owner: Ankush Vishwakarma';
    const phone = 'Phone: +91-7570039992';
    const shopAddressStr = settings?.shopAddress || '';

    // Retrieve uploaded images from localStorage
    const savedBorder = localStorage.getItem('invoice_border');
    const savedLogo = localStorage.getItem('invoice_logo');
    const savedSignature = localStorage.getItem('invoice_signature');

    // 1. Premium Border
    if (savedBorder) {
      try {
        doc.addImage(savedBorder, 'JPEG', 0, 0, 210, 297); // Full A4 size background
      } catch (e) {
        console.error('Failed to add border image', e);
      }
    } else {
      // Default Premium Border
      doc.setDrawColor(37, 99, 235); // Blue Border
      doc.setLineWidth(0.8);
      doc.rect(10, 10, 190, 277);
      doc.setDrawColor(236, 72, 153); // Pink Inner Border
      doc.setLineWidth(0.3);
      doc.rect(12, 12, 186, 273);

      // Decorative Corners for Premium Look
      doc.setDrawColor(37, 99, 235);
      doc.setLineWidth(1);
      doc.line(10, 15, 15, 10);
      doc.line(200, 15, 195, 10);
      doc.line(10, 282, 15, 287);
      doc.line(200, 282, 195, 287);
    }

    // Watermark
    if (savedLogo) {
      try {
        // Render a large faint watermark of the logo
        doc.saveGraphicsState();
        doc.setGState(new (doc as any).GState({ opacity: 0.1 }));
        doc.addImage(savedLogo, 'PNG', 45, 90, 120, 120);
        doc.restoreGraphicsState();
      } catch (e) {
        console.error('Failed to add watermark', e);
      }
    } else {
      const drawWatermark = () => {
        const centerX = 105;
        const centerY = 150;
        doc.setFont('helvetica', 'bold');
        
        doc.setFontSize(100);
        const vText = 'V';
        const lText = 'L';
        const vWidth = doc.getTextWidth(vText);
        const lWidth = doc.getTextWidth(lText);
        const totalWidth = vWidth + lWidth;
        const startX = centerX - (totalWidth / 2);
        
        // Faded Pink V
        doc.setTextColor(253, 235, 242);
        doc.text(vText, startX, centerY);
        
        // Faded Blue L
        doc.setTextColor(235, 242, 253);
        doc.text(lText, startX + vWidth, centerY);
        
        doc.setFontSize(28);
        doc.setTextColor(245, 245, 245);
        doc.text('VISHWAKARMA', centerX, centerY + 20, { align: 'center' });
        doc.text('LED BULBS', centerX, centerY + 32, { align: 'center' });
        
        doc.setTextColor(0, 0, 0); // Reset
      };
      drawWatermark();
    }

    // Header Left (Logo)
    if (savedLogo) {
      try {
        doc.addImage(savedLogo, 'PNG', 20, 15, 30, 30);
      } catch(e) {
        console.error('Failed to add logo', e);
      }
    } else {
      doc.setFontSize(32);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(236, 72, 153); // Pink
      doc.text('V', 20, 28);
      const vW = doc.getTextWidth('V');
      doc.setTextColor(37, 99, 235); // Blue
      doc.text('L', 20 + vW, 28);
      
      doc.setFontSize(10);
      doc.setTextColor(50, 50, 50);
      doc.text('VISHWAKARMA', 20, 35);
      doc.text('LED BULBS', 20, 40);
      
      doc.setTextColor(0, 0, 0);
    }

    // Header Right
    doc.setFontSize(26);
    doc.setFont('times', 'bolditalic');
    doc.setTextColor(37, 99, 235); // Blue
    doc.text(companyName, 185, 22, { align: 'right' });
    
    doc.setFontSize(12);
    doc.setFont('times', 'italic');
    doc.setTextColor(236, 72, 153); // Pink
    doc.text(ownerName, 185, 28, { align: 'right' });
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    doc.text(phone, 185, 34, { align: 'right' });
    
    let currentY = 40;
    if (shopAddressStr) {
      doc.setFontSize(9);
      doc.setTextColor(100, 100, 100);
      const splitAddress = doc.splitTextToSize(shopAddressStr, 80);
      doc.text(splitAddress, 185, currentY, { align: 'right' });
      currentY += splitAddress.length * 4 + 2;
    } else {
      currentY = 50;
    }
    
    doc.setLineWidth(0.5);
    doc.setDrawColor(200, 200, 200);
    const headerBottomY = Math.max(50, currentY);
    doc.line(16, headerBottomY, 194, headerBottomY);

    // Invoice Number & Date
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(37, 99, 235);
    doc.text('TAX INVOICE', 105, headerBottomY + 10, { align: 'center' });
    doc.setTextColor(0, 0, 0);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Invoice No: ${entry.invoiceNumber}`, 20, headerBottomY + 20);
    doc.text(`Date: ${format(new Date(entry.date), 'dd MMM yyyy')}`, 140, headerBottomY + 20);

    // Customer
    doc.setFont('helvetica', 'bold');
    doc.text(`Billed To:`, 20, headerBottomY + 30);
    doc.setFont('helvetica', 'normal');
    doc.text(`${entry.username}`, 20, headerBottomY + 36);
    if (entry.whatsappNumber) {
      doc.text(`WhatsApp: ${entry.whatsappNumber}`, 20, headerBottomY + 42);
    }

    const subtotalAmount = entry.quantity * entry.price;
    const discountAmount = entry.discountAmount || 0;
    const postDiscountAmount = subtotalAmount - discountAmount;
    const paid = entry.paidAmount || 0;
    const finalTotal = entry.finalTotal;
    const pending = Math.max(0, finalTotal - paid);
    const advance = Math.max(0, paid - finalTotal);

    autoTable(doc, {
      startY: entry.whatsappNumber ? headerBottomY + 50 : headerBottomY + 45,
      head: [['Sr', 'Item Name', 'Rate', 'Qty', 'Amount', 'Disc', 'GST %', 'GST Amt', 'Total']],
      body: [
        [
          '1',
          entry.productName,
          formatCurrency(entry.price).replace('₹', 'Rs '),
          entry.quantity.toString(),
          formatCurrency(subtotalAmount).replace('₹', 'Rs '),
          entry.discountPercentage ? `${entry.discountPercentage}%` : '0%',
          `${entry.gstPercentage}%`,
          formatCurrency(entry.gstAmount).replace('₹', 'Rs '),
          formatCurrency(finalTotal).replace('₹', 'Rs '),
        ],
      ],
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235] },
      margin: { left: 16, right: 16 },
    });

    const finalY = (doc as any).lastAutoTable.finalY + 15;

    doc.setFont('helvetica', 'bold');
    doc.text('Payment Summary', 120, finalY);
    
    doc.setFont('helvetica', 'normal');
    let summaryY = finalY + 8;
    
    doc.text(`Subtotal:`, 120, summaryY);
    doc.text(formatCurrency(subtotalAmount).replace('₹', 'Rs '), 190, summaryY, { align: 'right' });
    summaryY += 8;

    if (discountAmount > 0) {
      doc.text(`Discount (${entry.discountPercentage}%):`, 120, summaryY);
      doc.text(`-${formatCurrency(discountAmount).replace('₹', 'Rs ')}`, 190, summaryY, { align: 'right' });
      summaryY += 8;
    }

    doc.text(`GST (${entry.gstPercentage}%):`, 120, summaryY);
    doc.text(`+${formatCurrency(entry.gstAmount).replace('₹', 'Rs ')}`, 190, summaryY, { align: 'right' });
    summaryY += 8;

    doc.setFont('helvetica', 'bold');
    doc.text(`Total Amount:`, 120, summaryY);
    doc.text(formatCurrency(finalTotal).replace('₹', 'Rs '), 190, summaryY, { align: 'right' });
    summaryY += 8;
    
    doc.setFont('helvetica', 'normal');
    doc.text(`Paid Amount:`, 120, summaryY);
    doc.text(formatCurrency(paid).replace('₹', 'Rs '), 190, summaryY, { align: 'right' });
    summaryY += 4;

    doc.setLineWidth(0.2);
    doc.line(120, summaryY, 190, summaryY);
    summaryY += 6;

    if (advance > 0) {
       doc.setFont('helvetica', 'bold');
       doc.setTextColor(34, 197, 94); // Green
       doc.text(`Advance Amount:`, 120, summaryY);
       doc.text(formatCurrency(advance).replace('₹', 'Rs '), 190, summaryY, { align: 'right' });
       
       doc.setTextColor(0, 0, 0);
       doc.setFont('helvetica', 'normal');
       doc.text(`Pending Balance:`, 120, summaryY + 8);
       doc.text(formatCurrency(0).replace('₹', 'Rs '), 190, summaryY + 8, { align: 'right' });
    } else {
       doc.setFont('helvetica', 'bold');
       doc.setTextColor(239, 68, 68); // Red
       doc.text(`Pending Balance:`, 120, summaryY);
       doc.text(formatCurrency(pending).replace('₹', 'Rs '), 190, summaryY, { align: 'right' });
    }
    
    const finalSummaryY = advance > 0 ? summaryY + 8 : summaryY;

    // Notes & Warranty
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    
    const coverageText = entry.warrantyType && entry.warrantyType !== 'None' 
      ? (`${entry.warranty || ''} ${entry.warrantyType}`).trim()
      : entry.warranty;

    if (coverageText) {
      doc.text(`Warranty/Guarantee:`, 20, finalY);
      doc.setFont('helvetica', 'normal');
      doc.text(coverageText, 20, finalY + 6);
    }

    const noteY = coverageText ? finalY + 16 : finalY;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text('Notes:', 20, noteY);
    doc.text('1. All disputes are subject to local jurisdiction.', 20, noteY + 6);
    doc.text('2. Please keep the bill for any returns or exchanges.', 20, noteY + 12);
    
    const footerY = Math.max(noteY + 20, finalSummaryY + 20);
    
    // Footer & Signature
    doc.setFont('helvetica', 'bold');
    doc.text('For VISHWAKARMA LED', 190, footerY, { align: 'right' });
    
    if (savedSignature) {
      try {
        // Place signature above the Authorized Signatory text
        doc.addImage(savedSignature, 'PNG', 150, footerY + 3, 40, 20);
      } catch (e) {
        console.error('Failed to add signature', e);
      }
    }
    
    doc.setFont('helvetica', 'normal');
    doc.text('Authorized Signatory', 190, footerY + 25, { align: 'right' });

    // Social Media / Contact Info at bottom
    doc.setFontSize(10);
    doc.setFont('times', 'italic');
    doc.setTextColor(37, 99, 235);
    // Print above bottom border (bottom border is roughly at 282/287 for decorative)
    doc.text('Instagram: @vishwakarma_led   |   YouTube: @vishwakarma_led', 105, 275, { align: 'center' });
    
    doc.setTextColor(0, 0, 0);
    doc.setDrawColor(200, 200, 200);
    doc.line(20, 278, 190, 278);
    
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text('Thank you for your business!', 105, 283, { align: 'center' });

    return doc;
  };

  const sendWhatsApp = async (entry: typeof entries[0]) => {
    if (!entry.whatsappNumber) {
      alert("Please add a WhatsApp number for this customer first.");
      return;
    }
    
    let coverageText = 'N/A';
    if (entry.warrantyType && entry.warrantyType !== 'None') {
      coverageText = `${entry.warranty || ''} ${entry.warrantyType}`.trim();
    } else if (entry.warranty) {
      coverageText = entry.warranty;
    }

    const shopNameMsg = settings?.shopName || 'VISHWAKARMA LED';
    const shopAddressMsg = settings?.shopAddress ? `*Shop Address:* ${settings.shopAddress}\n` : '';

    const subtotalAmount = entry.quantity * entry.price;
    const discountAmount = entry.discountAmount || 0;

    const message = `*${shopNameMsg}*
_Tax Invoice Details_

*Date:* ${format(new Date(entry.date), 'dd MMM yyyy')}
*Invoice No:* ${entry.invoiceNumber}

*Customer:* ${entry.username}
*Phone:* ${entry.whatsappNumber}

*Product:* ${entry.productName}
*Quantity:* ${entry.quantity}
*Price/Unit:* ${formatCurrency(entry.price)}
*Subtotal:* ${formatCurrency(subtotalAmount)}
${discountAmount > 0 ? `*Discount (${entry.discountPercentage}%):* -${formatCurrency(discountAmount)}\n` : ''}*GST (${entry.gstPercentage}%):* +${formatCurrency(entry.gstAmount)}
*Total Amount:* ${formatCurrency(entry.finalTotal)}
*Advance Paid:* ${formatCurrency(entry.paidAmount || 0)}
*Pending Balance:* ${formatCurrency(Math.max(0, entry.finalTotal - (entry.paidAmount || 0)))}
*Coverage:* ${coverageText}
${shopAddressMsg}
Thank you for your business!`;

    const fileName = `Vishwakarma_LED_Invoice_${entry.invoiceNumber}.pdf`;

    try {
      const doc = generateInvoiceDoc(entry);
      const pdfBlob = doc.output('blob');
      
      const cleanNumber = entry.whatsappNumber.replace(/\D/g, '');
      const finalNumber = cleanNumber.length === 10 ? `91${cleanNumber}` : cleanNumber;
      
      const file = new File([pdfBlob], fileName, { type: 'application/pdf' });
      
      // Attempt native share if supported (Mobile devices)
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: 'Tax Invoice',
            text: message
          });
          return; // Stop here if share was successful
        } catch (shareErr) {
          console.log("Share failed or cancelled, falling back...", shareErr);
        }
      }
      
      const encodedMessage = encodeURIComponent(message);

      // Download the PDF directly for Desktop fallback
      doc.save(fileName);
      
      // Open WhatsApp directly without any delay to bypass popup blockers
      window.open(`https://wa.me/${finalNumber}?text=${encodedMessage}`, '_blank');
      
      setTimeout(() => {
        alert('✅ Invoice PDF Download ho gaya hai!\n\nDesktop security ki wajah se PDF automatic WhatsApp me attach nahi hota. Kripya chat me "Attachment (📎)" par click karke PDF bhej dein.');
      }, 1000);
      
    } catch (err) {
      console.error("Error generating invoice or opening WhatsApp", err);
      // Failsafe simple wa.me fallback
      const cleanNumber = entry.whatsappNumber.replace(/\D/g, '');
      const finalNumber = cleanNumber.length === 10 ? `91${cleanNumber}` : cleanNumber;
      const encodedMessage = encodeURIComponent(message);
      window.open(`https://wa.me/${finalNumber}?text=${encodedMessage}`, '_blank');
    }
  };

  const downloadPDF = (entry: typeof entries[0]) => {
    const doc = generateInvoiceDoc(entry);
    doc.save(`Vishwakarma_LED_Invoice_${entry.invoiceNumber}.pdf`);
  };

  const exportToExcel = () => {
    const data = filteredEntries.map((e) => ({
      Date: format(new Date(e.date), 'dd-MM-yyyy HH:mm'),
      'Invoice No': e.invoiceNumber,
      Customer: e.username,
      Product: e.productName,
      Quantity: e.quantity,
      Price: e.price,
      'Discount %': e.discountPercentage || 0,
      'Discount Amt': e.discountAmount || 0,
      'Subtotal': e.totalAmount,
      'GST %': e.gstPercentage,
      'GST Amount': e.gstAmount,
      'Final Total': e.finalTotal,
      'Paid Amount': e.paidAmount || 0,
      'Pending Amount': e.pendingAmount ?? e.finalTotal,
      Status: getInvoiceStatus(e),
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Entries');
    XLSX.writeFile(wb, 'business_entries.xlsx');
  };

  const subtotal = (Number(quantity) || 0) * (Number(price) || 0);
  const calculatedDiscount = (subtotal * (Number(discountPercentage) || 0)) / 100;
  const calculatedTotalAfterDiscount = subtotal - calculatedDiscount;
  const calculatedGST = (calculatedTotalAfterDiscount * (Number(gstPercentage) || 0)) / 100;
  const calculatedFinal = calculatedTotalAfterDiscount + calculatedGST;
  const calculatedPending = Math.max(0, calculatedFinal - (Number(paidAmount) || 0));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Entries</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Manage your product entries and generate invoices.
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button variant="outline" onClick={exportToExcel} className="flex-1 sm:flex-none">
            <FileDown className="w-4 h-4 mr-2" />
            Export Excel
          </Button>
          <Button onClick={() => setIsFormOpen(!isFormOpen)} className="flex-1 sm:flex-none">
            <Plus className="w-4 h-4 mr-2" />
            New Entry
          </Button>
        </div>
      </div>

      {isFormOpen && (
        <Card>
          <CardHeader>
            <CardTitle>{editId ? 'Edit Entry' : 'Add New Entry'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="entryDate">Date</Label>
                  <Input
                    id="entryDate"
                    type="date"
                    value={entryDate}
                    onChange={(e) => setEntryDate(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="username">Customer Name</Label>
                  <Input
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="whatsappNumber">WhatsApp Number</Label>
                  <Input
                    id="whatsappNumber"
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="e.g. 9876543210"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="productName">Product Name</Label>
                  <Input
                    id="productName"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="warrantyType">Coverage Type</Label>
                  <select
                    id="warrantyType"
                    className="flex h-10 w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900"
                    value={warrantyType}
                    onChange={(e) => setWarrantyType(e.target.value as any)}
                  >
                    <option value="None">No Warranty/Guarantee</option>
                    <option value="Warranty">Warranty</option>
                    <option value="Guarantee">Guarantee</option>
                  </select>
                </div>
                {warrantyType !== 'None' && (
                  <div className="space-y-2">
                    <Label htmlFor="warranty">Duration</Label>
                    <Input
                      id="warranty"
                      value={warranty}
                      onChange={(e) => setWarranty(e.target.value)}
                      placeholder="e.g. 2 Years, 12 Months"
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    step="any"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="price">Price per Unit (₹)</Label>
                  <Input
                    id="price"
                    type="number"
                    min="0"
                    step="any"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="discount">Discount Percentage (%)</Label>
                  <Input
                    id="discount"
                    type="number"
                    min="0"
                    max="100"
                    step="any"
                    value={discountPercentage}
                    onChange={(e) => setDiscountPercentage(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gst">GST Percentage (%)</Label>
                  <Input
                    id="gst"
                    type="number"
                    min="0"
                    step="any"
                    value={gstPercentage}
                    onChange={(e) => setGstPercentage(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="paidAmount">Advance / Paid Amount (₹)</Label>
                  <Input
                    id="paidAmount"
                    type="number"
                    min="0"
                    step="any"
                    value={paidAmount}
                    onChange={(e) => setPaidAmount(e.target.value)}
                  />
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg dark:bg-gray-800/50 flex flex-col xl:flex-row gap-6 justify-between items-center border border-gray-100 dark:border-gray-800">
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-4 sm:gap-8 text-center sm:text-left w-full xl:w-auto">
                   <div>
                     <p className="text-xs text-gray-500 mb-1">Subtotal</p>
                     <p className="font-medium text-gray-900 dark:text-gray-100">{formatCurrency(subtotal)}</p>
                   </div>
                   <div>
                     <p className="text-xs text-orange-500 mb-1">Disc ({parseFloat(discountPercentage.toString() || '0')}%)</p>
                     <p className="font-medium text-orange-600 dark:text-orange-400">-{formatCurrency(calculatedDiscount)}</p>
                   </div>
                   <div>
                     <p className="text-xs text-gray-500 mb-1">GST ({parseFloat(gstPercentage.toString() || '0')}%)</p>
                     <p className="font-medium text-gray-900 dark:text-gray-100">+{formatCurrency(calculatedGST)}</p>
                   </div>
                   <div>
                     <p className="text-xs text-gray-500 mb-1">Final Total</p>
                     <p className="font-medium text-gray-900 dark:text-gray-100">{formatCurrency(calculatedFinal)}</p>
                   </div>
                   <div>
                     <p className="text-xs text-green-600 dark:text-green-500 mb-1">Paid</p>
                     <p className="font-semibold text-green-700 dark:text-green-400">{formatCurrency(Number(paidAmount) || 0)}</p>
                   </div>
                   <div>
                     <p className="text-xs text-red-500 mb-1">Pending</p>
                     <p className="font-bold text-red-600 dark:text-red-400">{formatCurrency(calculatedPending)}</p>
                   </div>
                </div>
                <div className="flex gap-2 w-full xl:w-auto">
                  <Button type="button" variant="ghost" onClick={resetForm} className="flex-1">
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1">
                    {editId ? 'Update Entry' : 'Save Entry'}
                  </Button>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
              <Input
                type="search"
                placeholder="Search entries..."
                className="pl-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                title="Filter by Date"
                className="w-full sm:w-auto"
              />
              {filterDate && (
                 <Button variant="ghost" size="sm" onClick={() => setFilterDate('')} className="px-2">
                   Clear
                 </Button>
              )}
              <Button
                variant="outline"
                size="icon"
                onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
                title={`Sort by Date: ${sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}`}
              >
                {sortOrder === 'desc' ? <ArrowDown className="w-4 h-4" /> : <ArrowUp className="w-4 h-4" />}
              </Button>
            </div>
          </div>
          <div className="text-sm text-gray-500 font-medium">
            Total Entries: {filteredEntries.length}
          </div>
        </div>
        <div className="overflow-x-auto hidden md:block">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-800/50 dark:text-gray-400 border-b border-gray-200 dark:border-gray-800">
              <tr>
                <th className="px-4 py-4 font-medium">Date & Inv No.</th>
                <th className="px-4 py-4 font-medium">Customer</th>
                <th className="px-4 py-4 font-medium">Product</th>
                <th className="px-4 py-4 font-medium text-right">Total</th>
                <th className="px-4 py-4 font-medium text-right text-green-600">Adv / Paid</th>
                <th className="px-4 py-4 font-medium text-right text-red-500">Pending</th>
                <th className="px-4 py-4 font-medium text-center">Status</th>
                <th className="px-4 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {filteredEntries.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center text-gray-500">
                    No entries found.
                  </td>
                </tr>
              ) : (
                filteredEntries.map((entry) => {
                  const status = getInvoiceStatus(entry);
                  return (
                    <tr key={entry.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/20 transition-colors">
                      <td className="px-4 py-4">
                        <div className="font-medium text-gray-900 dark:text-gray-100">{entry.invoiceNumber}</div>
                        <div className="text-xs text-gray-500">{format(new Date(entry.date), 'dd MMM yyyy')}</div>
                      </td>
                      <td className="px-4 py-4 font-medium text-gray-900 dark:text-gray-100">
                        {entry.username}
                      </td>
                      <td className="px-4 py-4 text-gray-600 dark:text-gray-300">
                        <div className="line-clamp-1">{entry.productName}</div>
                        <div className="text-xs text-gray-500">Qty: {entry.quantity}</div>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="font-semibold text-gray-900 dark:text-gray-100">{formatCurrency(entry.finalTotal)}</div>
                        <div className="text-xs text-gray-500">Inc. {entry.gstPercentage}% GST</div>
                      </td>
                      <td className="px-4 py-4 text-right font-medium text-green-600 dark:text-green-500">
                        {formatCurrency(entry.paidAmount || 0)}
                      </td>
                      <td className="px-4 py-4 text-right font-bold text-red-600 dark:text-red-400">
                        {formatCurrency(entry.pendingAmount ?? entry.finalTotal)}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                          status === 'Paid' 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                            : status === 'Partial'
                            ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                            : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                        }`}>
                          {status}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => sendWhatsApp(entry)} title="Send on WhatsApp" className="w-8 h-8 hover:text-green-600 dark:hover:text-green-400">
                            <MessageCircle className="w-4 h-4 text-green-500" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => downloadPDF(entry)} title="Download Invoice" className="w-8 h-8">
                            <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(entry)} title="Edit Entry" className="w-8 h-8 hover:text-blue-600 dark:hover:text-blue-400">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => deleteEntry(entry.id)} title="Delete Entry" className="w-8 h-8 hover:text-red-600 dark:hover:text-red-400">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="md:hidden divide-y divide-gray-200 dark:divide-gray-800">
          {filteredEntries.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-sm">
              No entries found.
            </div>
          ) : (
            filteredEntries.map((entry) => {
              const status = getInvoiceStatus(entry);
              return (
                <div key={entry.id} className="p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-semibold text-gray-900 dark:text-gray-100 text-base block">{entry.username}</span>
                      <span className="text-xs text-gray-500 font-medium">{entry.invoiceNumber} &bull; {format(new Date(entry.date), 'dd MMM yyyy')}</span>
                    </div>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wider ${
                      status === 'Paid' 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                        : status === 'Partial'
                        ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                        : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                    }`}>
                      {status}
                    </span>
                  </div>
                  
                  <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-md text-sm">
                    <p className="font-medium text-gray-900 dark:text-gray-100 line-clamp-1">{entry.productName}</p>
                    <div className="flex justify-between mt-1 text-gray-500">
                      <span>Qty: {entry.quantity}</span>
                      <span>Total: {formatCurrency(entry.finalTotal)}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex gap-4">
                      <div>
                        <p className="text-[10px] text-gray-500 uppercase font-semibold">Adv/Paid</p>
                        <p className="font-medium text-green-600 dark:text-green-500 text-sm">{formatCurrency(entry.paidAmount || 0)}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-500 uppercase font-semibold">Pending</p>
                        <p className="font-bold text-red-600 dark:text-red-400 text-sm">{formatCurrency(entry.pendingAmount ?? entry.finalTotal)}</p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => sendWhatsApp(entry)} title="Send on WhatsApp" className="w-8 h-8 text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20">
                        <MessageCircle className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => downloadPDF(entry)} title="Download Invoice" className="w-8 h-8">
                        <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(entry)} title="Edit Entry" className="w-8 h-8 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => deleteEntry(entry.id)} title="Delete Entry" className="w-8 h-8 hover:text-red-600 dark:hover:text-red-400">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </Card>
    </div>
  );
}
