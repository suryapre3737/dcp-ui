const BASE = import.meta.env.VITE_API_BASE_URL || "http://192.168.29.162:8081";

export const apiRegister = (payload) =>
  fetch(`${BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

export const apiLogin = (payload) =>
  fetch(`${BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

export const apiUserInfo = (payload, token) =>
  fetch(`${BASE}/user/info`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });

export const apiAddAddress = (payload, token) =>
  fetch(`${BASE}/user/addAddress`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });

export const apiUpdateAddress = (payload, token) =>
  fetch(`${BASE}/user/updateAddress`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });

export const apiDeleteAddress = (username, addressId, token) =>
  fetch(`${BASE}/user/removeAddress?username=${encodeURIComponent(username)}&addressId=${encodeURIComponent(addressId)}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

export const apiCreateOrder = (payload) =>
  fetch("http://192.168.29.162:8082/orders/create", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

export const apiGetOrders = (userId) =>
  fetch(`http://192.168.29.162:8082/orders/all?userId=${encodeURIComponent(userId)}`);

export const apiCancelOrder = (orderId) =>
  fetch(`http://192.168.29.162:8082/orders/cancel?orderId=${encodeURIComponent(orderId)}`, {
    method: "POST",
  });
