import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiService } from '../../services/api';
import EditIcon from '@mui/icons-material/Edit';
import LockIcon from '@mui/icons-material/Lock';
import EventIcon from '@mui/icons-material/Event';
import PersonIcon from '@mui/icons-material/Person';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import AssignmentIcon from '@mui/icons-material/Assignment';



const DoctorProfile = () => {


    const [userData, setUserData] = useState(null);
    const [doctorData, setDoctorData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState('');
    const [uploadSuccess, setUploadSuccess] = useState('');
    const navigate = useNavigate();


    useEffect(() => {
        fetchDoctorData();
    }, [])


    const fetchDoctorData = async () => {
        try {
            setLoading(true);
            // Fetch user details
            const userResponse = await apiService.getMyUserDetails();

            if (userResponse.data.statusCode === 200) {
                setUserData(userResponse.data.data);

                // Fetch doctor profile only if user has DOCTOR role
                if (userResponse.data.data.roles.some(role => role.name === 'DOCTOR')) {
                    try {
                        const doctorResponse = await apiService.getMyDoctorProfile();
                        if (doctorResponse.data.statusCode === 200) {
                            setDoctorData(doctorResponse.data.data);
                        }
                    } catch (doctorErr) {
                        console.log("No doctor profile found in database yet.");
                    }
                } else {
                    setError('Access Denied: You do not have a Doctor profile.');
                }
            }

        } catch (error) {
            setError('Failed to load profile data');
            console.error('Error fetching doctor profile:', error);

        } finally {
            setLoading(false);
        }
    }



    const handleUpdateProfile = () => {
        navigate('/doctor/update-profile');
    };

    const handleUpdatePassword = () => {
        navigate('/update-password');
    };


    const handleProfilePictureChange = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        // Validate file type
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            setUploadError('Please select a valid image file (JPEG, PNG, GIF)');
            return;
        }

        // Validate file size (max 10MB)
        if (file.size > 10 * 1024 * 1024) {
            setUploadError('File size must be less than 10MB');
            return;
        }

        setUploading(true);
        setUploadError('');
        setUploadSuccess('');

        try {
            const response = await apiService.uploadProfilePicture(file);
            if (response.data.statusCode === 200) {
                setUploadSuccess('Profile picture updated successfully!');
                // Refresh user data to get the new profile picture URL
                fetchDoctorData();
                // Clear the file input
                event.target.value = '';
            } else {
                setUploadError(response.data.message || 'Failed to upload profile picture');
            }
        } catch (error) {
            setUploadError(error.response?.data?.message || 'An error occurred while uploading the picture');
        } finally {
            setUploading(false);
        }
    };



    const formatSpecialization = (spec) => {
        if (!spec) return 'Not specified';
        return spec.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
    };


    // Construct full URL for profile picture
    const getProfilePictureUrl = () => {
        if (!userData?.profilePictureUrl) return null;
        return userData.profilePictureUrl;
    };


    if (error) {
        return (
            <div className="container">
                <div className="form-container">
                    <div className="alert alert-error">{error}</div>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="min-h-[calc(100vh-4rem)] bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 animate-pulse">
                <div className="max-w-4xl mx-auto space-y-8">
                    {/* Header Profile Section Skeleton */}
                    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="h-32 bg-slate-200"></div>
                        <div className="px-8 pb-8 relative">
                            <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between -mt-16 sm:-mt-12 gap-6">
                                <div className="flex flex-col sm:flex-row items-center gap-6">
                                    <div className="w-32 h-32 rounded-full border-4 border-white bg-slate-200 shadow-lg"></div>
                                    <div className="space-y-2 mt-2 sm:mt-12 text-center sm:text-left">
                                        <div className="h-8 bg-slate-200 rounded-md w-48 mx-auto sm:mx-0"></div>
                                        <div className="h-4 bg-slate-200 rounded-md w-36 mx-auto sm:mx-0"></div>
                                        <div className="h-6 bg-slate-200 rounded-full w-24 mx-auto sm:mx-0 mt-3"></div>
                                    </div>
                                </div>
                                <div className="flex gap-3 mt-4 sm:mt-0">
                                    <div className="h-10 bg-slate-200 rounded-xl w-28"></div>
                                    <div className="h-10 bg-slate-200 rounded-xl w-28"></div>
                                    <div className="h-10 bg-slate-200 rounded-xl w-32"></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Professional Info Section Skeleton */}
                    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-6 py-5 border-b border-gray-50 bg-gray-50/50">
                            <div className="h-6 bg-slate-200 rounded-md w-48"></div>
                        </div>
                        <div className="p-6 grid gap-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <div className="h-3 bg-slate-200 rounded-md w-20"></div>
                                    <div className="h-5 bg-slate-200 rounded-md w-36"></div>
                                </div>
                                <div className="space-y-2">
                                    <div className="h-3 bg-slate-200 rounded-md w-20"></div>
                                    <div className="h-5 bg-slate-200 rounded-md w-36"></div>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <div className="h-3 bg-slate-200 rounded-md w-24"></div>
                                    <div className="h-5 bg-slate-200 rounded-md w-48"></div>
                                </div>
                                <div className="space-y-2">
                                    <div className="h-3 bg-slate-200 rounded-md w-28"></div>
                                    <div className="h-5 bg-slate-200 rounded-md w-40"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }


    return (
        <div className="min-h-[calc(100vh-4rem)] bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto space-y-8">
                {/* Header Profile Section */}
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="h-32 bg-gradient-to-r from-blue-500 to-primary"></div>
                    <div className="px-8 pb-8 relative">
                        <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between -mt-16 sm:-mt-12 gap-6">
                            <div className="flex flex-col sm:flex-row items-center gap-6">
                                <div className="relative group">
                                    <div className="w-32 h-32 rounded-full border-4 border-white bg-white shadow-lg overflow-hidden flex justify-center items-center relative">
                                        {getProfilePictureUrl() ? (
                                            <img
                                                src={getProfilePictureUrl()}
                                                alt="Profile"
                                                className="w-full h-full object-cover"
                                                onError={(e) => {
                                                    e.target.style.display = 'none';
                                                    e.target.nextSibling.style.display = 'flex';
                                                }}
                                            />
                                        ) : null}
                                        <div className={`w-full h-full bg-blue-100 text-blue-600 flex items-center justify-center text-4xl font-bold ${getProfilePictureUrl() ? 'hidden' : ''}`}>
                                            {userData?.name?.charAt(0)?.toUpperCase() || 'D'}
                                        </div>
                                        
                                        <div className="absolute inset-0 bg-black/50 hidden group-hover:flex items-center justify-center transition-all cursor-pointer">
                                            <label htmlFor="doctor-profile-picture-upload" className="text-white text-sm font-semibold cursor-pointer">
                                                {uploading ? 'Uploading...' : 'Change Photo'}
                                            </label>
                                            <input
                                                id="doctor-profile-picture-upload"
                                                type="file"
                                                accept="image/*"
                                                onChange={handleProfilePictureChange}
                                                disabled={uploading}
                                                className="hidden"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="text-center sm:text-left mt-2 sm:mt-12">
                                    <div className="flex items-center gap-3 justify-center sm:justify-start">
                                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight whitespace-nowrap">Dr. {userData?.name}</h1>
                                        {userData?.roles?.map((role, idx) => (
                                            <span key={idx} className="px-2.5 py-0.5 bg-blue-50 text-blue-700 text-xs font-bold rounded-md border border-blue-100">
                                                {role.name}
                                            </span>
                                        ))}
                                    </div>
                                    <p className="text-sm text-gray-500 mt-1.5 font-medium">{userData?.email}</p>
                                    <div className="mt-3 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                                        {doctorData?.specialization && (
                                            <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-semibold border border-blue-100">
                                                {formatSpecialization(doctorData.specialization)}
                                            </span>
                                        )}
                                        <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-semibold border border-gray-200 flex items-center gap-1">
                                            <span className="w-2 h-2 rounded-full bg-green-500"></span>
                                            Active
                                        </span>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="flex flex-wrap justify-center sm:justify-end gap-3 w-full sm:w-auto mt-4 sm:mt-0">
                                <button onClick={handleUpdateProfile} className="px-5 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-50 shadow-sm transition-all flex items-center gap-2">
                                    <EditIcon fontSize="small" /> Edit Profile
                                </button>
                                <button onClick={handleUpdatePassword} className="px-5 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-50 shadow-sm transition-all flex items-center gap-2">
                                    <LockIcon fontSize="small" /> Password
                                </button>
                                <Link to="/doctor/appointments" className="px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-blue-600 shadow-sm transition-all flex items-center gap-2">
                                    <EventIcon fontSize="small" /> Appointments
                                </Link>
                            </div>
                        </div>

                        {uploadError && (
                            <div className="mt-4 p-3 bg-red-50 border-l-4 border-red-500 rounded-r-lg text-red-700 text-sm font-medium">
                                {uploadError}
                            </div>
                        )}
                        {uploadSuccess && (
                            <div className="mt-4 p-3 bg-green-50 border-l-4 border-green-500 rounded-r-lg text-green-700 text-sm font-medium">
                                {uploadSuccess}
                            </div>
                        )}
                    </div>
                </div>

                <div className="max-w-3xl mx-auto">
                    {/* Professional Information */}
                    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-6 py-5 border-b border-gray-50 bg-gray-50/50">
                            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <MedicalServicesIcon className="text-primary" /> Professional Information
                            </h3>
                        </div>
                        
                        {doctorData ? (
                            <div className="p-6 grid gap-6">
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">First Name</label>
                                        <div className="text-gray-900 font-bold">{doctorData.firstName || 'Not provided'}</div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Last Name</label>
                                        <div className="text-gray-900 font-bold">{doctorData.lastName || 'Not provided'}</div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Specialization</label>
                                        <div className="text-gray-900 font-bold">{formatSpecialization(doctorData.specialization)}</div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">License Number</label>
                                        <div className="text-gray-900 font-bold">{doctorData.licenseNumber || 'Not provided'}</div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="p-8 text-center">
                                <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <AssignmentIcon sx={{ fontSize: 32 }} className="text-primary" />
                                </div>
                                <h4 className="text-gray-900 font-bold mb-2">Incomplete Profile</h4>
                                <p className="text-gray-500 text-sm mb-6 max-w-xs mx-auto">Please update your profile to add your professional information.</p>
                                <button onClick={handleUpdateProfile} className="inline-flex items-center justify-center px-6 py-2.5 bg-primary hover:bg-blue-600 rounded-xl shadow-sm text-sm font-semibold text-white transition-all">
                                    Complete Profile
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
export default DoctorProfile;