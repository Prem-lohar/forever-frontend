import { createContext, useEffect, useState } from "react";
import { products as defaultProducts } from "../assets/assets";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
    loginAPI, registerAPI, getProfileAPI, updateProfileAPI,
    addToCartAPI, updateCartAPI, getUserCartAPI,
    listProductsAPI, addProductAPI, removeProductAPI
} from "../api/api";

export const ShopContext = createContext();

const ShopContextProvider = (props) => {

    const currency = '$';
    const delivery_fee = 10;
    const navigate = useNavigate();
    const [search, setSearch] = useState('');
    const [showSearch, setShowSearch] = useState(false);
    const [cartItems, setCartItems] = useState({});

    // Auth state — token-based
    const [token, setToken] = useState(() => localStorage.getItem('token') || '');
    const [user, setUser] = useState(null);
    const [isLoggedIn, setIsLoggedIn] = useState(() => !!localStorage.getItem('token'));
    const [isAdmin, setIsAdmin] = useState(false);

    // Products — default (from assets.js) + admin-added (from database)
    const [products, setProducts] = useState(defaultProducts);

    // -------------------------------------------------------------
    // Fetch user profile from backend when token exists
    // -------------------------------------------------------------
    const fetchUserProfile = async (authToken) => {
        try {
            const data = await getProfileAPI(authToken);
            if (data.success) {
                setUser(data.user);
                setIsAdmin(data.user.isAdmin === true);
                setIsLoggedIn(true);
            } else {
                handleLogoutCleanup();
            }
        } catch (error) {
            console.log(error);
            handleLogoutCleanup();
        }
    };

    // Fetch cart from backend
    const fetchUserCart = async (authToken) => {
        try {
            const data = await getUserCartAPI(authToken);
            if (data.success) {
                setCartItems(data.cartData || {});
            }
        } catch (error) {
            console.log(error);
        }
    };

    // Fetch admin-added products from database and merge with defaults
    const fetchProducts = async () => {
        try {
            const data = await listProductsAPI();
            if (data.success) {
                // Merge default products with database products
                // Database products use MongoDB _id, default ones use string ids like "aaaaa"
                setProducts([...defaultProducts, ...data.products]);
            }
        } catch (error) {
            console.log(error);
            // If backend is down, still show default products
            setProducts(defaultProducts);
        }
    };

    // On app load
    useEffect(() => {
        fetchProducts();
        if (token) {
            fetchUserProfile(token);
            fetchUserCart(token);
        }
    }, []);

    // -------------------------------------------------------------
    // Auth functions — connected to backend via Axios
    // -------------------------------------------------------------
    const userLogin = async (email, password) => {
        try {
            const data = await loginAPI(email, password);
            if (data.success) {
                setToken(data.token);
                localStorage.setItem('token', data.token);
                setUser({ name: data.name, email, isAdmin: data.isAdmin });
                setIsLoggedIn(true);
                setIsAdmin(data.isAdmin === true);
                await fetchUserProfile(data.token);
                await fetchUserCart(data.token);
                return { success: true, isAdmin: data.isAdmin };
            } else {
                return { success: false, message: data.message };
            }
        } catch (error) {
            console.log(error);
            return { success: false, message: 'Network error. Please try again.' };
        }
    };

    const userSignup = async (name, email, password, registerAsAdmin = false) => {
        try {
            const data = await registerAPI(name, email, password, registerAsAdmin);
            if (data.success) {
                setToken(data.token);
                localStorage.setItem('token', data.token);
                setUser({ name: data.name, email, isAdmin: data.isAdmin });
                setIsLoggedIn(true);
                setIsAdmin(data.isAdmin === true);
                await fetchUserProfile(data.token);
                return { success: true, isAdmin: data.isAdmin };
            } else {
                return { success: false, message: data.message };
            }
        } catch (error) {
            console.log(error);
            return { success: false, message: 'Network error. Please try again.' };
        }
    };

    const handleLogoutCleanup = () => {
        setToken('');
        setUser(null);
        setIsLoggedIn(false);
        setIsAdmin(false);
        setCartItems({});
        localStorage.removeItem('token');
    };

    const userLogout = () => {
        handleLogoutCleanup();
    };

    const updateUserProfile = async (updatedData) => {
        try {
            const data = await updateProfileAPI(token, updatedData);
            if (data.success) {
                setUser(data.user);
                return true;
            } else {
                toast.error(data.message || 'Profile update failed');
                return false;
            }
        } catch (error) {
            console.log(error);
            toast.error('Network error. Please try again.');
            return false;
        }
    };

    // -------------------------------------------------------------
    // Product management — stored in MongoDB via backend API
    // -------------------------------------------------------------
    const addProduct = async (product) => {
        try {
            const productData = {
                ...product,
                adminEmail: user?.email || 'unknown',
            };
            const data = await addProductAPI(token, productData);
            if (data.success) {
                // Refresh products list from backend
                await fetchProducts();
                return data.product;
            } else {
                toast.error(data.message || 'Failed to add product');
                return null;
            }
        } catch (error) {
            console.log(error);
            toast.error('Network error. Failed to add product.');
            return null;
        }
    };

    const removeProduct = async (productId) => {
        try {
            const data = await removeProductAPI(token, productId);
            if (data.success) {
                // Refresh products list from backend
                await fetchProducts();
                return true;
            } else {
                toast.error(data.message || 'Failed to remove product');
                return false;
            }
        } catch (error) {
            console.log(error);
            toast.error('Network error. Failed to remove product.');
            return false;
        }
    };

    // -------------------------------------------------------------
    // Cart functions — connected to backend via Axios
    // -------------------------------------------------------------
    const addToCart = async (itemId, size) => {
        if (!isLoggedIn) {
            toast.error('Please login to add items to cart');
            navigate('/login');
            return;
        }

        if (!size) {
            toast.error('Select product size');
            return;
        }

        let cartData = structuredClone(cartItems);

        if (cartData[itemId]) {
            if (cartData[itemId][size]) {
                cartData[itemId][size] += 1;
            } else {
                cartData[itemId][size] = 1;
            }
        } else {
            cartData[itemId] = {};
            cartData[itemId][size] = 1;
        }
        setCartItems(cartData);

        if (token) {
            try {
                await addToCartAPI(token, itemId, size);
            } catch (error) {
                console.log(error);
                toast.error('Failed to update cart');
            }
        }
    }

    const updateQuantity = async (itemId, size, quantity) => {
        let cartData = structuredClone(cartItems);
        cartData[itemId][size] = quantity;
        setCartItems(cartData);

        if (token) {
            try {
                await updateCartAPI(token, itemId, size, quantity);
            } catch (error) {
                console.log(error);
                toast.error('Failed to update cart');
            }
        }
    }

    const getCartCount = () => {
        let totalCount = 0;
        for (const items in cartItems) {
            for (const item in cartItems[items]) {
                try {
                    if (cartItems[items][item] > 0) {
                        totalCount += cartItems[items][item];
                    }
                } catch (error) {
                }
            }
        }
        return totalCount;
    }

    const getCartAmount = () => {
        let totalAmount = 0;
        for (const items in cartItems) {
            let itemInfo = products.find((product) => product._id === items);
            for (const item in cartItems[items]) {
                try {
                    if (cartItems[items][item] > 0) {
                        totalAmount += itemInfo.price * cartItems[items][item];
                    }
                } catch (error) {
                }
            }
        }
        return totalAmount;
    }

    const value = {
        currency, delivery_fee,
        products,
        navigate,
        search, setSearch,
        showSearch, setShowSearch,
        addToCart, updateQuantity,
        cartItems, setCartItems,
        getCartCount, getCartAmount,
        isAdmin,
        addProduct, removeProduct,
        user, isLoggedIn, token,
        userLogin, userSignup, userLogout, updateUserProfile
    }

    return (
        <ShopContext.Provider value={value}>
            {props.children}
        </ShopContext.Provider>
    )


}

export default ShopContextProvider;