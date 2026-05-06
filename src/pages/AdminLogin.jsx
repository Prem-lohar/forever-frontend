import React, { useContext } from 'react'
import { ShopContext } from '../context/ShopContext'

// AdminLogin is now deprecated - redirect to unified login
const AdminLogin = () => {
    const { navigate } = useContext(ShopContext);
    navigate('/login');
    return null;
}

export default AdminLogin
