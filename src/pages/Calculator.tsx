import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Label } from '../components/ui/Input';
import { Input } from '../components/ui/Input';
import { Calculator as CalcIcon, DollarSign, Percent, Plus, Delete } from 'lucide-react';

type Tab = 'math' | 'sales' | 'gst';

export default function CalculatorPage() {
  const [activeTab, setActiveTab] = useState<Tab>('sales');

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-10">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 flex items-center justify-center">
          <CalcIcon className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Smart Calculator</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">All-in-one calculator for math, sales profit, and GST</p>
        </div>
      </div>

      <div className="flex space-x-1 bg-gray-100/50 dark:bg-gray-800/50 p-1 rounded-xl">
        <button
          onClick={() => setActiveTab('sales')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-lg transition-all ${
            activeTab === 'sales'
              ? 'bg-white text-blue-600 shadow-sm dark:bg-gray-800 dark:text-blue-400'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/50 dark:text-gray-400 dark:hover:bg-gray-700/50 dark:hover:text-gray-200'
          }`}
        >
          <DollarSign className="w-4 h-4" />
          Daily Sales & Profit
        </button>
        <button
          onClick={() => setActiveTab('math')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-lg transition-all ${
            activeTab === 'math'
              ? 'bg-white text-blue-600 shadow-sm dark:bg-gray-800 dark:text-blue-400'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/50 dark:text-gray-400 dark:hover:bg-gray-700/50 dark:hover:text-gray-200'
          }`}
        >
          <Plus className="w-4 h-4" />
          Math Calculator
        </button>
        <button
          onClick={() => setActiveTab('gst')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-lg transition-all ${
            activeTab === 'gst'
              ? 'bg-white text-blue-600 shadow-sm dark:bg-gray-800 dark:text-blue-400'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/50 dark:text-gray-400 dark:hover:bg-gray-700/50 dark:hover:text-gray-200'
          }`}
        >
          <Percent className="w-4 h-4" />
          Quick GST
        </button>
      </div>

      {activeTab === 'sales' && <SalesProfitCalculator />}
      {activeTab === 'math' && <StandardCalculator />}
      {activeTab === 'gst' && <DirectGSTCalculator />}
    </div>
  );
}

function StandardCalculator() {
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('');

  const appendToExpression = (val: string) => {
    setExpression((prev) => prev + val);
  };

  const calculateResult = () => {
    try {
      if (!expression) return;
      // Note: usage of Function is safer alternative to direct eval with limited scope, though simple expression parser is ideal.
      // Doing basic math evaluation
      const cleanExpr = expression.replace(/[^0-9+\-*/().]/g, '');
      const evaluated = new Function('return ' + cleanExpr)();
      
      // Fix float rounding issues conceptually
      const rounded = Math.round(evaluated * 1000000) / 1000000;
      setResult(rounded.toString());
    } catch (e) {
      setResult('Error');
    }
  };

  const clear = () => {
    setExpression('');
    setResult('');
  };

  const backspace = () => {
    setExpression((prev) => prev.slice(0, -1));
  };

  const buttons = [
    '(', ')', '%', 'C',
    '7', '8', '9', '/',
    '4', '5', '6', '*',
    '1', '2', '3', '-',
    '0', '.', '=', '+'
  ];

  const handleButtonClick = (btn: string) => {
    if (btn === 'C') clear();
    else if (btn === '=') calculateResult();
    else if (btn === '%') {
        try {
            const cleanExpr = expression.replace(/[^0-9+\-*/().]/g, '');
            const evaluated = new Function('return ' + cleanExpr)();
            const perc = evaluated / 100;
            setExpression(perc.toString());
            setResult(perc.toString());
        } catch { setResult('Error'); }
    }
    else appendToExpression(btn);
  };

  return (
    <Card className="max-w-md mx-auto shadow-xl border-t-4 border-t-blue-500">
      <CardContent className="p-6">
        <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4 mb-6 mt-2 relative min-h-[100px] flex flex-col justify-end text-right border dark:border-gray-800 shadow-inner overflow-hidden">
            <div className="text-gray-500 dark:text-gray-400 text-lg mb-1 break-all flex items-center justify-end min-h-[28px]">
                {expression || '0'}
                {expression && (
                    <button onClick={backspace} className="ml-2 text-gray-400 hover:text-red-500"><Delete className="w-4 h-4" /></button>
                )}
            </div>
            <div className="text-4xl font-bold text-gray-900 dark:text-gray-100 truncate">
               {result || '0'}
            </div>
        </div>

        <div className="grid grid-cols-4 gap-3">
          {buttons.map((btn) => (
            <button
              key={btn}
              onClick={() => handleButtonClick(btn)}
              className={`
                h-14 rounded-xl text-xl font-medium transition-all active:scale-95 flex items-center justify-center
                ${['/', '*', '-', '+', '='].includes(btn) 
                  ? btn === '=' 
                    ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md' 
                    : 'bg-blue-100 text-blue-700 hover:bg-blue-200 dark:bg-blue-900/40 dark:text-blue-300' 
                  : btn === 'C' ? 'bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30'
                  : 'bg-white border text-gray-800 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-700'}
              `}
            >
              {btn}
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function SalesProfitCalculator() {
  const [qty, setQty] = useState<number | ''>(10);
  const [costPrice, setCostPrice] = useState<number | ''>(50); // per unit
  const [sellPrice, setSellPrice] = useState<number | ''>(100); // per unit
  const [gstRate, setGstRate] = useState<number>(18);
  const [isInclusive, setIsInclusive] = useState<boolean>(true); // is selling price inclusive of GST?

  const dQty = Number(qty) || 0;
  const dCost = Number(costPrice) || 0;
  const dSell = Number(sellPrice) || 0;
  const dGst = Number(gstRate) || 0;

  // Total Sales Revenue (Gross)
  const totalRevenue = dQty * dSell;
  // Total Cost
  const totalCost = dQty * dCost;

  // Let's calculate GST applied on the sales
  let gstAmount = 0;
  let netRevenue = 0; // Revenue after deducting GST (actual money kept)
  
  if (isInclusive) {
      // Selling price INCLUDES GST
      const baseTotal = totalRevenue / (1 + dGst / 100);
      gstAmount = totalRevenue - baseTotal;
      netRevenue = baseTotal;
  } else {
      // Selling price EXCLUDES GST
      gstAmount = (totalRevenue * dGst) / 100;
      netRevenue = totalRevenue; // kept revenue is just the base selling price
  }

  // Final total billed to customer
  const totalCustomerBill = isInclusive ? totalRevenue : (totalRevenue + gstAmount);
  
  // Net Profit = Money kept from sale - Cost
  const netProfit = netRevenue - totalCost;
  const profitMargin = netRevenue > 0 ? (netProfit / netRevenue) * 100 : 0;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(val);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
      <Card>
        <CardHeader>
          <CardTitle>Sales Input</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
           <div className="space-y-2">
             <Label>Product / Item Name</Label>
             <Input placeholder="e.g. 9W LED Bulb" />
           </div>
           <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Quantity Sold</Label>
                <Input type="number" min="0" value={qty} onChange={e => setQty(Number(e.target.value) || '')} placeholder="e.g. 100 bulbs" />
              </div>
              <div className="space-y-2">
                <Label>GST Rate (%)</Label>
                <select 
                   className="flex h-10 w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900"
                   value={gstRate}
                   onChange={e => setGstRate(Number(e.target.value))}
                >
                    <option value="5">5%</option>
                    <option value="12">12%</option>
                    <option value="18">18%</option>
                    <option value="28">28%</option>
                </select>
              </div>
           </div>

           <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Cost Price (Per Unit)</Label>
                <div className="relative">
                    <span className="absolute left-3 top-2.5 text-gray-500">₹</span>
                    <Input type="number" className="pl-7" min="0" value={costPrice} onChange={e => setCostPrice(Number(e.target.value) || '')} placeholder="Your purchase price" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Selling Price (Per Unit)</Label>
                <div className="relative">
                    <span className="absolute left-3 top-2.5 text-gray-500">₹</span>
                    <Input type="number" className="pl-7" min="0" value={sellPrice} onChange={e => setSellPrice(Number(e.target.value) || '')} placeholder="Sale price" />
                </div>
              </div>
           </div>

           <div className="space-y-2 pt-2 border-t dark:border-gray-800">
               <Label>Is Selling Price GST Inclusive?</Label>
               <div className="flex rounded-lg shadow-sm">
                <button
                  onClick={() => setIsInclusive(true)}
                  className={`flex-1 py-2 text-sm font-medium rounded-l-lg border transition-colors ${
                    isInclusive
                      ? 'bg-blue-50 border-blue-600 text-blue-700 z-10 dark:bg-blue-900/40 dark:border-blue-500 dark:text-blue-400'
                      : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300'
                  }`}
                >
                  Yes, Inclusive
                </button>
                <button
                  onClick={() => setIsInclusive(false)}
                  className={`flex-1 py-2 text-sm font-medium rounded-r-lg border -ml-px transition-colors ${
                    !isInclusive
                      ? 'bg-blue-50 border-blue-600 text-blue-700 z-10 dark:bg-blue-900/40 dark:border-blue-500 dark:text-blue-400'
                      : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300'
                  }`}
                >
                  No, Exclusive
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                  {isInclusive ? 'Customer pays the exact selling price. GST is extracted from it.' : 'GST will be added on top of the selling price.'}
              </p>
           </div>
        </CardContent>
      </Card>

      <Card className="bg-indigo-50/50 dark:bg-indigo-900/10 border-indigo-100 dark:border-indigo-900/30">
        <CardHeader>
           <CardTitle>Profit & Bill Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
           
           <div className="space-y-4">
               <div className="flex justify-between items-center px-4 py-3 bg-white dark:bg-gray-800 rounded-lg border dark:border-gray-700 shadow-sm">
                   <div className="text-gray-600 dark:text-gray-400 text-sm">Total Cost of Goods <br/><span className="text-xs">({dQty} x ₹{dCost})</span></div>
                   <div className="font-semibold text-lg text-gray-900 dark:text-gray-100">{formatCurrency(totalCost)}</div>
               </div>

               <div className="flex justify-between items-center px-4 py-3 bg-white dark:bg-gray-800 rounded-lg border dark:border-gray-700 shadow-sm relative overflow-hidden">
                   <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-400"></div>
                   <div className="text-gray-600 dark:text-gray-400 text-sm">GST Applied <span className="font-bold">({dGst}%)</span></div>
                   <div className="font-semibold text-lg text-gray-900 dark:text-gray-100">{formatCurrency(gstAmount)}</div>
               </div>

               <div className="flex justify-between items-center px-4 py-4 bg-white dark:bg-gray-800 rounded-lg border dark:border-gray-700 shadow-sm relative overflow-hidden">
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-green-500"></div>
                   <div>
                       <div className="text-gray-900 dark:text-gray-100 font-medium">Net Profit</div>
                       <div className="text-xs text-gray-500">After deducting Cost & GST</div>
                   </div>
                   <div className="text-right">
                       <div className={`font-bold text-2xl ${netProfit >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                           {formatCurrency(netProfit)}
                       </div>
                       <div className="text-xs text-gray-500">{profitMargin.toFixed(1)}% margin</div>
                   </div>
               </div>
           </div>

           <div className="mt-6 pt-4 border-t border-indigo-200 dark:border-indigo-800/50">
               <div className="flex justify-between items-end">
                   <div>
                       <div className="text-indigo-800 dark:text-indigo-300 font-semibold text-sm mb-1">Total Bill Amount</div>
                       <div className="text-xs text-indigo-600/80 dark:text-indigo-400 text-balance">The gross amount the customer has to pay you.</div>
                   </div>
                   <div className="text-3xl font-black text-indigo-700 dark:text-indigo-400">
                       {formatCurrency(totalCustomerBill)}
                   </div>
               </div>
           </div>

        </CardContent>
      </Card>
    </div>
  );
}

function DirectGSTCalculator() {
  const [amount, setAmount] = useState<number | ''>('');
  const [gstPercentage, setGstPercentage] = useState<number>(18);
  const [mode, setMode] = useState<'exclusive' | 'inclusive'>('exclusive');

  const gstRates = [5, 12, 18, 28];

  const calculateGST = () => {
    const numAmount = Number(amount) || 0;
    const rate = Number(gstPercentage);

    if (mode === 'exclusive') {
      const gstAmount = (numAmount * rate) / 100;
      const totalAmount = numAmount + gstAmount;
      return { base: numAmount, gst: gstAmount, total: totalAmount };
    } else {
      const baseAmount = numAmount / (1 + rate / 100);
      const gstAmount = numAmount - baseAmount;
      return { base: baseAmount, gst: gstAmount, total: numAmount };
    }
  };

  const results = calculateGST();
  const formatCurrency = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 }).format(value);

  return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle>Pure GST Mode</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <Label>Calculation Mode</Label>
              <div className="flex rounded-lg shadow-sm">
                <button
                  onClick={() => setMode('exclusive')}
                  className={`flex-1 py-2 text-sm font-medium rounded-l-lg border transition-colors ${
                    mode === 'exclusive'
                      ? 'bg-blue-50 border-blue-600 text-blue-700 dark:bg-blue-900/40 dark:border-blue-500 dark:text-blue-400 z-10'
                      : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300'
                  }`}
                >
                  Add GST (+Tax)
                </button>
                <button
                  onClick={() => setMode('inclusive')}
                  className={`flex-1 py-2 text-sm font-medium rounded-r-lg border -ml-px transition-colors ${
                    mode === 'inclusive'
                      ? 'bg-blue-50 border-blue-600 text-blue-700 dark:bg-blue-900/40 dark:border-blue-500 dark:text-blue-400 z-10'
                      : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300'
                  }`}
                >
                  Remove GST (-Tax)
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Amount (₹)</Label>
              <Input
                id="amount"
                type="number"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value ? Number(e.target.value) : '')}
                placeholder="Enter base amount"
                className="text-lg"
              />
            </div>

            <div className="space-y-3">
              <Label>GST Rate (%)</Label>
              <div className="flex flex-wrap gap-2">
                {gstRates.map((rate) => (
                  <button
                    key={rate}
                    onClick={() => setGstPercentage(rate)}
                    className={`px-4 py-2 rounded-md text-sm font-medium border transition-colors ${
                      gstPercentage === rate
                        ? 'bg-blue-600 border-blue-600 text-white dark:bg-blue-600 dark:text-white'
                        : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100 dark:bg-gray-800/50 dark:border-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {rate}%
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-blue-50/50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-900/30">
          <CardHeader>
            <CardTitle>Result</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Base Amount</p>
                  <p className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                    {formatCurrency(results.base)}
                  </p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Total GST ({gstPercentage}%)</p>
                  <p className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                    {formatCurrency(results.gst)}
                  </p>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4 shadow-sm">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-700 dark:text-gray-300">Total Amount</span>
                  <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {formatCurrency(results.total)}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
  );
}

