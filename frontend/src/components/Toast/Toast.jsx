import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

/**
 * Toast Notification Component
 * Provides global toast notifications throughout the app
 * 
 * Usage:
 * import { toast } from 'react-toastify';
 * toast.success('Success message');
 * toast.error('Error message');
 * toast.info('Info message');
 * toast.warning('Warning message');
 */
const Toast = () => {
  return (
    <ToastContainer
      position="top-right"
      autoClose={4000}
      hideProgressBar={false}
      newestOnTop={true}
      closeOnClick
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      theme="light"
    />
  );
};

export default Toast;
