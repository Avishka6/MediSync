import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiService } from '../services/api';
import { useToast } from '../components/Toast';


const ForgotPassword = () => {
    const { showToast } = useToast();

    const [formData, setFormData] = useState({
        email: ''
    });


    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');


    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };


    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const response = await apiService.forgetPassword(formData);

            if (response.data.statusCode === 200) {
                showToast('Password reset instructions have been sent to your email!', 'success');
                setFormData({ email: '' });
            } else {
                showToast(response.data.message || 'Failed to send reset instructions', 'error');
            }
        } catch (error) {
            showToast(error.response?.data?.message || 'An error occurred while processing your request', 'error');
        } finally {
            setLoading(false);
        }
    };





    return (
        <div className="flex-grow w-full flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
            <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Forgot Password</h2>
                    <p className="text-gray-500 mt-2">Reset your account password</p>
                </div>



                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                        <input
                            type="email"
                            name="email"
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-gray-900 placeholder-gray-400 bg-gray-50 focus:bg-white"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Enter your registered email"
                            required
                        />
                        <p className="mt-2 text-xs text-gray-500">
                            Enter your email address and we'll send you instructions to reset your password.
                        </p>
                    </div>

                    <button
                        type="submit"
                        className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-sm text-base font-semibold text-white bg-primary hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5"
                        disabled={loading}
                    >
                        {loading ? 'Sending...' : 'Send Reset Instructions'}
                    </button>
                </form>

                <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col space-y-3 text-center text-sm">
                    <p className="text-gray-600">
                        Remember your password?{' '}
                        <Link to="/login" className="font-semibold text-primary hover:text-blue-600 transition-colors">Back to Login</Link>
                    </p>
                    <p className="text-gray-600">
                        Don't have an account?{' '}
                        <Link to="/register" className="font-semibold text-primary hover:text-blue-600 transition-colors">Register here</Link>
                    </p>
                </div>

                <div className="mt-8 bg-blue-50 rounded-2xl p-5 border border-blue-100">
                    <h4 className="text-sm font-semibold text-blue-900 mb-3">What happens next?</h4>
                    <ul className="text-xs text-blue-800 space-y-2 list-disc pl-4">
                        <li>Check your email for a password reset link</li>
                        <li>The reset code will expire after a certain period</li>
                        <li>If you don't see the email, check your spam folder</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
export default ForgotPassword;