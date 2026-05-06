import React, { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import { toast } from 'react-toastify'

const Login = () => {

    const [currentState, setCurrentState] = useState('Login');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [registerAsAdmin, setRegisterAsAdmin] = useState(false);
    const [loading, setLoading] = useState(false);
    const { userLogin, userSignup, isLoggedIn, navigate, token } = useContext(ShopContext);

    // If already logged in and landing on this page, redirect
    useEffect(() => {
        if (token) {
            navigate('/');
        }
    }, [token]);

    const onSubmitHandler = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (currentState === 'Login') {
                const result = await userLogin(email, password);
                if (result.success) {
                    toast.success('Login successful!');
                    if (result.isAdmin) {
                        navigate('/admin');
                    } else {
                        navigate('/');
                    }
                } else {
                    toast.error(result.message || 'Invalid email or password');
                }
            } else {
                const result = await userSignup(name, email, password, registerAsAdmin);
                if (result.success) {
                    toast.success('Account created successfully!');
                    if (result.isAdmin) {
                        navigate('/admin');
                    } else {
                        navigate('/');
                    }
                } else {
                    toast.error(result.message || 'Signup failed');
                }
            }
        } catch (error) {
            toast.error('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <form onSubmit={onSubmitHandler} className='flex flex-col items-center w-[90%] sm:max-w-96 m-auto mt-14 gap-4 text-gray-800'>
            <div className='inline-flex items-center gap-2 mb-2 mt-10'>
                <p className='prata-regular text-3xl'>{currentState}</p>
                <hr className=' border-none h-[1.5px] w-8 bg-gray-800' />
            </div>
            {currentState === 'Login' ? null : (
                <input 
                    onChange={(e) => setName(e.target.value)} 
                    value={name} 
                    className='w-full px-3 py-2 border border-gray-800' 
                    type="text" 
                    placeholder='Name' 
                    required 
                />
            )}
            <input 
                onChange={(e) => setEmail(e.target.value)} 
                value={email} 
                className='w-full px-3 py-2 border border-gray-800' 
                type="email" 
                placeholder='Email' 
                required 
            />
            <input 
                onChange={(e) => setPassword(e.target.value)} 
                value={password} 
                className='w-full px-3 py-2 border border-gray-800' 
                type="password" 
                placeholder='Password' 
                required 
            />

            {/* Admin toggle - only shown during Sign Up */}
            {currentState !== 'Login' && (
                <div className='w-full flex items-center gap-3 py-1'>
                    <input
                        type='checkbox'
                        id='adminToggle'
                        checked={registerAsAdmin}
                        onChange={(e) => setRegisterAsAdmin(e.target.checked)}
                        className='w-4 h-4 accent-black'
                    />
                    <label htmlFor='adminToggle' className='text-sm cursor-pointer flex items-center gap-2'>
                        Register as Admin
                        <span className='text-xs px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full'>
                            gives access to admin panel
                        </span>
                    </label>
                </div>
            )}

            <div className='w-full flex justify-between text-sm mt-[-8px]'>
                <p className='cursor-pointer'>Forgot your password?</p>
                {
                    currentState === 'Login'
                        ? <p onClick={() => { setCurrentState('Sign Up'); setRegisterAsAdmin(false); }} className='cursor-pointer'>Create account</p>
                        : <p onClick={() => setCurrentState('Login')} className='cursor-pointer'>Login here</p>
                }
            </div>
            <button disabled={loading} type='submit' className='bg-black text-white font-light px-8 py-2 mt-4 disabled:opacity-50 disabled:cursor-not-allowed'>
                {loading ? 'Please wait...' : (currentState === 'Login' ? 'Sign in' : 'Sign up')}
            </button>
        </form>
    )
}

export default Login
