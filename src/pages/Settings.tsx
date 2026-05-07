import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Label } from '../components/ui/Input';
import { Input } from '../components/ui/Input';
import { Upload, Trash2, Image as ImageIcon, Save } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export default function Settings() {
  const { settings, updateSettings } = useAppContext();
  const [logo, setLogo] = useState<string | null>(null);
  const [signature, setSignature] = useState<string | null>(null);
  const [border, setBorder] = useState<string | null>(null);
  
  const [shopName, setShopName] = useState(settings.shopName);
  const [shopAddress, setShopAddress] = useState(settings.shopAddress);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setLogo(localStorage.getItem('invoice_logo'));
    setSignature(localStorage.getItem('invoice_signature'));
    setBorder(localStorage.getItem('invoice_border'));
  }, []);

  const handleSaveSettings = () => {
    setIsSaving(true);
    updateSettings({
      ...settings,
      shopName,
      shopAddress
    });
    setTimeout(() => setIsSaving(false), 500);
  };

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    key: 'invoice_logo' | 'invoice_signature' | 'invoice_border',
    setter: React.Dispatch<React.SetStateAction<string | null>>
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        localStorage.setItem(key, base64String);
        setter(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = (
    key: 'invoice_logo' | 'invoice_signature' | 'invoice_border',
    setter: React.Dispatch<React.SetStateAction<string | null>>
  ) => {
    localStorage.removeItem(key);
    setter(null);
  };

  const renderImageUploader = (
    title: string,
    description: string,
    image: string | null,
    storageKey: 'invoice_logo' | 'invoice_signature' | 'invoice_border',
    setter: React.Dispatch<React.SetStateAction<string | null>>
  ) => (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
        <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
      </CardHeader>
      <CardContent>
        {image ? (
          <div className="space-y-4">
            <div className="relative w-48 h-48 border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden bg-gray-50 flex items-center justify-center p-2">
              <img src={image} alt={title} className="max-w-full max-h-full object-contain" />
            </div>
            <Button variant="destructive" size="sm" onClick={() => removeImage(storageKey, setter)}>
              <Trash2 className="w-4 h-4 mr-2" />
              Remove Image
            </Button>
          </div>
        ) : (
          <div className="flex items-center justify-center w-full">
            <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 dark:hover:bg-bray-800 dark:bg-gray-800 hover:bg-gray-100 dark:border-gray-600 dark:hover:border-gray-500 dark:hover:bg-gray-700 transition-colors">
              <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
                <Upload className="w-8 h-8 mb-3 text-gray-400" />
                <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">SVG, PNG, JPG (MAX. 2MB)</p>
              </div>
              <input 
                type="file" 
                className="hidden" 
                accept="image/*" 
                onChange={(e) => handleImageUpload(e, storageKey, setter)} 
              />
            </label>
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Invoice Settings</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Customize your invoice appearance with your business details, logo, signature, and decorative border.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Business Details</CardTitle>
          <p className="text-sm text-gray-500 dark:text-gray-400">These details will appear on every invoice.</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="shopName">Shop Name</Label>
            <Input 
              id="shopName" 
              value={shopName} 
              onChange={(e) => setShopName(e.target.value)} 
              placeholder="e.g. VISHWAKARMA LED"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="shopAddress">Shop Address</Label>
            <textarea
              id="shopAddress"
              className="flex min-h-[80px] w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900"
              value={shopAddress}
              onChange={(e) => setShopAddress(e.target.value)}
              placeholder="Enter your complete shop address here..."
            />
          </div>
          <Button onClick={handleSaveSettings} disabled={isSaving}>
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save Details'}
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {renderImageUploader(
          'Company Logo',
          'Appears at the top left of the invoice. For best results, use a PNG with a transparent background.',
          logo,
          'invoice_logo',
          setLogo
        )}

        {renderImageUploader(
          'Signature',
          'Appears at the bottom right. A clear photo or scan of your signature works best.',
          signature,
          'invoice_signature',
          setSignature
        )}

        {renderImageUploader(
          'Decorative Border',
          'Sets a custom background border. If uploaded, it will replace the default blue and pink border.',
          border,
          'invoice_border',
          setBorder
        )}
      </div>
    </div>
  );
}
