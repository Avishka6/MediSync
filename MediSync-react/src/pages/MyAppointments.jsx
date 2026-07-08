import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiService } from '../services/api';
import EventIcon from '@mui/icons-material/Event';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import VideocamIcon from '@mui/icons-material/Videocam';
import { useToast } from '../components/Toast';
import ConfirmModal from '../components/ConfirmModal';


const MyAppointments = () => {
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
                        <div className="h-8 bg-slate-200 rounded-md w-48"></div>
                        <div className="h-4 bg-slate-200 rounded-md w-72"></div>
                    </div>
                    <div className="h-12 bg-slate-200 rounded-xl w-48"></div>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {[...Array(4)].map((_, idx) => (
                        <div key={idx} className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="p-6 border-b border-gray-50 flex justify-between items-start">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-slate-200"></div>
                                    <div className="space-y-2">
                                        <div className="h-5 bg-slate-200 rounded-md w-28"></div>
                                        <div className="h-4 bg-slate-200 rounded-md w-20"></div>
                                    </div>
                                </div>
                                <div className="h-6 bg-slate-200 rounded-full w-16"></div>
                            </div>
                            <div className="p-6 bg-gray-50/50 space-y-4">
                                <div className="space-y-3">
                                    <div className="space-y-1">
                                        <div className="h-3 bg-slate-200 rounded-md w-20"></div>
                                        <div className="h-4 bg-slate-200 rounded-md w-32"></div>
                                    </div>
                                    <div className="space-y-1">
                                        <div className="h-3 bg-slate-200 rounded-md w-16"></div>
                                        <div className="h-4 bg-slate-200 rounded-md w-24"></div>
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <div className="h-3 bg-slate-200 rounded-md w-16"></div>
                                    <div className="h-4 bg-slate-200 rounded-md w-full"></div>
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
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">My Appointments</h1>
                    <p className="text-gray-500 mt-1">Manage your upcoming and past consultations</p>
                </div>
                <Link to="/book-appointment" className="inline-flex items-center justify-center px-6 py-3 border border-transparent rounded-xl shadow-sm text-sm font-semibold text-white bg-primary hover:bg-blue-600 transition-all transform hover:-translate-y-0.5">
                    <EventIcon fontSize="small" /> <span className="ml-2">Book New Appointment</span>
                </Link>
            </div>

            {appointments.length === 0 ? (
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-12 text-center">
                    <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <EventIcon sx={{ fontSize: 40 }} className="text-primary" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">No Appointments Found</h3>
                    <p className="text-gray-500 mb-8 max-w-md mx-auto">You haven't booked any appointments yet. Schedule a consultation with one of our specialists today.</p>
                    <Link to="/book-appointment" className="inline-flex items-center justify-center px-8 py-3.5 border border-transparent rounded-xl shadow-sm text-base font-semibold text-white bg-primary hover:bg-blue-600 transition-all transform hover:-translate-y-0.5">
                        Book Your First Appointment
                    </Link>
                </div>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {appointments.map((appointment) => (
                        <div key={appointment.id} className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                            <div className="p-6 border-b border-gray-50 flex justify-between items-start">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-xl">
                                        <PersonOutlinedIcon className="text-primary" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900">
                                            Dr. {appointment.doctor.firstName && appointment.doctor.lastName
                                                ? `${appointment.doctor.firstName} ${appointment.doctor.lastName}`
                                                : (appointment.doctor.user?.name || 'Specialist')}
                                        </h3>
                                        <p className="text-sm font-medium text-primary">
                                            {appointment.doctor.specialization?.replace(/_/g, ' ') || 'General Practice'}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-2">
                                    {getTailwindStatusBadge(appointment.status)}
                                    {appointment.status === 'SCHEDULED' && (
                                        <button
                                            onClick={() => handleCancelAppointment(appointment.id)}
                                            className="text-xs font-semibold text-red-600 hover:text-red-800 transition-colors"
                                        >
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div className="p-6 bg-gray-50/50 space-y-4">
                                <div className="space-y-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Date & Time</label>
                                        <span className="text-sm text-gray-900 font-semibold block">{formatDateTime(appointment.startTime)}</span>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Duration</label>
                                        <span className="text-sm text-gray-900 font-semibold block">1 hour</span>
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

                                {appointment.meetingLink && appointment.status === 'SCHEDULED' && (
                                    <div className="pt-2">
                                        <a
                                            href={appointment.meetingLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center justify-center w-full px-4 py-2 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm font-bold hover:bg-green-100 transition-colors"
                                        >
                                            <VideocamIcon fontSize="small" /> <span className="ml-2">Join Video Consultation</span>
                                        </a>
                                    </div>
                                )}

                                {appointment.status === 'COMPLETED' && (
                                    <div className="pt-2">
                                        <Link
                                            to={`/consultation-history?appointmentId=${appointment.id}`}
                                            className="inline-flex items-center justify-center w-full px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl text-sm font-bold hover:bg-gray-50 transition-colors"
                                        >
                                            View Consultation Notes
                                        </Link>
                                    </div>
                                )}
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
export default MyAppointments;