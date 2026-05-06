import React, { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from '../components/Title'
import { toast } from 'react-toastify'

const Profile = () => {
    const { user, isLoggedIn, navigate, userLogout, updateUserProfile, token } = useContext(ShopContext);
    const [isEditing, setIsEditing] = useState(false);
    const [saving, setSaving] = useState(false);

    // Form state for editing
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        state: '',
        zipcode: '',
        country: '',
    });

    // Redirect if not logged in
    useEffect(() => {
        if (!token) {
            navigate('/login');
        }
    }, [token]);

    if (!token || !user) {
        return null;
    }

    const startEditing = () => {
        setFormData({
            name: user.name || '',
            email: user.email || '',
            phone: user.phone || '',
            address: user.address || '',
            city: user.city || '',
            state: user.state || '',
            zipcode: user.zipcode || '',
            country: user.country || '',
        });
        setIsEditing(true);
    };

    const cancelEditing = () => {
        setIsEditing(false);
    };

    const handleChange = (e) => {
        setFormData(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!formData.name.trim()) {
            toast.error('Name is required');
            return;
        }
        setSaving(true);
        try {
            const success = await updateUserProfile(formData);
            if (success) {
                setIsEditing(false);
                toast.success('Profile updated successfully!');
            }
        } catch (error) {
            toast.error('Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    const handleLogout = () => {
        userLogout();
        navigate('/');
        toast.success('Logged out successfully');
    };

    const memberSince = user.createdAt
        ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
        : 'N/A';

    return (
        <div className='min-h-screen py-8'>
            <div className='text-2xl text-center mb-8'>
                <Title text1={'MY'} text2={'PROFILE'} />
            </div>

            <div className='max-w-2xl mx-auto'>

                {/* Profile Header Card */}
                <div className='border rounded-xl p-8 mb-6'>
                    <div className='flex items-start justify-between'>
                        <div className='flex items-center gap-5'>
                            <div className='w-20 h-20 rounded-full bg-gradient-to-br from-gray-800 to-gray-600 text-white flex items-center justify-center text-3xl font-semibold shadow-lg'>
                                {user.name?.charAt(0).toUpperCase() || 'U'}
                            </div>
                            <div>
                                <h2 className='text-xl font-semibold text-gray-800'>{user.name}</h2>
                                <p className='text-gray-500 text-sm mt-0.5'>{user.email}</p>
                                <p className='text-gray-400 text-xs mt-1'>Member since {memberSince}</p>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className='px-4 py-2 text-sm border border-red-200 text-red-500 rounded-lg hover:bg-red-50 transition-all'
                        >
                            Logout
                        </button>
                    </div>
                </div>

                {/* Profile Details / Edit Form */}
                <div className='border rounded-xl p-8'>
                    <div className='flex items-center justify-between mb-6'>
                        <h3 className='text-lg font-medium text-gray-800'>Personal Information</h3>
                        {!isEditing && (
                            <button
                                onClick={startEditing}
                                className='flex items-center gap-2 px-4 py-2 text-sm bg-black text-white rounded-lg hover:bg-gray-800 transition-colors'
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                    <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                                </svg>
                                Edit Profile
                            </button>
                        )}
                    </div>

                    {!isEditing ? (
                        /* View Mode */
                        <div className='space-y-5'>
                            <div className='grid grid-cols-1 sm:grid-cols-2 gap-5'>
                                <div>
                                    <p className='text-xs font-medium text-gray-400 uppercase tracking-wider mb-1'>Full Name</p>
                                    <p className='text-gray-800 font-medium'>{user.name || '—'}</p>
                                </div>
                                <div>
                                    <p className='text-xs font-medium text-gray-400 uppercase tracking-wider mb-1'>Email Address</p>
                                    <p className='text-gray-800 font-medium'>{user.email || '—'}</p>
                                </div>
                                <div>
                                    <p className='text-xs font-medium text-gray-400 uppercase tracking-wider mb-1'>Phone Number</p>
                                    <p className='text-gray-800 font-medium'>{user.phone || <span className='text-gray-300 italic'>Not provided</span>}</p>
                                </div>
                                <div>
                                    <p className='text-xs font-medium text-gray-400 uppercase tracking-wider mb-1'>Country</p>
                                    <p className='text-gray-800 font-medium'>{user.country || <span className='text-gray-300 italic'>Not provided</span>}</p>
                                </div>
                            </div>

                            <hr className='border-gray-100' />

                            <div>
                                <p className='text-xs font-medium text-gray-400 uppercase tracking-wider mb-1'>Street Address</p>
                                <p className='text-gray-800 font-medium'>{user.address || <span className='text-gray-300 italic'>Not provided</span>}</p>
                            </div>

                            <div className='grid grid-cols-1 sm:grid-cols-3 gap-5'>
                                <div>
                                    <p className='text-xs font-medium text-gray-400 uppercase tracking-wider mb-1'>City</p>
                                    <p className='text-gray-800 font-medium'>{user.city || <span className='text-gray-300 italic'>Not provided</span>}</p>
                                </div>
                                <div>
                                    <p className='text-xs font-medium text-gray-400 uppercase tracking-wider mb-1'>State</p>
                                    <p className='text-gray-800 font-medium'>{user.state || <span className='text-gray-300 italic'>Not provided</span>}</p>
                                </div>
                                <div>
                                    <p className='text-xs font-medium text-gray-400 uppercase tracking-wider mb-1'>Zip Code</p>
                                    <p className='text-gray-800 font-medium'>{user.zipcode || <span className='text-gray-300 italic'>Not provided</span>}</p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        /* Edit Mode */
                        <form onSubmit={handleSave} className='space-y-5'>
                            <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                                <div>
                                    <label className='block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5'>Full Name *</label>
                                    <input
                                        type='text'
                                        name='name'
                                        value={formData.name}
                                        onChange={handleChange}
                                        className='w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors'
                                        required
                                    />
                                </div>
                                <div>
                                    <label className='block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5'>Email Address</label>
                                    <input
                                        type='email'
                                        name='email'
                                        value={formData.email}
                                        className='w-full px-4 py-2.5 border border-gray-200 rounded-lg bg-gray-50 text-gray-400 cursor-not-allowed'
                                        disabled
                                    />
                                    <p className='text-xs text-gray-400 mt-1'>Email cannot be changed</p>
                                </div>
                            </div>

                            <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                                <div>
                                    <label className='block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5'>Phone Number</label>
                                    <input
                                        type='tel'
                                        name='phone'
                                        value={formData.phone}
                                        onChange={handleChange}
                                        placeholder='e.g. +1 234 567 8900'
                                        className='w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors'
                                    />
                                </div>
                                <div>
                                    <label className='block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5'>Country</label>
                                    <input
                                        type='text'
                                        name='country'
                                        value={formData.country}
                                        onChange={handleChange}
                                        placeholder='e.g. United States'
                                        className='w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors'
                                    />
                                </div>
                            </div>

                            <div>
                                <label className='block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5'>Street Address</label>
                                <input
                                    type='text'
                                    name='address'
                                    value={formData.address}
                                    onChange={handleChange}
                                    placeholder='e.g. 123 Main Street'
                                    className='w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors'
                                />
                            </div>

                            <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
                                <div>
                                    <label className='block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5'>City</label>
                                    <input
                                        type='text'
                                        name='city'
                                        value={formData.city}
                                        onChange={handleChange}
                                        placeholder='e.g. New York'
                                        className='w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors'
                                    />
                                </div>
                                <div>
                                    <label className='block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5'>State</label>
                                    <input
                                        type='text'
                                        name='state'
                                        value={formData.state}
                                        onChange={handleChange}
                                        placeholder='e.g. NY'
                                        className='w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors'
                                    />
                                </div>
                                <div>
                                    <label className='block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5'>Zip Code</label>
                                    <input
                                        type='text'
                                        name='zipcode'
                                        value={formData.zipcode}
                                        onChange={handleChange}
                                        placeholder='e.g. 10001'
                                        className='w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors'
                                    />
                                </div>
                            </div>

                            <div className='flex gap-3 pt-3'>
                                <button
                                    type='submit'
                                    disabled={saving}
                                    className='px-6 py-2.5 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors text-sm font-medium disabled:opacity-50'
                                >
                                    {saving ? 'Saving...' : 'Save Changes'}
                                </button>
                                <button
                                    type='button'
                                    onClick={cancelEditing}
                                    className='px-6 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-gray-600'
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    )}
                </div>

                {/* Quick Links */}
                <div className='grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6'>
                    <div
                        onClick={() => navigate('/orders')}
                        className='border rounded-xl p-5 cursor-pointer hover:shadow-md transition-all group'
                    >
                        <div className='flex items-center gap-3'>
                            <div className='w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center group-hover:bg-black group-hover:text-white transition-all'>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path d="M4 3a2 2 0 100 4h12a2 2 0 100-4H4z" />
                                    <path fillRule="evenodd" d="M3 8h14v7a2 2 0 01-2 2H5a2 2 0 01-2-2V8zm5 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <div>
                                <p className='font-medium text-gray-800'>My Orders</p>
                                <p className='text-xs text-gray-400'>View order history & tracking</p>
                            </div>
                        </div>
                    </div>
                    <div
                        onClick={() => navigate('/cart')}
                        className='border rounded-xl p-5 cursor-pointer hover:shadow-md transition-all group'
                    >
                        <div className='flex items-center gap-3'>
                            <div className='w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center group-hover:bg-black group-hover:text-white transition-all'>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                                </svg>
                            </div>
                            <div>
                                <p className='font-medium text-gray-800'>Shopping Cart</p>
                                <p className='text-xs text-gray-400'>View items in your cart</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Profile
