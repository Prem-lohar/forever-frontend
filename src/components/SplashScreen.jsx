import React, { useEffect, useState } from 'react';
import { assets } from '../assets/assets';

const SplashScreen = ({ onFinish }) => {
    const [fade, setFade] = useState(false);

    useEffect(() => {
        // Start fading out after 3 seconds
        const fadeTimer = setTimeout(() => {
            setFade(true);
        }, 3000);

        // Completely finish and unmount at 4 seconds
        const finishTimer = setTimeout(() => {
            onFinish();
        }, 4000);

        return () => {
            clearTimeout(fadeTimer);
            clearTimeout(finishTimer);
        };
    }, [onFinish]);

    return (
        <div className={`fixed inset-0 z-[100] flex items-center justify-center bg-white transition-opacity duration-1000 ${fade ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
            <div className="flex flex-col items-center gap-4">
                <img src={assets.logo} alt="Logo" className="w-64 sm:w-80 animate-pulse" />
            </div>
        </div>
    );
};

export default SplashScreen;
