import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';
import EventIcon from '@mui/icons-material/Event';
import PersonIcon from '@mui/icons-material/Person';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';



const Profile = () => {

    const [userData, setUserData] = useState(null)
    const [patientData, setPatientData] = useState(null)
    const [loading, setLoading] = useState(true);

    const [error, setError] = useState('');
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState('');
    const [uploadSuccess, setUploadSuccess] = useState('');
    const navigate = useNavigate();


    useEffect(() => {
        fetchUserData();
    }, [])


    const fetchUserData = async () => {
        try {
            setLoading(true);
            // Fetch user details
            const userResponse = await apiService.getMyUserDetails();

            if (userResponse.data.statusCode === 200) {
                setUserData(userResponse.data.data);

                // Fetch patient profile if user is a patient
                if (userResponse.data.data.roles.some(role => role.name === 'PATIENT')) {
                    try {
                        const patientResponse = await apiService.getMyPatientProfile();
                        if (patientResponse.data.statusCode === 200) {
                            setPatientData(patientResponse.data.data);
                        }
                    } catch (patientErr) {
                        console.log("No patient profile found in database yet. User needs to update profile.");
                    }
                }

            }

        } catch (error) {
            setError('Failed to load profile data');
            console.error('Error fetching profile:', error);
        } finally {
            setLoading(false);
        }
    }


    const handleUpdateProfile = () => {
        navigate('/update-profile');
    };

    const handleUpdatePassword = () => {
        navigate('/update-password');
    };


    const handleProfilePictureChange = async (event) => {

        const file = event.target.files[0];
        if (!file) return;

        // Validate file type
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', ];
        if (!validTypes.includes(file.type)) {
            setUploadError('Please select a valid image file (JPEG, PNG, GIF)');
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            setUploadError('File size must be less than 5MB');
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
                fetchUserData();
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

    const formatDate = (dateString) => {
        if (!dateString) return 'Not provided';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const formatBloodGroup = (bloodGroup) => {
        if (!bloodGroup) return 'Not provided';
        return bloodGroup.replace('_', ' ');
    };

    // Construct full URL for profile picture
    const getProfilePictureUrl = () => {
        if (!userData?.profilePictureUrl) return null;

        return userData.profilePictureUrl;
    };


    if (error) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="bg-red-50 border-l-4 border-red-500 rounded-r-lg p-4">
                    <p className="text-red-700 font-medium">{error}</p>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 bg-slate-50 min-h-[calc(100vh-4rem)] animate-pulse">
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                    {/* Profile Header skeleton */}
                    <div className="p-8 border-b border-gray-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                        <div className="flex items-center gap-6">
                            <div className="w-24 h-24 rounded-full bg-slate-200 border-4 border-white shadow-md"></div>
                            <div className="space-y-3">
                                <div className="h-8 bg-slate-200 rounded-md w-48"></div>
                                <div className="h-4 bg-slate-200 rounded-md w-36"></div>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <div className="h-10 bg-slate-200 rounded-xl w-28"></div>
                            <div className="h-10 bg-slate-200 rounded-xl w-36"></div>
                        </div>
                    </div>

                    {/* Action Links Bar skeleton */}
                    <div className="bg-gray-50 px-8 py-4 border-b border-gray-100 flex gap-4">
                        <div className="h-5 bg-slate-200 rounded-md w-36"></div>
                        <span className="text-gray-300">|</span>
                        <div className="h-5 bg-slate-200 rounded-md w-32"></div>
                        <span className="text-gray-300">|</span>
                        <div className="h-5 bg-slate-200 rounded-md w-36"></div>
                    </div>

                    <div className="p-8 max-w-3xl mx-auto">
                        <div className="space-y-6">
                            <div className="h-7 bg-slate-200 rounded-md w-48 pb-4"></div>
                            <div className="bg-gray-50 rounded-2xl p-6 grid grid-cols-2 gap-6 border border-gray-100">
                                {[...Array(6)].map((_, i) => (
                                    <div key={i} className="space-y-2">
                                        <div className="h-3 bg-slate-200 rounded-md w-20"></div>
                                        <div className="h-5 bg-slate-200 rounded-md w-32"></div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 bg-slate-50 min-h-[calc(100vh-4rem)]">
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                {/* Profile Header section */}
                <div className="p-8 border-b border-gray-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div className="flex items-center gap-6">
                        <div className="relative group">
                            {getProfilePictureUrl() ? (
                                <img
                                    src={getProfilePictureUrl()}
                                    alt="Profile"
                                    className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md"
                                    onError={(e) => {
                                        e.target.style.display = 'none';
                                        e.target.nextSibling.style.display = 'flex';
                                    }}
                                />
                            ) : null}
                            <div className={`w-24 h-24 rounded-full bg-primary/10 text-primary flex items-center justify-center text-3xl font-bold border-4 border-white shadow-md ${getProfilePictureUrl() ? 'hidden' : ''}`}>
                                {userData?.name?.charAt(0)?.toUpperCase() || 'U'}
                            </div>
                            
                            <label htmlFor="profile-picture-upload" className="absolute inset-0 flex items-center justify-center bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity text-xs font-semibold backdrop-blur-sm">
                                {uploading ? '...' : 'Change'}
                            </label>
                            <input
                                id="profile-picture-upload"
                                type="file"
                                accept="image/*"
                                onChange={handleProfilePictureChange}
                                disabled={uploading}
                                className="hidden"
                            />
                        </div>
                        
                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="text-3xl font-bold text-gray-900 tracking-tight">{userData?.name || 'My Profile'}</h1>
                                {userData?.roles?.map(role => (
                                    <span key={role.name} className="px-2.5 py-0.5 bg-blue-50 text-blue-700 text-xs font-bold rounded-md border border-blue-100">
                                        {role.name}
                                    </span>
                                ))}
                            </div>
                            <p className="text-sm text-gray-500 mt-1.5 font-medium">{userData?.email}</p>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <button onClick={handleUpdateProfile} className="px-5 py-2.5 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-blue-600 transition-all shadow-sm">
                            Edit Profile
                        </button>
                        <button onClick={handleUpdatePassword} className="px-5 py-2.5 bg-white border border-gray-200 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-50 transition-all shadow-sm">
                            Change Password
                        </button>
                    </div>
                </div>

                {/* Upload Status */}
                {(uploadError || uploadSuccess) && (
                    <div className="px-8 pt-6">
                        {uploadError && (
                            <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded-r-lg text-red-700 text-sm font-medium">
                                {uploadError}
                            </div>
                        )}
                        {uploadSuccess && (
                            <div className="p-4 bg-green-50 border-l-4 border-green-500 rounded-r-lg text-green-700 text-sm font-medium">
                                {uploadSuccess}
                            </div>
                        )}
                    </div>
                )}

                {/* Action Links Bar */}
                <div className="bg-gray-50 px-8 py-4 border-b border-gray-100 flex flex-wrap gap-4">
                    <Link to="/book-appointment" className="text-sm font-semibold text-primary hover:text-blue-700 flex items-center gap-2">
                        <EventIcon fontSize="small" /> Book Appointment
                    </Link>
                    <span className="text-gray-300">|</span>
                    <Link to="/my-appointments" className="text-sm font-semibold text-gray-600 hover:text-primary">
                        My Appointments
                    </Link>
                    <span className="text-gray-300">|</span>
                    <Link to="/consultation-history" className="text-sm font-semibold text-gray-600 hover:text-primary">
                        Consultation History
                    </Link>
                </div>

                <div className="p-8 max-w-3xl mx-auto">
                    {/* Patient Information Section */}
                    <div className="space-y-6">
                        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                <LocalHospitalIcon className="text-primary" /> Medical Information
                            </h2>
                        </div>
                        {patientData ? (
                            <div className="bg-gray-50 rounded-2xl p-6 grid grid-cols-2 gap-6 border border-gray-100">
                                <div>
                                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">First Name</label>
                                    <div className="mt-1 text-gray-900 font-bold">{patientData.firstName || 'Not provided'}</div>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Last Name</label>
                                    <div className="mt-1 text-gray-900 font-bold">{patientData.lastName || 'Not provided'}</div>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Phone</label>
                                    <div className="mt-1 text-gray-900 font-semibold">{patientData.phone || 'Not provided'}</div>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Date of Birth</label>
                                    <div className="mt-1 text-gray-900 font-semibold">{formatDate(patientData.dateOfBirth)}</div>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Blood Group</label>
                                    <div className="mt-1 text-gray-900 font-semibold">{formatBloodGroup(patientData.bloodGroup)}</div>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Genotype</label>
                                    <div className="mt-1 text-gray-900 font-semibold">{patientData.genotype || 'Not provided'}</div>
                                </div>
                                <div className="col-span-2 mt-2">
                                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Known Allergies</label>
                                    <div className="mt-2 p-4 bg-white rounded-xl border border-gray-200 text-gray-700 text-sm font-medium">
                                        {patientData.knownAllergies || 'No known allergies'}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-8 text-center">
                                <p className="text-blue-800 text-sm font-bold">No patient profile found.</p>
                                <p className="text-blue-600 text-xs mt-1">Please complete your profile to add medical and contact information.</p>
                                <button onClick={handleUpdateProfile} className="mt-4 px-6 py-2 bg-white text-blue-600 border border-blue-200 rounded-xl text-sm font-bold hover:bg-blue-50 transition-colors shadow-sm">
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


export default Profile;