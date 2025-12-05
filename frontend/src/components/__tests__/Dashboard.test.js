// Dashboard component tests
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import Dashboard from '../Dashboard';

// Mock dashboardService
jest.mock('../../services/dashboardService', () => ({
  getDashboardStats: jest.fn(),
}));

import { getDashboardStats } from '../../services/dashboardService';

describe('Dashboard Component', () => {
  const mockClients = [
    { id: 1, name: 'Client 1', email: 'client1@test.com' },
    { id: 2, name: 'Client 2', email: 'client2@test.com' }
  ];

  const mockOpportunities = [
    { id: 1, title: 'Opportunity 1', value: 10000, stage_name: 'Lead' },
    { id: 2, title: 'Opportunity 2', value: 20000, stage_name: 'Qualified' }
  ];

  const mockStats = {
    totalClients: 2,
    totalOpportunities: 2,
    totalValue: 30000,
    wonOpportunities: 1,
    openOpportunities: 1,
    averageDealSize: 15000,
    winRate: 50.0,
    statusCounts: { won: 1, open: 1 },
    stageCounts: { Lead: 1, Qualified: 1 }
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders dashboard with loading state', () => {
    render(<Dashboard clients={[]} opportunities={[]} loading={true} />);
    
    expect(screen.getByText('Loading dashboard...')).toBeInTheDocument();
  });

  test('renders dashboard with error state', async () => {
    getDashboardStats.mockRejectedValue(new Error('API Error'));
    
    render(<Dashboard clients={[]} opportunities={[]} loading={false} />);
    
    await waitFor(() => {
      expect(screen.getByText('Error Loading Dashboard')).toBeInTheDocument();
    });
  });

  test('renders dashboard with data', async () => {
    getDashboardStats.mockResolvedValue({
      success: true,
      data: mockStats
    });

    render(<Dashboard clients={mockClients} opportunities={mockOpportunities} loading={false} />);
    
    await waitFor(() => {
      expect(screen.getByText('📊 Dashboard')).toBeInTheDocument();
      expect(screen.getByText('CRM sisteminizin genel durumu ve istatistikleri')).toBeInTheDocument();
    });
  });

  test('displays correct statistics', async () => {
    getDashboardStats.mockResolvedValue({
      success: true,
      data: mockStats
    });

    render(<Dashboard clients={mockClients} opportunities={mockOpportunities} loading={false} />);
    
    await waitFor(() => {
      expect(screen.getByText('Toplam Müşteri')).toBeInTheDocument();
      expect(screen.getByText('Toplam Fırsat')).toBeInTheDocument();
      expect(screen.getByText('Toplam Değer')).toBeInTheDocument();
      expect(screen.getByText('Kazanma Oranı')).toBeInTheDocument();
    });
  });

  test('displays opportunities by stage', async () => {
    getDashboardStats.mockResolvedValue({
      success: true,
      data: mockStats
    });

    render(<Dashboard clients={mockClients} opportunities={mockOpportunities} loading={false} />);
    
    await waitFor(() => {
      expect(screen.getByText('📊 Satış Aşamaları Dağılımı')).toBeInTheDocument();
      expect(screen.getByText('Lead')).toBeInTheDocument();
      expect(screen.getByText('Qualified')).toBeInTheDocument();
    });
  });

  test('displays quick statistics', async () => {
    getDashboardStats.mockResolvedValue({
      success: true,
      data: mockStats
    });

    render(<Dashboard clients={mockClients} opportunities={mockOpportunities} loading={false} />);
    
    await waitFor(() => {
      expect(screen.getByText('📈 Hızlı İstatistikler')).toBeInTheDocument();
      expect(screen.getByText('Toplam Müşteri:')).toBeInTheDocument();
      expect(screen.getByText('Aktif Fırsatlar:')).toBeInTheDocument();
      expect(screen.getByText('Kazanılan Fırsatlar:')).toBeInTheDocument();
    });
  });

  test('formats currency correctly', async () => {
    getDashboardStats.mockResolvedValue({
      success: true,
      data: mockStats
    });

    render(<Dashboard clients={mockClients} opportunities={mockOpportunities} loading={false} />);
    
    await waitFor(() => {
      // Check if currency is formatted (should contain ₺ symbol)
      const currencyElements = screen.getAllByText(/₺/);
      expect(currencyElements.length).toBeGreaterThan(0);
    });
  });

  test('formats percentage correctly', async () => {
    getDashboardStats.mockResolvedValue({
      success: true,
      data: mockStats
    });

    render(<Dashboard clients={mockClients} opportunities={mockOpportunities} loading={false} />);
    
    await waitFor(() => {
      // Check if percentage is formatted (should contain % symbol)
      const percentageElements = screen.getAllByText(/%/);
      expect(percentageElements.length).toBeGreaterThan(0);
    });
  });
});
