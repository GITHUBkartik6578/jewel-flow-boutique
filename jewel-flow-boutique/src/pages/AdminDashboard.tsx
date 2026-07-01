import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ShoppingBag, TrendingUp, Package, Eye, Trash2, BarChart2, RefreshCw } from 'lucide-react';

// Admin emails - in production this would come from backend role system
const ADMIN_EMAILS = ['admin@artlery.com', 'simran@artlery.com'];

interface Order {
  orderId?: string;
  id?: string;
  user_id?: string;
  items?: Array<{ name: string; quantity: number; price: number }>;
  total?: number;
  status?: string;
  payment_method?: string;
  payment_status?: string;
  order_date?: string;
  shipping_info?: { full_name?: string; city?: string };
}

const AdminDashboard = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalRevenue: 0, totalOrders: 0, pendingOrders: 0, confirmedOrders: 0 });
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    if (!ADMIN_EMAILS.includes(user.email)) { navigate('/'); return; }
    fetchAllOrders();
  }, [user]);

  const fetchAllOrders = async () => {
    if (!token || !user) return;
    setRefreshing(true);
    try {
      const res = await fetch(`http://localhost:4000/api/user/orders/${user.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const allOrders: Order[] = data.orders || [];
        setOrders(allOrders);
        const total = allOrders.reduce((s, o) => s + (o.total || 0), 0);
        const pending = allOrders.filter(o => o.status === 'pending').length;
        const confirmed = allOrders.filter(o => o.status === 'confirmed').length;
        setStats({ totalRevenue: total, totalOrders: allOrders.length, pendingOrders: pending, confirmedOrders: confirmed });
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); setRefreshing(false); }
  };

  const handleDelete = async (orderId: string) => {
    if (!window.confirm('Delete this order?')) return;
    setDeletingId(orderId);
    try {
      const res = await fetch(`http://localhost:4000/api/orders/${orderId}`, {
        method: 'DELETE', headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setOrders(prev => prev.filter(o => (o.orderId || o.id) !== orderId));
    } catch (e) { console.error(e); }
    finally { setDeletingId(null); }
  };

  const formatPrice = (n: number) => `₹${n.toLocaleString('en-IN')}`;
  const formatDate = (d?: string) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

  const statusColor = (s?: string) => {
    switch (s) {
      case 'confirmed': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'pending': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'shipped': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'delivered': return 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30';
      case 'cancelled': return 'bg-red-500/20 text-red-400 border-red-500/30';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  if (!user || !ADMIN_EMAILS.includes(user.email)) return null;

  const statCards = [
    { title: 'Total Revenue', value: formatPrice(stats.totalRevenue), icon: TrendingUp, color: 'text-cyan-400' },
    { title: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag, color: 'text-purple-400' },
    { title: 'Pending Orders', value: stats.pendingOrders, icon: Package, color: 'text-yellow-400' },
    { title: 'Confirmed Orders', value: stats.confirmedOrders, icon: BarChart2, color: 'text-green-400' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-serif font-bold text-foreground">Admin Dashboard</h1>
              <p className="text-muted-foreground mt-1">Manage orders and monitor store performance</p>
            </div>
            <Button onClick={fetchAllOrders} variant="outline" className="flex items-center gap-2" disabled={refreshing}>
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {statCards.map(({ title, value, icon: Icon, color }) => (
            <Card key={title} className="bg-card border-border">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-muted-foreground text-sm">{title}</p>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <p className={`text-2xl font-bold ${color}`}>{value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Orders Table */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-cyan-400" />
              All Orders
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[1,2,3].map(i => <div key={i} className="h-14 bg-muted rounded-lg animate-pulse" />)}
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No orders yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="text-left py-3 px-2">Order ID</th>
                      <th className="text-left py-3 px-2">Customer</th>
                      <th className="text-left py-3 px-2">Items</th>
                      <th className="text-left py-3 px-2">Total</th>
                      <th className="text-left py-3 px-2">Status</th>
                      <th className="text-left py-3 px-2">Payment</th>
                      <th className="text-left py-3 px-2">Date</th>
                      <th className="text-left py-3 px-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {orders.map((order) => {
                      const oid = order.orderId || order.id || '—';
                      return (
                        <tr key={oid} className="hover:bg-muted/30 transition-colors">
                          <td className="py-3 px-2 font-mono text-xs text-cyan-400">{oid.slice(0, 12)}...</td>
                          <td className="py-3 px-2 text-foreground">{order.shipping_info?.full_name || `User ${order.user_id?.slice(0,6)}`}</td>
                          <td className="py-3 px-2 text-muted-foreground">{order.items?.length || 0} item(s)</td>
                          <td className="py-3 px-2 font-semibold text-foreground">{formatPrice(order.total || 0)}</td>
                          <td className="py-3 px-2">
                            <Badge className={`text-xs border ${statusColor(order.status)}`}>
                              {order.status || 'unknown'}
                            </Badge>
                          </td>
                          <td className="py-3 px-2 text-muted-foreground text-xs">{order.payment_method}</td>
                          <td className="py-3 px-2 text-muted-foreground text-xs">{formatDate(order.order_date)}</td>
                          <td className="py-3 px-2">
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline" className="h-7 px-2"
                                onClick={() => { localStorage.setItem('current-order', JSON.stringify({ id: oid, items: order.items, total: order.total, subtotal: order.total, deliveryCharge: 0, shippingInfo: { fullName: order.shipping_info?.full_name || '', email: '', phone: '', address: '', city: order.shipping_info?.city || '', postalCode: '', state: '' }, orderDate: order.order_date, paymentMethod: order.payment_method })); navigate('/invoice'); }}>
                                <Eye className="w-3 h-3" />
                              </Button>
                              <Button size="sm" variant="outline" className="h-7 px-2 text-red-400 hover:text-red-300 border-red-500/30"
                                disabled={deletingId === oid}
                                onClick={() => handleDelete(oid)}>
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Revenue Breakdown */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-cyan-400" />
              Revenue by Payment Method
            </CardTitle>
          </CardHeader>
          <CardContent>
            {['Cash on Delivery', 'Razorpay'].map(method => {
              const methodOrders = orders.filter(o => o.payment_method === method);
              const rev = methodOrders.reduce((s, o) => s + (o.total || 0), 0);
              const pct = stats.totalRevenue ? Math.round((rev / stats.totalRevenue) * 100) : 0;
              return (
                <div key={method} className="mb-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-foreground">{method}</span>
                    <span className="text-muted-foreground">{formatPrice(rev)} ({pct}%)</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="bg-cyan-500 h-2 rounded-full transition-all duration-700" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
