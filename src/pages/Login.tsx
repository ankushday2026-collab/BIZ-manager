import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Label } from '../components/ui/Input';
import { Package2 } from 'lucide-react';

interface LoginProps {
  onLogin: () => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simple hardcoded PIN for admin access
    if (pin === '1234' || pin === 'admin') {
      window.localStorage.setItem('isAdminLoggedIn', 'true');
      onLogin();
    } else {
      setError('Invalid PIN. Use 1234 or admin.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto bg-blue-100 p-3 rounded-full w-fit dark:bg-blue-900/30">
            <Package2 className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <CardTitle className="text-2xl font-bold">Admin Login</CardTitle>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Enter PIN to access the management system
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="pin">Access PIN</Label>
              <Input
                id="pin"
                type="password"
                placeholder="Enter PIN..."
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setError('');
                }}
                className={error ? 'border-red-500 focus:ring-red-500' : ''}
              />
              {error && <p className="text-sm text-red-500 font-medium">{error}</p>}
            </div>
            <Button type="submit" className="w-full">
              Login
            </Button>
            <div className="text-center text-xs text-gray-400">
              Demo PIN: 1234
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
