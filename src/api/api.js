import axios from 'axios';

const backendUrl = import.meta.env.VITE_BACKEND_URL;

// ─── Auth API ────────────────────────────────────────

export const loginAPI = async (email, password) => {
    const response = await axios.post(`${backendUrl}/api/user/login`, { email, password });
    return response.data;
};

export const registerAPI = async (name, email, password, registerAsAdmin) => {
    const response = await axios.post(`${backendUrl}/api/user/register`, { name, email, password, registerAsAdmin });
    return response.data;
};

// ─── Profile API ─────────────────────────────────────

export const getProfileAPI = async (token) => {
    const response = await axios.get(`${backendUrl}/api/user/profile`, { headers: { token } });
    return response.data;
};

export const updateProfileAPI = async (token, data) => {
    const response = await axios.put(`${backendUrl}/api/user/profile`, data, { headers: { token } });
    return response.data;
};

// ─── Cart API ────────────────────────────────────────

export const addToCartAPI = async (token, itemId, size) => {
    const response = await axios.post(`${backendUrl}/api/cart/add`, { itemId, size }, { headers: { token } });
    return response.data;
};

export const updateCartAPI = async (token, itemId, size, quantity) => {
    const response = await axios.post(`${backendUrl}/api/cart/update`, { itemId, size, quantity }, { headers: { token } });
    return response.data;
};

export const getUserCartAPI = async (token) => {
    const response = await axios.post(`${backendUrl}/api/cart/get`, {}, { headers: { token } });
    return response.data;
};

// ─── Product API ─────────────────────────────────────

export const listProductsAPI = async () => {
    const response = await axios.get(`${backendUrl}/api/product/list`);
    return response.data;
};

export const addProductAPI = async (token, productData) => {
    const response = await axios.post(`${backendUrl}/api/product/add`, productData, { headers: { token } });
    return response.data;
};

export const removeProductAPI = async (token, id) => {
    const response = await axios.post(`${backendUrl}/api/product/remove`, { id }, { headers: { token } });
    return response.data;
};

export const singleProductAPI = async (productId) => {
    const response = await axios.post(`${backendUrl}/api/product/single`, { productId });
    return response.data;
};

// ─── Order API ───────────────────────────────────────

export const placeOrderAPI = async (token, orderData) => {
    const response = await axios.post(`${backendUrl}/api/order/place`, orderData, { headers: { token } });
    return response.data;
};

export const getAdminSalesAPI = async (token) => {
    const response = await axios.get(`${backendUrl}/api/order/admin-stats`, { headers: { token } });
    return response.data;
};

export const getAdminOrdersAPI = async (token) => {
    const response = await axios.get(`${backendUrl}/api/order/admin-orders`, { headers: { token } });
    return response.data;
};

export const updateOrderStatusAPI = async (token, orderId, status) => {
    const response = await axios.post(`${backendUrl}/api/order/update-status`, { orderId, status }, { headers: { token } });
    return response.data;
};

export const getUserOrdersAPI = async (token) => {
    const response = await axios.get(`${backendUrl}/api/order/userorders`, { headers: { token } });
    return response.data;
};

// ─── Subscriber API ──────────────────────────────────

export const subscribeEmailAPI = async (email) => {
    const response = await axios.post(`${backendUrl}/api/subscriber/subscribe`, { email });
    return response.data;
};
