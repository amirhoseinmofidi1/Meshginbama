import React, { useState, useEffect } from 'react';
import { api, AdminUser } from '../../utils/apiClient';
import { Business, Category, Attraction } from '../../types';
import { AdminLayout, AdminTab } from './AdminLayout';
import { AdminLogin } from './AdminLogin';
import { AdminDashboard } from './AdminDashboard';
import { AdminBusinesses } from './AdminBusinesses';
import { AdminCategories } from './AdminCategories';
import { AdminAttractions } from './AdminAttractions';
import { AdminPages } from './AdminPages';
import { AdminArticles } from './AdminArticles';
import { AdminMedia } from './AdminMedia';
import { AdminAppearance } from './AdminAppearance';
import { AdminUsers } from './AdminUsers';

interface AdminRootProps {
  onReturnToSite: () => void;
  onDataModified?: () => void;
}

export const AdminRoot: React.FC<AdminRootProps> = ({ onReturnToSite, onDataModified }) => {
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(() => api.getStoredUser());
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [attractions, setAttractions] = useState<Attraction[]>([]);
  const [loading, setLoading] = useState(false);

  // Validate session on mount
  useEffect(() => {
    const checkSession = async () => {
      const user = await api.getMe();
      if (user) {
        setCurrentUser(user);
      } else {
        setCurrentUser(null);
      }
    };
    checkSession();
  }, []);

  const loadAllData = async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const [bizList, catList, attrList] = await Promise.all([
        api.getBusinesses({ includeDeleted: true }),
        api.getCategories(),
        api.getAttractions(),
      ]);
      setBusinesses(bizList);
      setCategories(catList);
      setAttractions(attrList);
      onDataModified?.();
    } catch (e) {
      console.error('Error fetching admin data', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      loadAllData();
    }
  }, [currentUser]);

  const handleLogout = async () => {
    await api.logout();
    setCurrentUser(null);
  };

  if (!currentUser) {
    return (
      <AdminLogin
        onLoginSuccess={(user) => setCurrentUser(user)}
        onReturnToSite={onReturnToSite}
      />
    );
  }

  const pendingCount = businesses.filter(b => b.status === 'pending' && !(b as any).isDeleted).length;

  return (
    <AdminLayout
      user={currentUser}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onLogout={handleLogout}
      onReturnToSite={onReturnToSite}
      pendingCount={pendingCount}
    >
      {activeTab === 'dashboard' && (
        <AdminDashboard
          onNavigateTab={setActiveTab}
          onRefreshData={loadAllData}
        />
      )}

      {activeTab === 'businesses' && (
        <AdminBusinesses
          businesses={businesses}
          categories={categories}
          onRefresh={loadAllData}
        />
      )}

      {activeTab === 'categories' && (
        <AdminCategories
          categories={categories}
          onRefresh={loadAllData}
        />
      )}

      {activeTab === 'attractions' && (
        <AdminAttractions
          attractions={attractions}
          onRefresh={loadAllData}
        />
      )}

      {activeTab === 'pages' && (
        <AdminPages />
      )}

      {activeTab === 'articles' && (
        <AdminArticles />
      )}

      {activeTab === 'media' && (
        <AdminMedia />
      )}

      {activeTab === 'appearance' && (
        <AdminAppearance />
      )}

      {activeTab === 'users' && (
        <AdminUsers currentUser={currentUser} />
      )}
    </AdminLayout>
  );
};
