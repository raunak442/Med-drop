import { useNavigate } from 'react-router';
import { Users, Package, TrendingUp, AlertCircle, ArrowLeft, Bell, IndianRupee } from 'lucide-react';
import { Button } from './ui/button';

export function AdminDashboard() {
  const navigate = useNavigate();

  const metrics = [
    {
      id: 1,
      label: 'Total Active Users',
      value: '12,847',
      change: '+12.5%',
      trend: 'up',
      icon: Users,
      color: '#14B8A6',
      bgColor: '#D1FAE5'
    },
    {
      id: 2,
      label: 'Medicines Verified Today',
      value: '347',
      change: '+8.2%',
      trend: 'up',
      icon: Package,
      color: '#F59E0B',
      bgColor: '#FEF3C7'
    },
    {
      id: 3,
      label: 'Total Donations Value',
      value: '₹8,45,230',
      change: '+15.3%',
      trend: 'up',
      icon: IndianRupee,
      color: '#FF6B6B',
      bgColor: '#FEE2E2'
    },
  ];

  const systemAlerts = [
    { id: 1, message: 'System backup completed successfully', time: '10 minutes ago', type: 'success' },
    { id: 2, message: 'New pharmacist registration pending approval', time: '1 hour ago', type: 'warning' },
    { id: 3, message: 'Server maintenance scheduled for tonight', time: '3 hours ago', type: 'info' },
  ];

  const recentUsers = [
    { id: 1, name: 'Ananya Singh', role: 'Customer', joined: '2 hours ago', status: 'Active' },
    { id: 2, name: 'Dr. Rajesh Kumar', role: 'Pharmacist', joined: '5 hours ago', status: 'Pending' },
    { id: 3, name: 'Meera Patel', role: 'Customer', joined: '1 day ago', status: 'Active' },
    { id: 4, name: 'Vikram Reddy', role: 'Customer', joined: '1 day ago', status: 'Active' },
  ];

  return (
    <div className="min-h-screen bg-diagonal-grid">
      {/* Header */}
      <div className="bg-white border-b border-gray-200" style={{ boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)' }}>
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/')}
                className="text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft size={20} />
              </Button>
              <div>
                <h1 className="text-gray-900" style={{ 
                  fontFamily: 'var(--font-sans)',
                  fontSize: '24px',
                  fontWeight: 600 
                }}>
                  Admin Overview
                </h1>
                <p className="text-gray-600 text-sm" style={{ fontFamily: 'var(--font-sans)' }}>
                  Monitor platform performance and user activity
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <button className="relative p-2 text-gray-600 hover:text-gray-900 transition-colors">
                <Bell size={24} />
                <span className="absolute top-1 right-1 w-2 h-2 bg-[#FF6B6B] rounded-full"></span>
              </button>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FF6B6B] to-[#FF8787] flex items-center justify-center text-white font-medium">
                AD
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Metrics Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {metrics.map((metric) => {
            const IconComponent = metric.icon;
            return (
              <div 
                key={metric.id}
                className="bg-white rounded-2xl p-6 transition-all hover:-translate-y-1 hover:shadow-xl"
                style={{ boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)' }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: metric.bgColor }}
                  >
                    <IconComponent size={24} style={{ color: metric.color }} />
                  </div>
                  <div className="flex items-center gap-1 text-sm font-medium" style={{ color: metric.color }}>
                    <TrendingUp size={16} />
                    <span>{metric.change}</span>
                  </div>
                </div>
                
                <h3 className="text-gray-900 mb-1" style={{ 
                  fontFamily: 'var(--font-sans)',
                  fontSize: '28px',
                  fontWeight: 600 
                }}>
                  {metric.value}
                </h3>
                <p className="text-gray-600" style={{ fontFamily: 'var(--font-sans)', fontSize: '14px' }}>
                  {metric.label}
                </p>
              </div>
            );
          })}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* System Alerts */}
          <div className="bg-white rounded-2xl p-8" style={{ boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)' }}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-gray-900" style={{ 
                fontFamily: 'var(--font-sans)',
                fontSize: '20px',
                fontWeight: 600 
              }}>
                System Alerts
              </h3>
              <button 
                className="text-sm font-medium"
                style={{ color: '#14B8A6', fontFamily: 'var(--font-sans)' }}
              >
                View All
              </button>
            </div>

            <div className="space-y-3">
              {systemAlerts.map((alert) => (
                <div 
                  key={alert.id}
                  className="flex items-start gap-3 p-4 rounded-xl border border-gray-100"
                  style={{ backgroundColor: '#F8FAFA' }}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    alert.type === 'success' ? 'bg-[#D1FAE5]' :
                    alert.type === 'warning' ? 'bg-[#FEF3C7]' :
                    'bg-[#DBEAFE]'
                  }`}>
                    <AlertCircle size={18} style={{ 
                      color: alert.type === 'success' ? '#14B8A6' :
                             alert.type === 'warning' ? '#F59E0B' :
                             '#3B82F6'
                    }} />
                  </div>
                  
                  <div className="flex-1">
                    <p className="text-gray-900 text-sm font-medium mb-1" style={{ fontFamily: 'var(--font-sans)' }}>
                      {alert.message}
                    </p>
                    <p className="text-gray-500 text-xs" style={{ fontFamily: 'var(--font-sans)' }}>
                      {alert.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent User Registrations */}
          <div className="bg-white rounded-2xl p-8" style={{ boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)' }}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-gray-900" style={{ 
                fontFamily: 'var(--font-sans)',
                fontSize: '20px',
                fontWeight: 600 
              }}>
                Recent User Registrations
              </h3>
              <button 
                className="text-sm font-medium"
                style={{ color: '#14B8A6', fontFamily: 'var(--font-sans)' }}
              >
                View All
              </button>
            </div>

            <div className="space-y-3">
              {recentUsers.map((user) => (
                <div 
                  key={user.id}
                  className="flex items-center gap-3 p-4 rounded-xl border border-gray-100 hover:border-[#14B8A6]/30 transition-all"
                  style={{ backgroundColor: '#F8FAFA' }}
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#14B8A6] to-[#0D9488] flex items-center justify-center text-white font-medium flex-shrink-0">
                    {user.name.charAt(0)}
                  </div>
                  
                  <div className="flex-1">
                    <h4 className="text-gray-900 font-medium text-sm" style={{ fontFamily: 'var(--font-sans)' }}>
                      {user.name}
                    </h4>
                    <p className="text-gray-600 text-xs" style={{ fontFamily: 'var(--font-sans)' }}>
                      {user.role} • {user.joined}
                    </p>
                  </div>
                  
                  <span 
                    className={`text-xs font-medium px-3 py-1 rounded-full ${
                      user.status === 'Active' 
                        ? 'bg-[#D1FAE5] text-[#065F46]' 
                        : 'bg-[#FEF3C7] text-[#92400E]'
                    }`}
                  >
                    {user.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
