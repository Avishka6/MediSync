import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';
import { useToast } from '../components/Toast';


const DoctorRegister = () => {
    const { showToast } = useToast();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        licenseNumber: '',
        specialization: '',
        roles: ['DOCTOR']
    });


    const [specializations, setSpecializations] = useState([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const [loadingSpecializations, setLoadingSpecializations] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchSpecializations();
    }, []);


    const fetchSpecializations = async () => {
        try {
            const response = await apiService.getAllSpecializations();
            if (response.data.statusCode === 200) {
                setSpecializations(response.data.data);
            }
        } catch (error) {
            showToast('Failed to load specializations', 'error');
        } finally {
            setLoadingSpecializations(false);
        }
    };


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

        if (!formData.specialization) {
            showToast('Please select a specialization', 'error');
            setLoading(false);
            return;
        }

        if (!formData.licenseNumber) {
            showToast('Please pass in your licenseNumber', 'error');
            setLoading(false);
            return;
        }

        try {
            const response = await apiService.register(formData);

            if (response.data.statusCode === 200) {
                showToast('Doctor registration successful! You can now login.', 'success');

                setFormData({
                    name: '',
                    email: '',
                    password: '',
                    licenseNumber: '',
                    specialization: '',
                    roles: ['DOCTOR']
                });

                navigate('/login');
            } else {
                showToast(response.data.message || 'Registration failed', 'error');
            }
        } catch (error) {
            showToast(error.response?.data?.message || 'An error occurred during registration', 'error');
        } finally {
            setLoading(false);
        }
    };





    return (
        <div className="flex-grow w-full flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
            <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Register as Doctor</h2>
                    <p className="text-gray-500 mt-2">Create your professional account</p>
                </div>



                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                        <input
                            type="text"
                            name="name"
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-gray-900 placeholder-gray-400 bg-gray-50 focus:bg-white"
                            placeholder="Enter your full name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                        <input
                            type="email"
                            name="email"
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-gray-900 placeholder-gray-400 bg-gray-50 focus:bg-white"
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                        <input
                            type="password"
                            name="password"
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-gray-900 placeholder-gray-400 bg-gray-50 focus:bg-white"
                            placeholder="Create a password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            minLength={6}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">License Number</label>
                        <input
                            type="text"
                            name="licenseNumber"
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-gray-900 placeholder-gray-400 bg-gray-50 focus:bg-white"
                            placeholder="Medical License Number"
                            value={formData.licenseNumber}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Specialization</label>
                        <div className="relative">
                            <select
                                name="specialization"
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-gray-900 bg-gray-50 focus:bg-white appearance-none"
                                value={formData.specialization}
                                onChange={handleChange}
                                required
                                disabled={loadingSpecializations}
                            >
                                <option value="" disabled>Select Specialization</option>
                                {specializations.map((spec) => (
                                    <option key={spec} value={spec}>
                                        {spec.replace(/_/g, ' ')}
                                    </option>
                                ))}
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                            </div>
                        </div>
                        {loadingSpecializations && (
                            <p className="mt-2 text-sm text-blue-600 animate-pulse">Loading specializations...</p>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="w-full flex justify-center py-3.5 px-4 mt-2 border border-transparent rounded-xl shadow-sm text-base font-semibold text-white bg-primary hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5"
                        disabled={loading || loadingSpecializations}
                    >
                        {loading ? 'Registering...' : 'Register as Doctor'}
                    </button>
                </form>

                <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col space-y-3 text-center text-sm">
                    <p className="text-gray-600">
                        Already have an account?{' '}
                        <Link to="/login" className="font-semibold text-primary hover:text-blue-600 transition-colors">Login here</Link>
                    </p>
                    <p className="text-gray-600">
                        Want to register as a patient?{' '}
                        <Link to="/register" className="font-semibold text-primary hover:text-blue-600 transition-colors">Click here</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
export default DoctorRegister;