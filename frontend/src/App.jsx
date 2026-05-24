import { useState, useEffect, useCallback } from 'react';
import { api } from './api';

function App() {
  const [users, setUsers] = useState([]);
  const [catalog, setCatalog] = useState({ plans: [], tiers: [] });
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [selectedTierId, setSelectedTierId] = useState('');
  const [membership, setMembership] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [benefits, setBenefits] = useState([]);
  const [orderValue, setOrderValue] = useState(600);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const showError = (err) => setError(err.message);
  const showSuccess = (msg) => setMessage(msg);

  const loadInitial = useCallback(async () => {
    try {
      setLoading(true);
      const [usersRes, catalogRes] = await Promise.all([api.getUsers(), api.getCatalog()]);
      setUsers(usersRes.data);
      setCatalog(catalogRes.data);
      if (usersRes.data.length > 0) {
        setSelectedUserId(usersRes.data[0]._id);
      }
      if (catalogRes.data.plans.length > 0) {
        setSelectedPlanId(catalogRes.data.plans[0]._id);
      }
      if (catalogRes.data.tiers.length > 0) {
        setSelectedTierId(catalogRes.data.tiers[0]._id);
      }
    } catch (err) {
      showError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshMembership = useCallback(async () => {
    if (!selectedUserId) return;
    try {
      const [statusRes, recRes] = await Promise.all([
        api.getMembership(selectedUserId),
        api.getRecommendations(selectedUserId),
      ]);
      setMembership(statusRes.data);
      setRecommendations(recRes.data);
      if (statusRes.data.hasMembership) {
        const benefitsRes = await api.getBenefits(selectedUserId, orderValue);
        setBenefits(benefitsRes.data);
      } else {
        setBenefits([]);
      }
    } catch (err) {
      showError(err);
    }
  }, [selectedUserId, orderValue]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  useEffect(() => {
    refreshMembership();
  }, [refreshMembership]);

  const handleSubscribe = async () => {
    setError(null);
    setMessage(null);
    try {
      await api.subscribe({
        userId: selectedUserId,
        planId: selectedPlanId,
        tierId: selectedTierId,
      });
      showSuccess('Subscribed successfully!');
      refreshMembership();
    } catch (err) {
      showError(err);
    }
  };

  const handleAutoEvaluate = async () => {
    setError(null);
    setMessage(null);
    try {
      const res = await api.autoEvaluateTier(selectedUserId);
      showSuccess(res.data.message + (res.data.changed ? ` → ${res.data.newTier}` : ''));
      refreshMembership();
    } catch (err) {
      showError(err);
    }
  };

  const handleCancel = async () => {
    if (!membership?.subscription?._id) return;
    setError(null);
    try {
      await api.cancelSubscription(membership.subscription._id);
      showSuccess('Subscription cancelled');
      refreshMembership();
    } catch (err) {
      showError(err);
    }
  };

  const handleUpgrade = async (tierId) => {
    if (!membership?.subscription?._id) return;
    setError(null);
    try {
      await api.upgradeTier(membership.subscription._id, tierId);
      showSuccess('Tier upgraded!');
      refreshMembership();
    } catch (err) {
      showError(err);
    }
  };

  const handleDowngrade = async (tierId) => {
    if (!membership?.subscription?._id) return;
    setError(null);
    try {
      await api.downgradeTier(membership.subscription._id, tierId);
      showSuccess('Tier downgraded');
      refreshMembership();
    } catch (err) {
      showError(err);
    }
  };

  const handleSimulateOrder = async () => {
    setError(null);
    try {
      await api.createOrder({ userId: selectedUserId, totalAmount: 1500 });
      showSuccess('Order placed! Re-evaluate tier to see changes.');
      refreshMembership();
    } catch (err) {
      showError(err);
    }
  };

  if (loading) return <div className="loading">Loading FirstClub Membership...</div>;

  const { plans, tiers } = catalog;
  const sub = membership?.subscription;

  return (
    <div className="app">
      <header>
        <h1>FirstClub Membership</h1>
        <p>Tiered subscription program — demo UI</p>
      </header>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="grid grid-2" style={{ marginBottom: '1.25rem' }}>
        <div className="card">
          <h2>Select User</h2>
          <select value={selectedUserId} onChange={(e) => setSelectedUserId(e.target.value)}>
            {users.map((u) => (
              <option key={u._id} value={u._id}>
                {u.name} ({u.cohort})
              </option>
            ))}
          </select>
        </div>

        <div className="card">
          <h2>Current Membership</h2>
          {membership?.hasMembership ? (
            <div className="membership-info">
              <div>
                <span>Status: </span>
                <span className={`status-badge status-${sub.status.toLowerCase()}`}>{sub.status}</span>
              </div>
              <div><span>Plan:</span> {sub.plan.name} (₹{sub.plan.price})</div>
              <div><span>Tier:</span> {sub.tier.displayName}</div>
              <div><span>Expires:</span> {new Date(sub.expiryDate).toLocaleDateString()} ({membership.daysRemaining} days left)</div>
              <div className="btn-group">
                <button className="btn-secondary" onClick={handleAutoEvaluate}>Auto-evaluate Tier</button>
                <button className="btn-danger" onClick={handleCancel}>Cancel</button>
              </div>
            </div>
          ) : (
            <p style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>No active membership</p>
          )}
        </div>
      </div>

      {!membership?.hasMembership && (
        <div className="grid grid-2" style={{ marginBottom: '1.25rem' }}>
          <div className="card">
            <h2>Choose Plan</h2>
            {plans.map((plan) => (
              <div
                key={plan._id}
                className={`plan-card ${selectedPlanId === plan._id ? 'selected' : ''}`}
                onClick={() => setSelectedPlanId(plan._id)}
                style={{ marginBottom: '0.5rem' }}
              >
                <h3>{plan.name}</h3>
                <div className="price">₹{plan.price}</div>
                <p style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{plan.description}</p>
              </div>
            ))}
          </div>

          <div className="card">
            <h2>Choose Tier</h2>
            {tiers.map((tier) => (
              <div
                key={tier._id}
                className={`tier-card tier-${tier.name} ${selectedTierId === tier._id ? 'selected' : ''}`}
                onClick={() => setSelectedTierId(tier._id)}
                style={{ marginBottom: '0.5rem' }}
              >
                <h3>{tier.displayName}</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{tier.description}</p>
                <ul className="benefit-list">
                  {tier.benefits.slice(0, 3).map((b, i) => (
                    <li key={i}>{b.label}</li>
                  ))}
                </ul>
              </div>
            ))}
            <button className="btn-primary" onClick={handleSubscribe} style={{ marginTop: '0.5rem' }}>
              Subscribe
            </button>
          </div>
        </div>
      )}

      {membership?.hasMembership && (
        <div className="grid grid-2" style={{ marginBottom: '1.25rem' }}>
          <div className="card">
            <h2>Tier Recommendations</h2>
            {recommendations.map((rec) => (
              <div key={rec.tier._id} className="recommendation">
                <span>{rec.tier.displayName}</span>
                <span className={rec.eligible ? 'eligible' : 'not-eligible'}>
                  {rec.eligible ? 'Eligible' : 'Not eligible'}
                </span>
              </div>
            ))}
            <div className="btn-group">
              {tiers
                .filter((t) => t.rank > (sub?.tier?.rank || 0))
                .map((t) => (
                  <button key={t._id} className="btn-secondary" onClick={() => handleUpgrade(t._id)}>
                    Upgrade to {t.displayName}
                  </button>
                ))}
              {tiers
                .filter((t) => t.rank < (sub?.tier?.rank || 99))
                .map((t) => (
                  <button key={t._id} className="btn-secondary" onClick={() => handleDowngrade(t._id)}>
                    Downgrade to {t.displayName}
                  </button>
                ))}
            </div>
          </div>

          <div className="card">
            <h2>Checkout Benefits Preview</h2>
            <input
              type="number"
              value={orderValue}
              onChange={(e) => setOrderValue(Number(e.target.value))}
              placeholder="Order value (₹)"
            />
            <ul className="benefit-list">
              {benefits.map((b, i) => (
                <li key={i}>
                  {b.label}
                  {b.details?.discountPercent != null && ` — ${b.details.discountPercent}% off`}
                  {b.details?.freeDelivery != null && (b.details.freeDelivery ? ' ✓ Free delivery' : '')}
                </li>
              ))}
            </ul>
            <button className="btn-secondary" onClick={handleSimulateOrder} style={{ marginTop: '0.75rem' }}>
              Simulate Order (₹1500)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
