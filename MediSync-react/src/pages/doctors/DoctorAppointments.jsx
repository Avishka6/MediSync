import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiService } from '../../services/api';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EventIcon from '@mui/icons-material/Event';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { useToast } from '../../components/Toast';
import ConfirmModal from '../../components/ConfirmModal';


const DoctorAppointments = () => {
    const { showToast } = useToast();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: () => { },
        type: 'info',
        confirmText: 'Confirm'
    });

    const triggerConfirm = (options) => {
        setConfirmModal({
            isOpen: true,
            title: options.title,
            message: options.message,
            onConfirm: () => {
                options.onConfirm();
                closeConfirm();
            },
            type: options.type || 'info',
            confirmText: options.confirmText || 'Confirm'
        });
    };

    const closeConfirm = () => {
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
    };

    useEffect(() => {
        fetchAppointments();
    }, [])



    const fetchAppointments = async () => {
        try {
            setLoading(true);
            const response = await apiService.getMyAppointments();

            if (response.data.statusCode === 200) {
                setAppointments(response.data.data);
            }

        } catch (error) {
            setError('Failed to load appointments');
        } finally {
            setLoading(false);
        }
    }




    const formatDateTime = (dateTimeString) => {
        return new Date(dateTimeString).toLocaleString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };



    const getStatusBadge = (status) => {
        const statusConfig = {
            'SCHEDULED': { class: 'status-scheduled', text: 'Scheduled' },
            'COMPLETED': { class: 'status-completed', text: 'Completed' },
            'CANCELLED': { class: 'status-cancelled', text: 'Cancelled' },
            'IN_PROGRESS': { class: 'status-in-progress', text: 'In Progress' }
        };

        const config = statusConfig[status] || { class: 'status-default', text: status };
        return <span className={`status-badge ${config.class}`}>{config.text}</span>;
    };


    const handleCompleteAppointment = (appointmentId) => {
        triggerConfirm({
            title: 'Complete Appointment',
            message: 'Are you sure you want to mark this appointment as completed?',
            type: 'success',
            confirmText: 'Complete',
            onConfirm: async () => {
                try {
                    const response = await apiService.completeAppointment(appointmentId);
                    if (response.data.statusCode === 200) {
                        fetchAppointments();
                        showToast('Appointment completed successfully!', 'success');
                    } else {
                        showToast('Failed to complete appointment', 'error');
                    }
                } catch (error) {
                    showToast('Error completing appointment', 'error');
                }
            }
        });
    };


    const handleCancelAppointment = (appointmentId) => {
        triggerConfirm({
            title: 'Cancel Appointment',
            message: 'Are you sure you want to cancel this appointment?',
            type: 'danger',
            confirmText: 'Cancel',
            onConfirm: async () => {
                try {
                    const response = await apiService.cancelAppointment(appointmentId);
                    if (response.data.statusCode === 200) {
                        fetchAppointments();
                        showToast('Appointment cancelled successfully.', 'success');
                    } else {
                        showToast('Failed to cancel appointment', 'error');
                    }
                } catch (error) {
                    showToast('Error cancelling appointment', 'error');
                }
            }
        });
    };

    const formatPatientInfo = (patient) => {
        const fullName = (patient.firstName && patient.lastName)
            ? `${patient.firstName} ${patient.lastName}`
            : (patient.user?.name || 'Unknown Patient');
        return `${fullName} (${patient.user?.email || 'No email'})`;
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
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                    <div className="space-y-2">
                        <div className="h-8 bg-slate-200 rounded-md w-64"></div>
                        <div className="h-4 bg-slate-200 rounded-md w-48"></div>
                    </div>
                    <div className="h-12 bg-slate-200 rounded-xl w-48"></div>
                </div>

                <div className="space-y-6">
                    {[...Array(2)].map((_, idx) => (
                        <div key={idx} className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="p-6 border-b border-gray-50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-slate-200"></div>
                                    <div className="space-y-2">
                                        <div className="h-5 bg-slate-200 rounded-md w-64"></div>
                                        <div className="h-4 bg-slate-200 rounded-md w-36"></div>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <div className="h-6 bg-slate-200 rounded-full w-20"></div>
                                    <div className="h-8 bg-slate-200 rounded-lg w-20"></div>
                                    <div className="h-8 bg-slate-200 rounded-lg w-20"></div>
                                    <div className="h-8 bg-slate-200 rounded-lg w-20"></div>
                                </div>
                            </div>

                            <div className="p-6 bg-gray-50/50 grid md:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <div className="h-3 bg-slate-200 rounded-md w-20"></div>
                                        <div className="h-5 bg-slate-200 rounded-md w-28"></div>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="h-3 bg-slate-200 rounded-md w-20"></div>
                                        <div className="h-5 bg-slate-200 rounded-md w-48"></div>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="h-3 bg-slate-200 rounded-md w-24"></div>
                                        <div className="h-16 bg-slate-100 rounded-lg border border-gray-200 w-full"></div>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <div className="h-3 bg-slate-200 rounded-md w-36"></div>
                                    <div className="bg-white rounded-xl border border-gray-100 p-4 grid grid-cols-2 gap-y-4 gap-x-4">
                                        {[...Array(4)].map((_, i) => (
                                            <div key={i} className="space-y-1">
                                                <div className="h-3 bg-slate-200 rounded-md w-20"></div>
                                                <div className="h-4 bg-slate-200 rounded-md w-24"></div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    const getTailwindStatusBadge = (status) => {
        const badges = {
            'SCHEDULED': 'bg-blue-100 text-blue-800 border-blue-200',
            'COMPLETED': 'bg-green-100 text-green-800 border-green-200',
            'CANCELLED': 'bg-red-100 text-red-800 border-red-200',
            'IN_PROGRESS': 'bg-yellow-100 text-yellow-800 border-yellow-200'
        };
        const defaultClass = 'bg-gray-100 text-gray-800 border-gray-200';

        const className = badges[status] || defaultClass;
        return (
            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${className}`}>
                {status.replace('_', ' ')}
            </span>
        );
    };


    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 bg-slate-50 min-h-[calc(100vh-4rem)]">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Patient Appointments</h1>
                    <p className="text-gray-500 mt-1">Manage your scheduled consultations</p>
                </div>
                <Link to="/doctor/profile" className="inline-flex items-center justify-center px-6 py-3 border border-gray-300 rounded-xl shadow-sm text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50 transition-all">
                    <ArrowBackIcon fontSize="small" /> <span className="ml-2">Back to Profile</span>
                </Link>
            </div>

            {appointments.length === 0 ? (
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-12 text-center">
                    <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <EventIcon sx={{ fontSize: 40 }} className="text-primary" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">No Appointments Found</h3>
                    <p className="text-gray-500 max-w-md mx-auto">You don't have any scheduled appointments yet.</p>
                </div>
            ) : (
                <div className="grid gap-6">
                    {appointments.map((appointment) => (
                        <div key={appointment.id} className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                            <div className="p-6 border-b border-gray-50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-xl">
                                        <PersonOutlinedIcon className="text-primary" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900">
                                            {formatPatientInfo(appointment.patient)}
                                        </h3>
                                        <p className="text-sm font-medium text-gray-500 flex items-center gap-1 mt-1">
                                            <AccessTimeIcon fontSize="small" /> {formatDateTime(appointment.startTime)}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex flex-col md:flex-row items-start md:items-center gap-3">
                                    {getTailwindStatusBadge(appointment.status)}

                                    <div className="flex flex-wrap gap-2">
                                        {appointment.status === 'SCHEDULED' && (
                                            <>
                                                <button
                                                    onClick={() => handleCompleteAppointment(appointment.id)}
                                                    className="px-3 py-1.5 bg-green-50 text-green-700 border border-green-200 rounded-lg text-xs font-bold hover:bg-green-100 transition-colors"
                                                >
                                                    Complete
                                                </button>
                                                <button
                                                    onClick={() => handleCancelAppointment(appointment.id)}
                                                    className="px-3 py-1.5 bg-red-50 text-red-700 border border-red-200 rounded-lg text-xs font-bold hover:bg-red-100 transition-colors"
                                                >
                                                    Cancel
                                                </button>
                                                <Link
                                                    to={`/doctor/patient-consultation-history?patientId=${appointment.patient.id}`}
                                                    className="px-3 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg text-xs font-bold hover:bg-blue-100 transition-colors"
                                                >
                                                    History
                                                </Link>
                                            </>
                                        )}
                                        {appointment.status === 'COMPLETED' && (
                                            <Link
                                                to={`/doctor/create-consultation?appointmentId=${appointment.id}`}
                                                className="px-3 py-1.5 bg-primary text-white border border-primary rounded-lg text-xs font-bold hover:bg-blue-600 transition-colors"
                                            >
                                                Create Note
                                            </Link>
                                        )}
                                        {appointment.meetingLink && appointment.status === 'SCHEDULED' && (
                                            <a
                                                href={appointment.meetingLink}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="px-3 py-1.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-bold hover:bg-indigo-100 transition-colors"
                                            >
                                                Join Meeting
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="p-6 bg-gray-50/50 grid md:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <div className="flex flex-wrap gap-y-4">
                                        <div className="w-1/2">
                                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Duration</label>
                                            <span className="text-sm text-gray-900 font-medium">1 hour</span>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Purpose</label>
                                        <span className="text-sm text-gray-700">{appointment.purposeOfConsultation}</span>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Symptoms</label>
                                        <span className="text-sm text-gray-700 bg-white p-3 rounded-lg border border-gray-100 block">{appointment.initialSymptoms}</span>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Patient Medical Info</h4>
                                    <div className="bg-white rounded-xl border border-gray-100 p-4 grid grid-cols-2 gap-y-4 gap-x-4">
                                        <div>
                                            <span className="block text-xs text-gray-500 mb-1">Date of Birth</span>
                                            <span className="text-sm font-medium text-gray-900">{new Date(appointment.patient.dateOfBirth).toLocaleDateString()}</span>
                                        </div>
                                        <div>
                                            <span className="block text-xs text-gray-500 mb-1">Blood Group</span>
                                            <span className="text-sm font-medium text-gray-900">
                                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                                                    {appointment.patient.bloodGroup?.replace('_', ' ')}
                                                </span>
                                            </span>
                                        </div>
                                        <div>
                                            <span className="block text-xs text-gray-500 mb-1">Genotype</span>
                                            <span className="text-sm font-medium text-gray-900">{appointment.patient.genotype}</span>
                                        </div>
                                        <div>
                                            <span className="block text-xs text-gray-500 mb-1">Allergies</span>
                                            <span className="text-sm font-medium text-gray-900">{appointment.patient.knownAllergies || 'None'}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            <ConfirmModal
                isOpen={confirmModal.isOpen}
                title={confirmModal.title}
                message={confirmModal.message}
                onConfirm={confirmModal.onConfirm}
                onCancel={closeConfirm}
                confirmText={confirmModal.confirmText}
                type={confirmModal.type}
            />
        </div>
    );


}
export default DoctorAppointments;