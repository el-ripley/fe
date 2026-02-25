"use client";

import { Toaster as HotToaster } from 'react-hot-toast';
import { CustomToast } from './custom-toast';

export function CustomToaster() {
  return (
    <HotToaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        className: '',
        style: {
          background: 'transparent',
          color: '#fff',
          padding: 0,
          margin: 0,
        },
      }}
    >
      {(t) => {
        // Determine toast type based on the toast data or default to success
        const message = typeof t.message === 'string' ? t.message : 'Notification';
        
        // Determine type based on toast method used
        let type: 'success' | 'error' | 'loading' = 'success';
        if (t.type === 'error') type = 'error';
        else if (t.type === 'loading') type = 'loading';
        
        return (
          <CustomToast 
            t={t} 
            message={message} 
            type={type}
          />
        );
      }}
    </HotToaster>
  );
}
