import React, { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, Send, History } from 'lucide-react';
import { useTransaction } from '../../context/TransactionContext';
import { formatPrice, formatDateTime } from '../../utils/helpers';
import './Wallet.css';

const Wallet = () => {
  const { wallet, transactions, getWallet, getTransactions, loading } = useTransaction();
  const [activeTab, setActiveTab] = useState('overview');
  const [withdrawForm, setWithdrawForm] = useState({
    amount: '',
    bankAccountId: ''
  });

  useEffect(() => {
    getWallet();
    getTransactions();
  }, []);

  const handleWithdrawChange = (e) => {
    const { name, value } = e.target;
    setWithdrawForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleWithdraw = (e) => {
    e.preventDefault();
    // Implement withdrawal logic
  };

  return (
    <div className="wallet-page">
      <div className="wallet-header">
        <h1>My Wallet</h1>
        <p>Manage your balance and transactions</p>
      </div>

      <div className="wallet-container">
        <div className="wallet-cards">
          <div className="balance-card">
            <div className="card-icon">
              <DollarSign size={24} />
            </div>
            <div className="card-content">
              <h3>Wallet Balance</h3>
              <p className="balance-amount">
                {wallet ? formatPrice(wallet.balance) : '$0.00'}
              </p>
            </div>
          </div>

          <div className="balance-card tokens">
            <div className="card-icon">
              <TrendingUp size={24} />
            </div>
            <div className="card-content">
              <h3>Available Tokens</h3>
              <p className="balance-amount">
                {wallet ? wallet.tokens : 0}
              </p>
            </div>
          </div>
        </div>

        <div className="wallet-tabs">
          <button
            className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button
            className={`tab ${activeTab === 'transactions' ? 'active' : ''}`}
            onClick={() => setActiveTab('transactions')}
          >
            <History size={16} />
            Transaction History
          </button>
          <button
            className={`tab ${activeTab === 'withdraw' ? 'active' : ''}`}
            onClick={() => setActiveTab('withdraw')}
          >
            <Send size={16} />
            Withdraw
          </button>
        </div>

        <div className="wallet-content">
          {activeTab === 'overview' && (
            <div className="overview-section">
              <h2>Wallet Overview</h2>
              <div className="overview-grid">
                <div className="overview-card">
                  <h4>Total Earnings</h4>
                  <p className="value">$0.00</p>
                </div>
                <div className="overview-card">
                  <h4>Total Spent</h4>
                  <p className="value">$0.00</p>
                </div>
                <div className="overview-card">
                  <h4>Total Refunded</h4>
                  <p className="value">$0.00</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'transactions' && (
            <div className="transactions-section">
              <h2>Transaction History</h2>
              {loading ? (
                <div className="loading-state">Loading...</div>
              ) : transactions && transactions.length > 0 ? (
                <div className="transactions-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Type</th>
                        <th>Description</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.map((tx) => (
                        <tr key={tx._id}>
                          <td>{formatDateTime(tx.createdAt)}</td>
                          <td>{tx.type}</td>
                          <td>{tx.description}</td>
                          <td>{formatPrice(tx.amount)}</td>
                          <td>
                            <span className={`status-badge ${tx.status}`}>
                              {tx.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty-state">No transactions yet</div>
              )}
            </div>
          )}

          {activeTab === 'withdraw' && (
            <div className="withdraw-section">
              <h2>Withdraw Funds</h2>
              <form onSubmit={handleWithdraw} className="withdraw-form">
                <div className="form-group">
                  <label>Withdrawal Amount</label>
                  <div className="input-wrapper">
                    <span className="currency">$</span>
                    <input
                      type="number"
                      name="amount"
                      placeholder="0.00"
                      value={withdrawForm.amount}
                      onChange={handleWithdrawChange}
                      min="10"
                      step="0.01"
                    />
                  </div>
                  <p className="help-text">Minimum withdrawal: $10.00</p>
                </div>

                <div className="form-group">
                  <label>Bank Account</label>
                  <select
                    name="bankAccountId"
                    value={withdrawForm.bankAccountId}
                    onChange={handleWithdrawChange}
                  >
                    <option value="">Select a bank account</option>
                    <option value="acc_1">••• ••• ••• 1234</option>
                  </select>
                </div>

                <button type="submit" className="btn-withdraw">
                  <Send size={18} />
                  Withdraw Now
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Wallet;