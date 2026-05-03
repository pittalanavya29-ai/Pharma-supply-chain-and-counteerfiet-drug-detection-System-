import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/common/Sidebar';
import Topbar from '../components/common/Topbar';
import ManufacturerDashboard from '../components/manufacturer/ManufacturerDashboard';
import DistributorDashboard from '../components/distributor/DistributorDashboard';
import PharmacistDashboard from '../components/pharmacy/PharmacistDashboard';
import AdminDashboard from '../components/admin/AdminDashboard';
import CustomerDashboard from '../components/customer/CustomerDashboard';

const defaultPage = {
  manufacturer: 'dashboard',
  distributor: 'dashboard',
  pharmacist: 'dashboard',
  admin: 'dashboard',
  customer: 'verify',
};

const titles = {
  dashboard: 'Dashboard', drugs: 'Drugs', batches: 'Batches',
  'register-drug': 'Register Drug', 'new-batch': 'New Batch',
  verify: 'Verify Drug', transfer: 'Transfer Batch', 'supply-chain': 'Supply Chain',
  alerts: 'Alerts', users: 'Users', 'audit-logs': 'Audit Logs', history: 'History',
};

export default function DashboardLayout() {
  const { user } = useAuth();
  const [activePage, setActivePage] = useState(defaultPage[user?.role] || 'dashboard');

  const renderContent = () => {
    switch (user?.role) {
      case 'manufacturer': return <ManufacturerDashboard activePage={activePage} />;
      case 'distributor': return <DistributorDashboard activePage={activePage} />;
      case 'pharmacist': return <PharmacistDashboard activePage={activePage} />;
      case 'admin': return <AdminDashboard activePage={activePage} />;
      case 'customer': return <CustomerDashboard activePage={activePage} />;
      default: return <div>Unknown role</div>;
    }
  };

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar activePage={activePage} setActivePage={setActivePage} />
      <div className="main-content">
        <Topbar title={titles[activePage] || activePage} />
        <div className="page-content">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}
