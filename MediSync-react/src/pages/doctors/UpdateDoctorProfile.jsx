import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiService } from '../../services/api';
import { useToast } from '../../components/Toast';



const UpdateDoctorProfile = () => {
    const { showToast } = useToast();

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        specialization: ''
    });

    const [specializations, setSpecializations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingEnums, setLoadingEnums] = useState(true);
    const [loadingData, setLoadingData] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const loadAllData = async () => {
            try {
                setLoadingData(true);
                await Promise.all([fetchProfileData(), fetchSpecializations()]);
            } catch (err) {
                console.error("Error loading doctor profile update details", err);
            } finally {
                setLoadingData(false);
            }
        };
        loadAllData();
    }, [])

    const fetchProfileData = async () => {
        try {
            const response = await apiService.getMyDoctorProfile();

            if (response.data.statusCode === 200) {
                const doctorData = response.data.data;

                setFormData({
                    firstName: doctorData.firstName || '',
                    lastName: doctorData.lastName || '',
                    specialization: doctorData.specialization || ''
                });
            }

        } catch (error) {
            setError('Failed to load profile data');
        }
    }

    const fetchSpecializations = async () => {
        try {
            const response = await apiService.getAllSpecializations();

            if (response.data.statusCode === 200) {
                setSpecializations(response.data.data);
            }

        } catch (error) {
            setError('Failed to load specializations');
        } finally {
            setLoadingEnums(false)
        }
    }


    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleCancel = () => {
        navigate('/doctor/profile');
    };


    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const response = await apiService.updateMyDoctorProfile(formData);

            if (response.data.statusCode === 200) {
                showToast('Profile updated successfully!', 'success');
                navigate('/doctor/profile');
            } else {
                showToast(response.data.message || 'Failed to update profile', 'error');
            }
        } catch (error) {
            showToast(error.response?.data?.message || 'An error occurred while updating profile', 'error');
        } finally {
            setLoading(false);
        }
    };


    if (loadingData) {
        return (
            <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50 animate-pulse">
                <div className="max-w-2xl w-full bg-white rounded-3xl shadow-xl p-8 border border-gray-100 space-y-6">
                    <div className="text-center mb-8 space-y-2">
                        <div className="h-8 bg-slate-200 rounded-md w-64 mx-auto"></div>
                        <div className="h-4 bg-slate-200 rounded-md w-80 mx-auto"></div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <div className="h-4 bg-slate-200 rounded-md w-28"></div>
                            <div className="h-12 bg-slate-100 rounded-xl border border-gray-200"></div>
                        </div>
                        <div className="space-y-2">
                            <div className="h-4 bg-slate-200 rounded-md w-28"></div>
                            <div className="h-12 bg-slate-100 rounded-xl border border-gray-200"></div>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <div className="h-4 bg-slate-200 rounded-md w-28"></div>
                        <div className="h-12 bg-slate-100 rounded-xl border border-gray-200"></div>
                    </div>
                    <div className="flex gap-4 pt-4 border-t border-gray-100">
                        <div className="h-12 bg-slate-200 rounded-xl w-1/3"></div>
                        <div className="h-12 bg-slate-200 rounded-xl w-2/3"></div>
                    </div>
                </div>
            </div>
        );
    }


    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
            <div className="max-w-2xl w-full bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Update Professional Profile</h2>
                    <p className="text-gray-500 mt-2">Manage your professional information</p>
                </div>



                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                            <input
                                type="text"
                                name="firstName"
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-gray-900 placeholder-gray-400 bg-gray-50 focus:bg-white"
                                value={formData.firstName}
                                onChange={handleChange}
                                placeholder="Enter your first name"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                            <input
                                type="text"
                                name="lastName"
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-gray-900 placeholder-gray-400 bg-gray-50 focus:bg-white"
                                value={formData.lastName}
                                onChange={handleChange}
                                placeholder="Enter your last name"
                                required
                            />
                        </div>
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
                                disabled={loadingEnums}
                            >
                                <option value="" disabled>Select your specialization</option>
                                {specializations.map((spec) => (
                                    <option key={spec} value={spec}>
                                        {spec.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}
                                    </option>
                                ))}
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                            </div>
                        </div>
                        {loadingEnums && (
                            <p className="mt-2 text-sm text-blue-600 animate-pulse">Loading specializations...</p>
                        )}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-gray-100">
                        <button
                            type="button"
                            className="w-full sm:w-1/3 flex justify-center py-3.5 px-4 border border-gray-300 rounded-xl shadow-sm text-base font-semibold text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all"
                            onClick={handleCancel}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="w-full sm:w-2/3 flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-sm text-base font-semibold text-white bg-primary hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5"
                            disabled={loading}
                        >
                            {loading ? 'Updating...' : 'Update Profile'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
export default UpdateDoctorProfile;