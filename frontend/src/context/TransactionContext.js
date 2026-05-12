import React, { createContext, useContext, useState, useCallback } from 'react';
import { useAuth } from './AuthContext';

const TransactionContext = createContext();

export const TransactionProvider = ({ children }) => {
  const { apiClient, token } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });

  const getTransactions = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      const response = await apiClient.get('/transactions', {
        params: {
          page: params.page || 1,
          limit: params.limit || 10,
          type: params.type || '',
          status: params.status || ''
        },
        headers: { Authorization: `Bearer ${token}` }
      });

      setTransactions(response.data.transactions);
      setPagination(response.data.pagination);
      setError(null);

      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch transactions';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token]);

  const purchaseTokens = useCallback(async (tokenPackage) => {
    try {
      setLoading(true);
      const tokenRates = {
        basic: { amount: 10, tokens: 100 },
        silver: { amount: 25, tokens: 300 },
        gold: { amount: 50, tokens: 700 },
        platinum: { amount: 100, tokens: 1500 }
      };

      const packageData = tokenRates[tokenPackage];

      const response = await apiClient.post(
        '/transactions/purchase-tokens',
        {
          amount: packageData.amount,
          tokenPackage
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setError(null);
      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to purchase tokens';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token]);

  const confirmTokenPurchase = useCallback(async (transactionId, paymentIntentId) => {
    try {
      setLoading(true);
      const response = await apiClient.post(
        '/transactions/confirm-purchase',
        {
          transactionId,
          paymentIntentId
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setError(null);
      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to confirm purchase';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token]);

  const getWallet = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/transactions/wallet/details', {
        headers: { Authorization: `Bearer ${token}` }
      });

      setWallet(response.data.wallet);
      setError(null);

      return response.data.wallet;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch wallet';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token]);

  const withdrawFunds = useCallback(async (amount, bankAccountId) => {
    try {
      setLoading(true);
      const response = await apiClient.post(
        '/transactions/withdraw',
        {
          amount,
          bankAccountId
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setWallet((prev) => ({
        ...prev,
        balance: response.data.newBalance
      }));

      setError(null);
      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to withdraw funds';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token]);

  const getTransactionStats = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/transactions/stats/all', {
        headers: { Authorization: `Bearer ${token}` }
      });

      setError(null);
      return response.data.stats;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch transaction stats';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token]);

  const value = {
    transactions,
    wallet,
    loading,
    error,
    pagination,
    getTransactions,
    purchaseTokens,
    confirmTokenPurchase,
    getWallet,
    withdrawFunds,
    getTransactionStats
  };

  return (
    <TransactionContext.Provider value={value}>
      {children}
    </TransactionContext.Provider>
  );
};

export const useTransaction = () => {
  const context = useContext(TransactionContext);
  if (!context) {
    throw new Error('useTransaction must be used within TransactionProvider');
  }
  return context;
};