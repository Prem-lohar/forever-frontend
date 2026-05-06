import React, { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from '../components/Title';
import { getUserOrdersAPI } from '../api/api';
import { toast } from 'react-toastify';

const orderStatuses = ["Order Placed", "Packing", "Shipped", "Out for delivery", "Delivered"];

const Orders = () => {

    const { products, currency, token } = useContext(ShopContext);
    const [orderData, setOrderData] = useState([]);
    const [trackingIndex, setTrackingIndex] = useState(null);

    const loadOrderData = async () => {
        if (!token) return null;
        try {
            const data = await getUserOrdersAPI(token);
            if (data.success) {
                let allItems = [];
                data.orders.map((order) => {
                    order.items.map((item) => {
                        item['status'] = order.status;
                        item['payment'] = order.payment;
                        item['paymentMethod'] = order.paymentMethod;
                        item['date'] = order.date;
                        allItems.push(item);
                    })
                });
                setOrderData(allItems.reverse());
            }
        } catch (error) {
            console.log(error);
        }
    }

    const trackOrder = async (index) => {
        await loadOrderData();
        setTrackingIndex(trackingIndex === index ? null : index);
    }

    useEffect(() => {
        loadOrderData();
    }, [token]);

    return (
        <div className='border-t pt-16'>

            <div className='text-2xl'>
                <Title text1={'MY'} text2={'ORDERS'} />
            </div>

            <div>
                {orderData.map((item, index) => (
                    <div key={index} className='py-4 border-t border-b text-gray-700 flex flex-col gap-4'>
                        <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
                            <div className='flex items-start gap-6 text-sm '>
                                <img className='w-16 sm:w-20' src={item.image[0]} alt="" />
                                <div>
                                    <p className='sm:text-base font-medium'>{item.name}</p>
                                    <div className='flex items-center gap-3 mt-2 text-base text-gray-700'>
                                        <p className='text-lg'>{currency}{item.price}</p>
                                        <p>Quantity: {item.quantity}</p>
                                        <p>Size: {item.size}</p>
                                    </div>
                                    <p className='mt-2'>Date: <span className='text-gray-400'>{new Date(item.date).toDateString()}</span></p>
                                    <p className='mt-2'>Payment: <span className='text-gray-400'>{item.paymentMethod}</span></p>
                                </div>
                            </div>
                            <div className='md:w-1/2 flex justify-between'>
                                <div className='flex items-center gap-2'>
                                    <p className={`min-w-2 h-2 rounded-full ${item.status === 'Delivered' ? 'bg-green-500' : 'bg-green-300'}`}></p>
                                    <p className='text-sm md:text-base'>{item.status}</p>
                                </div>
                                <button onClick={() => trackOrder(index)} className='border px-4 py-2 text-sm font-medium rounded-sm'>Track Order</button>
                            </div>
                        </div>
                        
                        {/* Progress Bar Section */}
                        {trackingIndex === index && (
                            <div className='mt-4 p-4 border rounded-lg bg-gray-50 transition-all'>
                                <div className='flex items-center justify-between text-xs sm:text-sm font-medium text-gray-500'>
                                    {orderStatuses.map((status, i) => {
                                        const currentStatusIndex = orderStatuses.indexOf(item.status);
                                        const isCompleted = i <= currentStatusIndex;
                                        return (
                                            <div key={i} className='flex flex-col items-center flex-1 relative'>
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center z-10 relative ${isCompleted ? 'bg-green-500 text-white' : 'bg-gray-300'}`}>
                                                    {isCompleted && (
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                                                    )}
                                                </div>
                                                <p className={`mt-2 text-center text-[10px] sm:text-xs ${isCompleted ? 'text-green-600 font-bold' : ''}`}>{status}</p>
                                                {/* Connecting Line */}
                                                {i !== orderStatuses.length - 1 && (
                                                    <div className={`absolute top-4 left-1/2 w-full h-1 ${i < currentStatusIndex ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                                                )}
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>


        </div>
    )
}

export default Orders
