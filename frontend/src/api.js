const API = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

export const api = {
  getCatalog: () => request('/membership/catalog'),
  getUsers: () => request('/users'),
  getMembership: (userId) => request(`/membership/status/${userId}`),
  subscribe: (body) => request('/membership/subscribe', { method: 'POST', body: JSON.stringify(body) }),
  upgradeTier: (subscriptionId, tierId) =>
    request(`/membership/subscriptions/${subscriptionId}/upgrade`, {
      method: 'PATCH',
      body: JSON.stringify({ tierId }),
    }),
  downgradeTier: (subscriptionId, tierId) =>
    request(`/membership/subscriptions/${subscriptionId}/downgrade`, {
      method: 'PATCH',
      body: JSON.stringify({ tierId }),
    }),
  cancelSubscription: (subscriptionId) =>
    request(`/membership/subscriptions/${subscriptionId}`, { method: 'DELETE' }),
  evaluateTier: (userId) => request(`/membership/tiers/evaluate/${userId}`),
  autoEvaluateTier: (userId) =>
    request(`/membership/tiers/auto-evaluate/${userId}`, { method: 'POST' }),
  getRecommendations: (userId) => request(`/membership/tiers/recommendations/${userId}`),
  getBenefits: (userId, orderValue) =>
    request(`/membership/benefits/${userId}?orderValue=${orderValue}`),
  createOrder: (body) => request('/users/orders', { method: 'POST', body: JSON.stringify(body) }),
};
