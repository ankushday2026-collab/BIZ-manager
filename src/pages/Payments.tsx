import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Label } from '../components/ui/Input';
import { formatCurrency } from '../lib/utils';
import { Search, IndianRupee, History } from 'lucide-react';
import { format } from 'date-fns';

export default function Payments() {
  const { entries, payments, addPayment } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  
  // Payment Modal State
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number | ''>('');
  const [paymentDate, setPaymentDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
  const [showHistoryFor, setShowHistoryFor] = useState<string | null>(null);

  // Derive users from entries
  const users = useMemo(() => {
    const userMap = new Map<string, { username: string; totalAmount: number; paidAmount: number }>();
    
    // Calculate total invoiced per user
    entries.forEach(entry => {
      const existing = userMap.get(entry.username);
      if (existing) {
        existing.totalAmount += entry.finalTotal;
      } else {
        userMap.set(entry.username, {
          username: entry.username,
          totalAmount: entry.finalTotal,
          paidAmount: 0 // Initialize to 0, calculate next
        });
      }
    });

    // Add standalone users from payments who might not have entries anymore
    payments.forEach(payment => {
      if (!userMap.has(payment.username)) {
         userMap.set(payment.username, {
          username: payment.username,
          totalAmount: 0,
          paidAmount: 0
        });
      }
    });

    // Calculate upfront entry paid amounts
    entries.forEach(entry => {
      const user = userMap.get(entry.username);
      if (user) {
        user.paidAmount += (entry.paidAmount || 0);
      }
    });

    // Calculate additional ledger payments
    payments.forEach(payment => {
      const user = userMap.get(payment.username);
      if (user) {
        user.paidAmount += payment.amount;
      }
    });

    return Array.from(userMap.values()).map(user => ({
      ...user,
      pendingAmount: Math.max(0, user.totalAmount - user.paidAmount),
      status: user.paidAmount >= user.totalAmount && user.totalAmount > 0 ? 'Complete' : 'Pending',
    }));
  }, [entries, payments]);

  const filteredUsers = users.filter(u => u.username.toLowerCase().includes(searchTerm.toLowerCase()));

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedUser && paymentAmount !== '') {
      addPayment(selectedUser, Number(paymentAmount), new Date(paymentDate).toISOString());
      setSelectedUser(null);
      setPaymentAmount('');
    }
  };

  const getPaymentHistory = (username: string) => {
    return payments.filter(p => p.username === username).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Payments</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Track customer balances and record new payments.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2">
          <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center gap-4">
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
              <Input
                type="search"
                placeholder="Search customers..."
                className="pl-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="overflow-x-auto hidden md:block">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-800/50 dark:text-gray-400 border-b border-gray-200 dark:border-gray-800">
                <tr>
                  <th className="px-6 py-4 font-medium">Customer</th>
                  <th className="px-6 py-4 font-medium text-right">Total Invoiced</th>
                  <th className="px-6 py-4 font-medium text-right text-green-600 dark:text-green-500">Paid Amount</th>
                  <th className="px-6 py-4 font-medium text-right text-red-600 dark:text-red-500">Pending Amount</th>
                  <th className="px-6 py-4 font-medium text-center">Status</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                      No customers found.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user.username} className={`hover:bg-gray-50/50 dark:hover:bg-gray-800/20 transition-colors ${selectedUser === user.username ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}>
                      <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-100">
                        {user.username}
                      </td>
                      <td className="px-6 py-4 text-right tabular-nums">
                        {formatCurrency(user.totalAmount)}
                      </td>
                      <td className="px-6 py-4 text-right font-medium text-green-600 dark:text-green-500 tabular-nums">
                        {formatCurrency(user.paidAmount)}
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-red-600 dark:text-red-400 tabular-nums">
                        {formatCurrency(user.pendingAmount)}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          user.status === 'Complete' 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                        }`}>
                          {user.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                           <Button variant="ghost" size="icon" onClick={() => setShowHistoryFor(showHistoryFor === user.username ? null : user.username)} title="Payment History">
                            <History className="w-4 h-4 text-gray-500 hover:text-gray-900 dark:hover:text-gray-100" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            disabled={user.status === 'Complete'}
                            onClick={() => {
                              setSelectedUser(user.username);
                              setPaymentAmount(user.pendingAmount || ''); // Default to full pending
                              setShowHistoryFor(null);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                          >
                            <IndianRupee className="w-3.5 h-3.5 mr-1.5" />
                            Pay
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="md:hidden divide-y divide-gray-200 dark:divide-gray-800">
            {filteredUsers.length === 0 ? (
              <div className="p-8 text-center text-gray-500 text-sm">
                No customers found.
              </div>
            ) : (
              filteredUsers.map((user) => (
                <div key={user.username} className={`p-4 space-y-3 ${selectedUser === user.username ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}>
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-gray-900 dark:text-gray-100 text-base">{user.username}</span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wider ${
                      user.status === 'Complete' 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                    }`}>
                      {user.status}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="bg-gray-50 dark:bg-gray-800/50 p-2 rounded-md">
                      <p className="text-gray-500 text-xs mb-0.5">Total</p>
                      <p className="font-medium text-gray-900 dark:text-gray-100">{formatCurrency(user.totalAmount)}</p>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-800/50 p-2 rounded-md">
                      <p className="text-gray-500 text-xs mb-0.5">Paid</p>
                      <p className="font-medium text-green-600 dark:text-green-500">{formatCurrency(user.paidAmount)}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between pt-2">
                    <div>
                      <p className="text-gray-500 text-xs mb-0.5">Pending</p>
                      <p className="font-bold text-red-600 dark:text-red-400">{formatCurrency(user.pendingAmount)}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => setShowHistoryFor(showHistoryFor === user.username ? null : user.username)}>
                        <History className="w-4 h-4 mr-1.5 text-gray-500" />
                        History
                      </Button>
                      <Button 
                        size="sm"
                        disabled={user.status === 'Complete'}
                        onClick={() => {
                          setSelectedUser(user.username);
                          setPaymentAmount(user.pendingAmount || ''); 
                          setShowHistoryFor(null);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      >
                        <IndianRupee className="w-4 h-4 mr-1.5" />
                        Pay
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <div className="space-y-6">
          {selectedUser && (
            <Card className="border-blue-200 dark:border-blue-900 shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Record Payment</CardTitle>
                <p className="text-sm text-gray-500">For {selectedUser}</p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handlePaymentSubmit} className="space-y-4">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Amount (₹)</Label>
                      <Input
                        type="number"
                        min="1"
                        placeholder="0.00"
                        value={paymentAmount}
                        onChange={(e) => setPaymentAmount(e.target.value ? Number(e.target.value) : '')}
                        required
                        className="text-lg font-semibold"
                        autoFocus
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Date</Label>
                      <Input
                        type="date"
                        value={paymentDate}
                        onChange={(e) => setPaymentDate(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" onClick={() => setSelectedUser(null)} className="flex-1">
                      Cancel
                    </Button>
                    <Button type="submit" className="flex-1 bg-green-600 hover:bg-green-700 text-white border-transparent">
                      Confirm
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {showHistoryFor && (
            <Card>
              <CardHeader className="pb-3 border-b flex flex-row items-center justify-between">
                <div>
                   <CardTitle className="text-lg">History</CardTitle>
                   <p className="text-sm text-gray-500">{showHistoryFor}</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setShowHistoryFor(null)}>Close</Button>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-gray-100 dark:divide-gray-800 max-h-[400px] overflow-y-auto">
                  {getPaymentHistory(showHistoryFor).length === 0 ? (
                    <div className="p-6 text-center text-sm text-gray-500">No payment history.</div>
                  ) : (
                    getPaymentHistory(showHistoryFor).map((payment) => (
                      <div key={payment.id} className="p-4 flex justify-between items-center hover:bg-gray-50 dark:hover:bg-gray-800/30">
                        <div>
                          <div className="font-medium text-gray-900 dark:text-gray-100">{formatCurrency(payment.amount)}</div>
                          <div className="text-xs text-gray-500">{format(new Date(payment.date), 'dd MMM yyyy, HH:mm')}</div>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                          <IndianRupee className="w-4 h-4 text-green-600 dark:text-green-500" />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          )}
          
          {!selectedUser && !showHistoryFor && (
            <Card className="bg-gray-50 dark:bg-gray-900/50 border-dashed border-2">
              <CardContent className="p-8 text-center text-gray-500 flex flex-col items-center justify-center space-y-3">
                <IndianRupee className="w-8 h-8 text-gray-400" />
                <p className="text-sm">Select a customer from the table to record a payment or view history.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
