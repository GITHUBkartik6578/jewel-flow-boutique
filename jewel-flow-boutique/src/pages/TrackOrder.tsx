import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Truck, CheckCircle, Clock, Search, MapPin, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';

interface TrackStep { label: string; desc: string; done: boolean; active: boolean; icon: React.ElementType; }

const TrackOrder = () => {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [orderId, setOrderId] = useState('');
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async () => {
    if (!orderId.trim()) return;
    setLoading(true); setError(''); setOrder(null);
    try {
      const res = await fetch(`http://localhost:4000/api/orders/${orderId.trim()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) { setError('Order not found. Please check your Order ID.'); return; }
      const data = await res.json();
      setOrder(data.order);
    } catch { setError('Failed to fetch order. Please try again.'); }
    finally { setLoading(false); }
  };

  const getSteps = (status: string): TrackStep[] => {
    const seq = ['pending', 'confirmed', 'shipped', 'delivered'];
    const idx = seq.indexOf(status);
    return [
      { label: 'Order Placed', desc: 'Your order has been received', done: idx >= 0, active: idx === 0, icon: Clock },
      { label: 'Order Confirmed', desc: 'Your order is being prepared', done: idx >= 1, active: idx === 1, icon: CheckCircle },
      { label: 'Shipped', desc: 'Your order is on the way', done: idx >= 2, active: idx === 2, icon: Truck },
      { label: 'Delivered', desc: 'Your order has been delivered', done: idx >= 3, active: idx === 3, icon: MapPin },
    ];
  };

  const formatPrice = (n: number) => `₹${n?.toLocaleString('en-IN')}`;
  const formatDate = (d: string) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-card border-b border-border">
        <div className="max-w-3xl mx-auto px-4 py-12 text-center">
          <div className="w-14 h-14 bg-cyan-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-7 h-7 text-cyan-400" />
          </div>
          <h1 className="text-3xl font-serif font-bold text-foreground mb-2">Track Your Order</h1>
          <p className="text-muted-foreground">Enter your Order ID to check the current status</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
        {/* Search */}
        <Card className="bg-card border-border">
          <CardContent className="pt-6">
            <div className="flex gap-3">
              <Input
                placeholder="Enter Order ID (e.g. ORD_1234567890)"
                value={orderId}
                onChange={e => setOrderId(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                className="flex-1 bg-background border-border"
              />
              <Button onClick={handleSearch} disabled={loading} className="bg-cyan-500 hover:bg-cyan-600 text-background px-6">
                {loading ? <span className="animate-spin">⟳</span> : <Search className="w-4 h-4" />}
              </Button>
            </div>
            {error && <p className="text-red-400 text-sm mt-3">{error}</p>}
            <p className="text-muted-foreground text-xs mt-3">You can find your Order ID in your confirmation email or in My Orders page.</p>
          </CardContent>
        </Card>

        {/* Result */}
        {order && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Status Timeline */}
            <Card className="bg-card border-border">
              <CardContent className="pt-6">
                <h2 className="font-semibold text-foreground mb-6 text-lg">Order Status</h2>
                <div className="relative">
                  {getSteps(order.status).map((step, i, arr) => {
                    const Icon = step.icon;
                    return (
                      <div key={step.label} className="flex gap-4 pb-6 last:pb-0 relative">
                        {/* Line */}
                        {i < arr.length - 1 && (
                          <div className={`absolute left-5 top-10 w-0.5 h-full -translate-x-1/2 ${step.done ? 'bg-cyan-500' : 'bg-border'}`} />
                        )}
                        {/* Icon */}
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 z-10 transition-all ${
                          step.done ? 'bg-cyan-500 text-background' : step.active ? 'bg-cyan-500/30 text-cyan-400 ring-2 ring-cyan-500' : 'bg-muted text-muted-foreground'
                        }`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        {/* Text */}
                        <div className="pt-1.5">
                          <p className={`font-semibold text-sm ${step.done ? 'text-foreground' : 'text-muted-foreground'}`}>{step.label}</p>
                          <p className="text-muted-foreground text-xs mt-0.5">{step.desc}</p>
                          {step.active && <span className="inline-block mt-1 text-xs bg-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded-full">Current Status</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Order Summary */}
            <Card className="bg-card border-border">
              <CardContent className="pt-6 space-y-4">
                <h2 className="font-semibold text-foreground text-lg">Order Details</h2>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><p className="text-muted-foreground">Order ID</p><p className="text-cyan-400 font-mono text-xs mt-1">{order.orderId}</p></div>
                  <div><p className="text-muted-foreground">Order Date</p><p className="text-foreground mt-1">{formatDate(order.order_date)}</p></div>
                  <div><p className="text-muted-foreground">Payment Method</p><p className="text-foreground mt-1">{order.payment_method}</p></div>
                  <div><p className="text-muted-foreground">Total</p><p className="text-cyan-400 font-bold mt-1">{formatPrice(order.total)}</p></div>
                </div>

                {order.shipping_info && (
                  <div className="border-t border-border pt-4">
                    <p className="text-muted-foreground text-sm mb-2">Shipping To</p>
                    <p className="text-foreground text-sm">{order.shipping_info.full_name}</p>
                    <p className="text-muted-foreground text-xs">{[order.shipping_info.address, order.shipping_info.city, order.shipping_info.state, order.shipping_info.postal_code].filter(Boolean).join(', ')}</p>
                  </div>
                )}

                {order.items?.length > 0 && (
                  <div className="border-t border-border pt-4">
                    <p className="text-muted-foreground text-sm mb-3">Items ({order.items.length})</p>
                    <div className="space-y-2">
                      {order.items.map((item: any, i: number) => (
                        <div key={i} className="flex items-center gap-3">
                          {item.image && <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover" />}
                          <div className="flex-1 min-w-0">
                            <p className="text-foreground text-sm truncate">{item.name}</p>
                            <p className="text-muted-foreground text-xs">Qty: {item.quantity}</p>
                          </div>
                          <p className="text-foreground text-sm font-medium">{formatPrice(item.price)}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <Button variant="outline" className="flex-1" onClick={() => navigate('/orders')}>
                    <ArrowLeft className="w-4 h-4 mr-2" /> All Orders
                  </Button>
                  <Button className="flex-1 bg-cyan-500 hover:bg-cyan-600 text-background"
                    onClick={() => { localStorage.setItem('current-order', JSON.stringify({ id: order.orderId, items: order.items, total: order.total, subtotal: order.subtotal, deliveryCharge: order.delivery_charge, shippingInfo: { fullName: order.shipping_info?.full_name, email: order.shipping_info?.email, phone: order.shipping_info?.phone, address: order.shipping_info?.address, city: order.shipping_info?.city, postalCode: order.shipping_info?.postal_code, state: order.shipping_info?.state }, orderDate: order.order_date, paymentMethod: order.payment_method })); navigate('/invoice'); }}>
                    View Invoice
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackOrder;
