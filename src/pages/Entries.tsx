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
import { FileDown, FileText, Search, Plus, Trash2, Edit } from 'lucide-react';

export default function Entries() {
  const { entries, addEntry, updateEntry, deleteEntry, payments } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  // Form state
  const [editId, setEditId] = useState<string | null>(null);
  const [entryDate, setEntryDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
  const [username, setUsername] = useState('');
  const [productName, setProductName] = useState('');
  const [quantity, setQuantity] = useState<number | ''>('');
  const [price, setPrice] = useState<number | ''>('');
  const [gstPercentage, setGstPercentage] = useState<number | ''>(18);
  const [paidAmount, setPaidAmount] = useState<number | ''>(0);

  const filteredEntries = entries.filter(
    (e) =>
      e.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const resetForm = () => {
    setEntryDate(format(new Date(), 'yyyy-MM-dd'));
    setUsername('');
    setProductName('');
    setQuantity('');
    setPrice('');
    setPaidAmount(0);
    setEditId(null);
    setIsFormOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryDate || !username || !productName || quantity === '' || price === '' || gstPercentage === '') return;
    
    const entryData = {
      date: new Date(entryDate).toISOString(),
      username,
      productName,
      quantity: Number(quantity),
      price: Number(price),
      gstPercentage: Number(gstPercentage),
      paidAmount: Number(paidAmount) || 0,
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
    setProductName(entry.productName);
    setQuantity(entry.quantity);
    setPrice(entry.price);
    setGstPercentage(entry.gstPercentage);
    setPaidAmount(entry.paidAmount || 0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getInvoiceStatus = (entry: typeof entries[0]) => {
    const paid = entry.paidAmount || 0;
    const final = entry.finalTotal;
    if (paid >= final && final > 0) return 'Paid';
    if (paid > 0) return 'Partial';
    return 'Unpaid';
  };

  const downloadPDF = (entry: typeof entries[0]) => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('INVOICE', 105, 20, { align: 'center' });
    
    doc.setFontSize(12);
    doc.text(`Invoice No: ${entry.invoiceNumber}`, 20, 40);
    doc.text(`Date: ${format(new Date(entry.date), 'dd MMM yyyy')}`, 20, 50);
    doc.text(`Customer: ${entry.username}`, 20, 60);

    autoTable(doc, {
      startY: 70,
      head: [['Product', 'Qty', 'Rate', 'GST', 'Total', 'Paid', 'Pending']],
      body: [
        [
          entry.productName,
          entry.quantity,
          formatCurrency(entry.price),
          `${entry.gstPercentage}%`,
          formatCurrency(entry.finalTotal),
          formatCurrency(entry.paidAmount || 0),
          formatCurrency(entry.pendingAmount ?? entry.finalTotal),
        ],
      ],
    });

    doc.save(`${entry.invoiceNumber}.pdf`);
  };

  const exportToExcel = () => {
    const data = filteredEntries.map((e) => ({
      Date: format(new Date(e.date), 'dd-MM-yyyy HH:mm'),
      'Invoice No': e.invoiceNumber,
      Customer: e.username,
      Product: e.productName,
      Quantity: e.quantity,
      Price: e.price,
      'Total Amount': e.totalAmount,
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

  const calculatedTotal = (Number(quantity) || 0) * (Number(price) || 0);
  const calculatedGST = (calculatedTotal * (Number(gstPercentage) || 0)) / 100;
  const calculatedFinal = calculatedTotal + calculatedGST;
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
                  <Label htmlFor="productName">Product Name</Label>
                  <Input
                    id="productName"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value ? Number(e.target.value) : '')}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="price">Price per Unit (₹)</Label>
                  <Input
                    id="price"
                    type="number"
                    min="0"
                    value={price}
                    onChange={(e) => setPrice(e.target.value ? Number(e.target.value) : '')}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gst">GST Percentage (%)</Label>
                  <Input
                    id="gst"
                    type="number"
                    min="0"
                    value={gstPercentage}
                    onChange={(e) => setGstPercentage(e.target.value ? Number(e.target.value) : '')}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="paidAmount">Amount Paid Now (₹)</Label>
                  <Input
                    id="paidAmount"
                    type="number"
                    min="0"
                    value={paidAmount}
                    onChange={(e) => setPaidAmount(e.target.value ? Number(e.target.value) : '')}
                  />
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg dark:bg-gray-800/50 flex flex-col xl:flex-row gap-6 justify-between items-center border border-gray-100 dark:border-gray-800">
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 sm:gap-8 text-center sm:text-left w-full xl:w-auto">
                   <div>
                     <p className="text-xs text-gray-500 mb-1">Subtotal</p>
                     <p className="font-medium text-gray-900 dark:text-gray-100">{formatCurrency(calculatedTotal)}</p>
                   </div>
                   <div>
                     <p className="text-xs text-gray-500 mb-1">GST</p>
                     <p className="font-medium text-gray-900 dark:text-gray-100">{formatCurrency(calculatedGST)}</p>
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
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex flex-col sm:flex-row justify-between items-center gap-4">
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
                <th className="px-4 py-4 font-medium text-right text-green-600">Paid</th>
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
                        <p className="text-[10px] text-gray-500 uppercase font-semibold">Paid</p>
                        <p className="font-medium text-green-600 dark:text-green-500 text-sm">{formatCurrency(entry.paidAmount || 0)}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-500 uppercase font-semibold">Pending</p>
                        <p className="font-bold text-red-600 dark:text-red-400 text-sm">{formatCurrency(entry.pendingAmount ?? entry.finalTotal)}</p>
                      </div>
                    </div>
                    <div className="flex gap-1">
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
