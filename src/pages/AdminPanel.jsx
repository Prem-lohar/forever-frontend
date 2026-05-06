import React, { useContext, useState, useEffect } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from '../components/Title'
import { toast } from 'react-toastify'
import DashboardCharts from '../components/DashboardCharts'
import { getAdminOrdersAPI, updateOrderStatusAPI } from '../api/api'

const AdminPanel = () => {
    const { isAdmin, isLoggedIn, user, userLogout, navigate, products, currency, addProduct, removeProduct, token } = useContext(ShopContext);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [adminOrders, setAdminOrders] = useState([]);

    const loadAdminOrders = async () => {
        if (!token) return;
        try {
            const data = await getAdminOrdersAPI(token);
            if (data.success) {
                setAdminOrders(data.orders.reverse());
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            console.log(error);
            toast.error("Failed to load orders");
        }
    }

    useEffect(() => {
        if (activeTab === 'orders') {
            loadAdminOrders();
        }
    }, [activeTab, token]);

    const statusHandler = async (event, orderId) => {
        try {
            const data = await updateOrderStatusAPI(token, orderId, event.target.value);
            if (data.success) {
                toast.success("Order status updated");
                await loadAdminOrders();
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            console.log(error);
            toast.error("Failed to update status");
        }
    }

    // Add Product form state
    const [productName, setProductName] = useState('');
    const [productDesc, setProductDesc] = useState('');
    const [productPrice, setProductPrice] = useState('');
    const [productCategory, setProductCategory] = useState('Men');
    const [productSubCategory, setProductSubCategory] = useState('Topwear');
    const [productSizes, setProductSizes] = useState([]);
    const [productBestseller, setProductBestseller] = useState(false);
    const [productImages, setProductImages] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);

    // Show error message if not logged in or not admin
    if (!isLoggedIn || !isAdmin) {
        return (
            <div className='min-h-[80vh] flex flex-col items-center justify-center p-4'>
                <div className='text-center p-8 border rounded-xl shadow-sm bg-white max-w-md w-full'>
                    <div className='w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4'>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                    <h2 className='text-2xl font-semibold mb-2'>Access Denied</h2>
                    <p className='text-gray-500 mb-6'>
                        {isLoggedIn 
                            ? "You are logged in, but not as an administrator. Only administrators can access this panel."
                            : "You must be logged in as an administrator to access this panel."}
                    </p>
                    
                    {!isLoggedIn && (
                        <button 
                            onClick={() => navigate('/login')}
                            className='bg-black text-white px-6 py-2.5 rounded-lg w-full hover:bg-gray-800 transition-colors'
                        >
                            Go to Login
                        </button>
                    )}
                    <button 
                        onClick={() => navigate('/')}
                        className={`mt-3 text-gray-500 hover:text-black transition-colors text-sm ${isLoggedIn ? 'bg-gray-100 px-6 py-2.5 rounded-lg w-full text-black hover:bg-gray-200' : ''}`}
                    >
                        Return to Home
                    </button>
                </div>
            </div>
        );
    }

    // Filter products specific to the logged-in admin user
    const myProducts = products.filter(p => p.adminEmail === user?.email);

    const totalProducts = myProducts.length;
    const categories = [...new Set(myProducts.map(p => p.category))];
    const totalValue = myProducts.reduce((sum, p) => sum + p.price, 0);

    const handleLogout = () => {
        userLogout();
        navigate('/');
    }

    const toggleSize = (size) => {
        setProductSizes(prev =>
            prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]
        );
    };

    const handleImageUpload = (e) => {
        const files = Array.from(e.target.files);
        if (files.length + productImages.length > 4) {
            toast.error('Maximum 4 images allowed');
            return;
        }

        files.forEach(file => {
            const reader = new FileReader();
            reader.onloadend = () => {
                setProductImages(prev => [...prev, reader.result]);
                setImagePreviews(prev => [...prev, reader.result]);
            };
            reader.readAsDataURL(file);
        });
    };

    const removeImage = (index) => {
        setProductImages(prev => prev.filter((_, i) => i !== index));
        setImagePreviews(prev => prev.filter((_, i) => i !== index));
    };

    const resetForm = () => {
        setProductName('');
        setProductDesc('');
        setProductPrice('');
        setProductCategory('Men');
        setProductSubCategory('Topwear');
        setProductSizes([]);
        setProductBestseller(false);
        setProductImages([]);
        setImagePreviews([]);
    };

    const handleAddProduct = async (e) => {
        e.preventDefault();

        if (productImages.length === 0) {
            toast.error('Please upload at least one product image');
            return;
        }
        if (productSizes.length === 0) {
            toast.error('Please select at least one size');
            return;
        }

        const newProduct = {
            name: productName,
            description: productDesc,
            price: Number(productPrice),
            image: productImages,
            category: productCategory,
            subCategory: productSubCategory,
            sizes: productSizes,
            bestseller: productBestseller,
        };

        const result = await addProduct(newProduct);
        if (result) {
            toast.success('Product added successfully!');
            resetForm();
            setActiveTab('products');
        }
    };

    const handleRemoveProduct = async (productId) => {
        const result = await removeProduct(productId);
        if (result) {
            toast.success('Product removed successfully');
        } else {
            toast.error('Failed to remove product');
        }
    };

    const subCategoryOptions = {
        Men: ['Topwear', 'Bottomwear', 'Winterwear'],
        Women: ['Topwear', 'Bottomwear', 'Winterwear'],
        Kids: ['Topwear', 'Bottomwear', 'Winterwear'],
    };

    return (
        <div className='min-h-screen'>
            {/* Admin Header */}
            <div className='flex items-center justify-between py-4 mb-8 border-b'>
                <div className='flex items-center gap-3'>
                    <div className='w-10 h-10 rounded-full bg-black text-white flex items-center justify-center font-semibold text-lg'>
                        {user?.name?.charAt(0).toUpperCase() || 'A'}
                    </div>
                    <div>
                        <p className='font-medium text-gray-800'>Welcome, {user?.name || 'Admin'}</p>
                        <p className='text-xs text-gray-500'>{user?.email}</p>
                    </div>
                </div>
                <button onClick={handleLogout} className='px-4 py-2 text-sm border border-gray-300 rounded hover:bg-black hover:text-white transition-all'>
                    Logout
                </button>
            </div>

            <div className='text-2xl text-center'>
                <Title text1={'ADMIN'} text2={'PANEL'} />
            </div>

            {/* Tab Navigation */}
            <div className='flex gap-4 border-b mb-8 mt-6'>
                {['dashboard', 'add product', 'products', 'orders'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`pb-3 px-4 text-sm font-medium capitalize transition-all ${
                            activeTab === tab 
                            ? 'border-b-2 border-black text-black' 
                            : 'text-gray-400 hover:text-gray-600'
                        }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Dashboard Tab */}
            {activeTab === 'dashboard' && (
                <div>
                    {/* Stats Cards */}
                    <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8'>
                        <div className='border rounded-lg p-6 hover:shadow-md transition-shadow'>
                            <p className='text-gray-500 text-sm'>Total Products</p>
                            <p className='text-3xl font-semibold mt-1'>{totalProducts}</p>
                        </div>
                        <div className='border rounded-lg p-6 hover:shadow-md transition-shadow'>
                            <p className='text-gray-500 text-sm'>Categories</p>
                            <p className='text-3xl font-semibold mt-1'>{categories.length}</p>
                        </div>
                        <div className='border rounded-lg p-6 hover:shadow-md transition-shadow'>
                            <p className='text-gray-500 text-sm'>Inventory Value</p>
                            <p className='text-3xl font-semibold mt-1'>{currency}{totalValue.toLocaleString()}</p>
                        </div>
                        <div className='border rounded-lg p-6 hover:shadow-md transition-shadow'>
                            <p className='text-gray-500 text-sm'>Avg. Price</p>
                            <p className='text-3xl font-semibold mt-1'>{currency}{totalProducts > 0 ? Math.round(totalValue / totalProducts) : 0}</p>
                        </div>
                    </div>

                    {/* Category Breakdown */}
                    <div className='border rounded-lg p-6'>
                        <h3 className='font-medium text-lg mb-4'>Category Breakdown</h3>
                        <div className='space-y-3'>
                            {categories.map(cat => {
                                const count = myProducts.filter(p => p.category === cat).length;
                                const percent = totalProducts > 0 ? Math.round((count / totalProducts) * 100) : 0;
                                return (
                                    <div key={cat}>
                                        <div className='flex justify-between text-sm mb-1'>
                                            <span className='text-gray-600'>{cat}</span>
                                            <span className='font-medium'>{count} items ({percent}%)</span>
                                        </div>
                                        <div className='w-full bg-gray-100 rounded-full h-2'>
                                            <div 
                                                className='bg-black rounded-full h-2 transition-all duration-500' 
                                                style={{ width: `${percent}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                    {/* Sales Charts */}
                    <DashboardCharts products={myProducts} />
                </div>
            )}

            {/* Add Product Tab */}
            {activeTab === 'add product' && (
                <div className='max-w-3xl mx-auto'>
                    <form onSubmit={handleAddProduct} className='space-y-6'>

                        {/* Image Upload */}
                        <div>
                            <label className='block text-sm font-medium text-gray-700 mb-2'>
                                Product Images <span className='text-gray-400'>(Max 4 images)</span>
                            </label>
                            <div className='flex gap-4 flex-wrap'>
                                {imagePreviews.map((preview, index) => (
                                    <div key={index} className='relative w-24 h-24 border rounded-lg overflow-hidden group'>
                                        <img src={preview} alt={`Preview ${index + 1}`} className='w-full h-full object-cover' />
                                        <button
                                            type='button'
                                            onClick={() => removeImage(index)}
                                            className='absolute inset-0 bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center'
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                            </svg>
                                        </button>
                                    </div>
                                ))}
                                {imagePreviews.length < 4 && (
                                    <label className='w-24 h-24 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-gray-400 hover:bg-gray-50 transition-all'>
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                        </svg>
                                        <span className='text-xs text-gray-400 mt-1'>Upload</span>
                                        <input
                                            type='file'
                                            accept='image/*'
                                            multiple
                                            onChange={handleImageUpload}
                                            className='hidden'
                                        />
                                    </label>
                                )}
                            </div>
                        </div>

                        {/* Product Name */}
                        <div>
                            <label className='block text-sm font-medium text-gray-700 mb-2'>Product Name</label>
                            <input
                                type='text'
                                value={productName}
                                onChange={(e) => setProductName(e.target.value)}
                                placeholder='Enter product name'
                                className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors'
                                required
                            />
                        </div>

                        {/* Product Description */}
                        <div>
                            <label className='block text-sm font-medium text-gray-700 mb-2'>Product Description</label>
                            <textarea
                                value={productDesc}
                                onChange={(e) => setProductDesc(e.target.value)}
                                placeholder='Write a detailed product description...'
                                rows={4}
                                className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors resize-none'
                                required
                            />
                        </div>

                        {/* Category, Sub Category, Price Row */}
                        <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
                            <div>
                                <label className='block text-sm font-medium text-gray-700 mb-2'>Category</label>
                                <select
                                    value={productCategory}
                                    onChange={(e) => {
                                        setProductCategory(e.target.value);
                                        setProductSubCategory(subCategoryOptions[e.target.value][0]);
                                    }}
                                    className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors bg-white'
                                >
                                    <option value='Men'>Men</option>
                                    <option value='Women'>Women</option>
                                    <option value='Kids'>Kids</option>
                                </select>
                            </div>
                            <div>
                                <label className='block text-sm font-medium text-gray-700 mb-2'>Sub Category</label>
                                <select
                                    value={productSubCategory}
                                    onChange={(e) => setProductSubCategory(e.target.value)}
                                    className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors bg-white'
                                >
                                    {subCategoryOptions[productCategory].map(sub => (
                                        <option key={sub} value={sub}>{sub}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className='block text-sm font-medium text-gray-700 mb-2'>Price ({currency})</label>
                                <input
                                    type='number'
                                    value={productPrice}
                                    onChange={(e) => setProductPrice(e.target.value)}
                                    placeholder='0'
                                    min='1'
                                    className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors'
                                    required
                                />
                            </div>
                        </div>

                        {/* Sizes */}
                        <div>
                            <label className='block text-sm font-medium text-gray-700 mb-2'>Available Sizes</label>
                            <div className='flex gap-3'>
                                {['S', 'M', 'L', 'XL', 'XXL'].map(size => (
                                    <button
                                        key={size}
                                        type='button'
                                        onClick={() => toggleSize(size)}
                                        className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                                            productSizes.includes(size)
                                                ? 'bg-black text-white shadow-md'
                                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                        }`}
                                    >
                                        {size}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Bestseller Toggle */}
                        <div className='flex items-center gap-3'>
                            <input
                                type='checkbox'
                                id='bestseller'
                                checked={productBestseller}
                                onChange={(e) => setProductBestseller(e.target.checked)}
                                className='w-4 h-4 accent-black'
                            />
                            <label htmlFor='bestseller' className='text-sm text-gray-700 cursor-pointer'>
                                Mark as Bestseller
                            </label>
                        </div>

                        {/* Submit Button */}
                        <div className='flex gap-4 pt-2'>
                            <button
                                type='submit'
                                className='px-8 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors font-medium'
                            >
                                Add Product
                            </button>
                            <button
                                type='button'
                                onClick={resetForm}
                                className='px-8 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium text-gray-600'
                            >
                                Reset
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Products Tab */}
            {activeTab === 'products' && (
                <div>
                    {/* Header with count */}
                    <div className='flex items-center justify-between mb-6'>
                        <p className='text-gray-500 text-sm'>
                            Showing all <span className='font-medium text-black'>{myProducts.length}</span> products
                        </p>
                        <button
                            onClick={() => setActiveTab('add product')}
                            className='flex items-center gap-2 px-4 py-2 bg-black text-white text-sm rounded-lg hover:bg-gray-800 transition-colors'
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                            </svg>
                            Add New Product
                        </button>
                    </div>

                    {/* Product Table */}
                    <div className='border rounded-lg overflow-hidden'>
                        <div className='overflow-x-auto'>
                            <table className='w-full'>
                                <thead className='bg-gray-50'>
                                    <tr>
                                        <th className='text-left py-3 px-4 text-sm font-medium text-gray-500'>Image</th>
                                        <th className='text-left py-3 px-4 text-sm font-medium text-gray-500'>Name</th>
                                        <th className='text-left py-3 px-4 text-sm font-medium text-gray-500'>Category</th>
                                        <th className='text-left py-3 px-4 text-sm font-medium text-gray-500'>Price</th>
                                        <th className='text-left py-3 px-4 text-sm font-medium text-gray-500'>Sizes</th>
                                        <th className='text-left py-3 px-4 text-sm font-medium text-gray-500'>Type</th>
                                        <th className='text-right py-3 px-4 text-sm font-medium text-gray-500'>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {myProducts.length > 0 ? myProducts.map((product, index) => (
                                        <tr key={product._id} className={`border-t ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-gray-100 transition-colors`}>
                                            <td className='py-3 px-4'>
                                                <img src={product.image[0]} alt={product.name} className='w-14 h-14 object-cover rounded-lg' />
                                            </td>
                                            <td className='py-3 px-4'>
                                                <p className='text-sm font-medium text-gray-800'>{product.name}</p>
                                                <p className='text-xs text-gray-400 mt-0.5 line-clamp-1'>{product.description}</p>
                                            </td>
                                            <td className='py-3 px-4'>
                                                <span className='text-xs px-2 py-1 bg-gray-100 rounded-full'>{product.category}</span>
                                                <span className='text-xs px-2 py-1 bg-gray-100 rounded-full ml-1'>{product.subCategory}</span>
                                            </td>
                                            <td className='py-3 px-4 text-sm font-medium'>{currency}{product.price}</td>
                                            <td className='py-3 px-4'>
                                                <div className='flex gap-1 flex-wrap'>
                                                    {product.sizes.map(size => (
                                                        <span key={size} className='text-xs px-2 py-0.5 border rounded'>{size}</span>
                                                    ))}
                                                </div>
                                            </td>
                                            <td className='py-3 px-4'>
                                                {product.adminEmail ? (
                                                    <span className='text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full'>Custom</span>
                                                ) : (
                                                    <span className='text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full'>Default</span>
                                                )}
                                            </td>
                                            <td className='py-3 px-4 text-right'>
                                                {product.adminEmail ? (
                                                    <button
                                                        onClick={() => handleRemoveProduct(product._id)}
                                                        className='text-red-400 hover:text-red-600 transition-colors p-1'
                                                        title='Remove product'
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                                        </svg>
                                                    </button>
                                                ) : (
                                                    <span className='text-xs text-gray-300'>—</span>
                                                )}
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="7" className="text-center py-6 text-gray-500">
                                                You haven't added any products yet.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* Orders Tab */}
            {activeTab === 'orders' && (
                <div>
                    {adminOrders.length === 0 ? (
                        <div className='border rounded-lg p-12 text-center'>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                            <p className='text-gray-500 text-lg'>No orders yet</p>
                            <p className='text-gray-400 text-sm mt-1'>Orders will appear here once customers start purchasing</p>
                        </div>
                    ) : (
                        <div className='grid grid-cols-1 gap-4'>
                            {adminOrders.map((order, index) => (
                                <div key={index} className='border rounded-lg p-5 grid grid-cols-1 sm:grid-cols-[0.5fr_2fr_1fr_1fr_1fr] lg:grid-cols-[0.5fr_2.5fr_1fr_1fr_1fr] items-start gap-4'>
                                    {/* Icon */}
                                    <div className='hidden sm:block text-gray-300'>
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
                                        </svg>
                                    </div>
                                    
                                    {/* Order items and Customer details */}
                                    <div>
                                        <div className='mb-3'>
                                            {order.items.map((item, i) => (
                                                <p className='text-sm text-gray-800' key={i}>
                                                    {item.name} x {item.quantity} <span>{item.size}</span>
                                                    {i !== order.items.length - 1 && ', '}
                                                </p>
                                            ))}
                                        </div>
                                        <p className='font-medium text-gray-800 mt-3 mb-2'>{order.address.firstName + " " + order.address.lastName}</p>
                                        <div className='text-gray-500 text-sm space-y-0.5'>
                                            <p>{order.address.email} | {order.address.phone}</p>
                                            <p>{order.address.street + ", "}</p>
                                            <p>{order.address.city + ", " + order.address.state + ", " + order.address.country + ", " + order.address.zipcode}</p>
                                        </div>
                                    </div>

                                    {/* Items length & Date */}
                                    <div className='text-sm text-gray-600'>
                                        <p>Items: {order.items.length}</p>
                                        <p className='mt-2'>Method: <b>{order.paymentMethod}</b></p>
                                        <p className='mt-2'>Payment: <span className={order.payment ? 'text-green-600' : 'text-red-500'}>{order.payment ? 'Done' : 'Pending'}</span></p>
                                        <p className='mt-2'>Date: {new Date(order.date).toLocaleDateString()}</p>
                                    </div>

                                    {/* Amount */}
                                    <div className='text-sm sm:text-base font-medium'>
                                        <p>{currency}{order.amount}</p>
                                    </div>

                                    {/* Status dropdown */}
                                    <div>
                                        <select onChange={(e) => statusHandler(e, order._id)} value={order.status} className='p-2 font-semibold bg-gray-50 border border-gray-200 text-sm w-full outline-none mt-1 sm:mt-0'>
                                            <option value="Order Placed">Order Placed</option>
                                            <option value="Packing">Packing</option>
                                            <option value="Shipped">Shipped</option>
                                            <option value="Out for delivery">Out for delivery</option>
                                            <option value="Delivered">Delivered</option>
                                        </select>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

export default AdminPanel
