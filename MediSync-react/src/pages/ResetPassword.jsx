import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { apiService } from '../services/api';
import { useToast } from '../components/Toast';



const ResetPassword = () => {
    const { showToast } = useToast();

    const [formData, setFormData] = useState({
        newPassword: '',
        confirmPassword: '',
        code: ''
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    useEffect(() => {
        const codeFromUrl = searchParams.get('code');
        if (codeFromUrl) {
            setFormData(prev => ({
                ...prev,
                code: codeFromUrl
            }));
        }
    }, [searchParams]);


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

        // Validation
        if (!formData.code) {
            showToast('Reset code is missing. Please use the link from your email.', 'error');
            setLoading(false);
            return;
        }

        if (formData.newPassword !== formData.confirmPassword) {
            showToast('New password and confirm password do not match', 'error');
            setLoading(false);
            return;
        }

        if (formData.newPassword.length < 5) {
            showToast('New password must be at least 5 characters long', 'error');
            setLoading(false);
            return;
        }

        try {
            const resetData = {
                newPassword: formData.newPassword,
                code: formData.code
            };

            const response = await apiService.resetPassword(resetData);

            if (response.data.statusCode === 200) {
                showToast('Password reset successfully! You can now login.', 'success');
                setFormData({
                    newPassword: '',
                    confirmPassword: '',
                    code: formData.code // Keep code for display
                });
                navigate('/login');
            } else {
                showToast(response.data.message || 'Failed to reset password', 'error');
            }
        } catch (error) {
            showToast(error.response?.data?.message || 'An error occurred while resetting your password', 'error');
        } finally {
            setLoading(false);
        }
    };





    return (
        <div className="flex-grow w-full flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
            <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Reset Password</h2>
                    <p className="text-gray-500 mt-2">Enter your new password below</p>
                </div>

                {!formData.code && (
                    <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-lg text-red-700 text-sm font-medium">
                        Invalid reset link. Please use the link sent to your email.
                    </div>
                )}



                {formData.code && (
                    <>
                        <div className="mb-6 bg-blue-50 rounded-2xl p-4 border border-blue-100 text-sm">
                            <p className="text-blue-900 font-medium">
                                <span className="text-blue-700 font-semibold mr-1">Reset Code:</span> 
                                {formData.code}
                            </p>
                            <p className="text-blue-600/80 text-xs mt-1">This code was extracted from your reset link</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                                <input
                                    type="password"
                                    name="newPassword"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-gray-900 placeholder-gray-400 bg-gray-50 focus:bg-white"
                                    value={formData.newPassword}
                                    onChange={handleChange}
                                    placeholder="Enter your new password"
                                    required
                                    minLength={6}
                                />
                                <p className="mt-2 text-xs text-gray-500">Must be at least 6 characters long</p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
                                <input
                                    type="password"
                                    name="confirmPassword"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-gray-900 placeholder-gray-400 bg-gray-50 focus:bg-white"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    placeholder="Confirm your new password"
                                    required
                                    minLength={6}
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full flex justify-center py-3.5 px-4 mt-2 border border-transparent rounded-xl shadow-sm text-base font-semibold text-white bg-primary hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5"
                                disabled={loading}
                            >
                                {loading ? 'Resetting...' : 'Reset Password'}
                            </button>
                        </form>
                    </>
                )}

                <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col space-y-3 text-center text-sm">
                    <p className="text-gray-600">
                        Remember your password?{' '}
                        <Link to="/login" className="font-semibold text-primary hover:text-blue-600 transition-colors">Back to Login</Link>
                    </p>
                    <p className="text-gray-600">
                        Need a new reset link?{' '}
                        <Link to="/forgot-password" className="font-semibold text-primary hover:text-blue-600 transition-colors">Request again</Link>
                    </p>
                </div>

                <div className="mt-8 bg-gray-50 rounded-2xl p-5 border border-gray-100">
                    <h4 className="text-sm font-semibold text-gray-900 mb-3">Password Requirements:</h4>
                    <ul className="text-xs space-y-2">
                        <li className={`flex items-center ${formData.newPassword.length >= 5 ? 'text-green-600 font-medium' : 'text-gray-500'}`}>
                            <span className="mr-2">{formData.newPassword.length >= 5 ? '✓' : '○'}</span>
                            At least 5 characters long
                        </li>
                        <li className={`flex items-center ${formData.newPassword && formData.confirmPassword && formData.newPassword === formData.confirmPassword ? 'text-green-600 font-medium' : 'text-gray-500'}`}>
                            <span className="mr-2">{formData.newPassword && formData.confirmPassword && formData.newPassword === formData.confirmPassword ? '✓' : '○'}</span>
                            Passwords match
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
export default ResetPassword;