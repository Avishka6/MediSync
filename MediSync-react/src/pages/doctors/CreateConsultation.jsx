import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { apiService } from '../../services/api';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import EventIcon from '@mui/icons-material/Event';



const CreateConsultation = () => {

    const [formData, setFormData] = useState({
        appointmentId: '',
        subjectiveNotes: '',
        objectiveFindings: '',
        assessment: '',
        plan: ''
    });

    const [appointment, setAppointment] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const appointmentId = searchParams.get('appointmentId');



    useEffect(() => {

        if (appointmentId) {
            fetchAppointmentDetails();
        } else {
            setError('No appointment ID provided');
        }

    }, [appointmentId])





    const fetchAppointmentDetails = async () => {
        try {

            const response = await apiService.getMyAppointments();

            if (response.data.statusCode === 200) {
                const foundAppointment = response.data.data.find(
                    appt => appt.id === parseInt(appointmentId)
                );
                if (foundAppointment) {
                    setAppointment(foundAppointment);
                    setFormData(prev => ({
                        ...prev,
                        appointmentId: appointmentId
                    }));
                } else {
                    setError('Appointment not found');
                }
            }

        } catch (error) {
            setError('Failed to load appointment details');

        }
    }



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
        if (!formData.subjectiveNotes || !formData.objectiveFindings ||
            !formData.assessment || !formData.plan) {
            setError('All fields are required');
            setLoading(false);
            return;
        }

        try {
            const consultationData = {
                ...formData,
                appointmentId: parseInt(formData.appointmentId)
            };

            const response = await apiService.createConsultation(consultationData);

            if (response.data.statusCode === 200) {
                setSuccess('Consultation created successfully!');
                setTimeout(() => {
                    navigate('/doctor/appointments');
                }, 5000);
            } else {
                setError(response.data.message || 'Failed to create consultation');
            }
        } catch (error) {
            setError(error.response?.data?.message || 'An error occurred while creating consultation');
        } finally {
            setLoading(false);
        }
    };


    const handleCancel = () => {
        navigate('/doctor/appointments');
    };


    const formatDateTime = (dateTimeString) => {
        return new Date(dateTimeString).toLocaleString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };



    if (error && !appointment) {
        return (
            <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
                <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 border border-gray-100 text-center">
                    <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <WarningAmberIcon sx={{ fontSize: 32 }} className="text-red-500" />
                    </div>
                    <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl text-red-700 text-sm font-medium">
                        {error}
                    </div>
                    <button onClick={handleCancel} className="w-full flex justify-center py-3.5 px-4 border border-gray-300 rounded-xl shadow-sm text-base font-semibold text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all">
                        Back to Appointments
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
            <div className="max-w-3xl w-full bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="p-8 border-b border-gray-50 bg-gray-50/50">
                    <div className="text-center">
                        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Create Consultation Note</h2>
                        <p className="text-gray-500 mt-2">Record medical findings and treatment plans</p>
                    </div>

                    {error && (
                        <div className="mt-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-lg text-red-700 text-sm font-medium">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="mt-6 p-4 bg-green-50 border-l-4 border-green-500 rounded-r-lg text-green-700 text-sm font-medium">
                            {success}
                        </div>
                    )}
                </div>

                <div className="p-8">
                    {appointment && (
                        <div className="mb-8 bg-blue-50/50 border border-blue-100 rounded-2xl p-6">
                            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-4">
                                <EventIcon className="text-primary" /> Appointment Details
                            </h3>
                            <div className="grid sm:grid-cols-2 gap-4">
                                <div>
                                    <span className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Patient</span>
                                    <span className="text-sm font-medium text-gray-900">
                                        {appointment.patient.firstName && appointment.patient.lastName 
                                            ? `${appointment.patient.firstName} ${appointment.patient.lastName}` 
                                            : (appointment.patient.user?.name || 'Unknown Patient')}
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Date</span>
                                    <span className="text-sm font-medium text-gray-900">{formatDateTime(appointment.startTime)}</span>
                                </div>
                                <div>
                                    <span className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Purpose</span>
                                    <span className="text-sm text-gray-700">{appointment.purposeOfConsultation}</span>
                                </div>
                                <div>
                                    <span className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Symptoms</span>
                                    <span className="text-sm text-gray-700">{appointment.initialSymptoms}</span>
                                </div>
                            </div>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-bold text-gray-900 mb-1 flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-blue-500"></span> Subjective Notes
                                </label>
                                <p className="text-xs text-gray-500 mb-3">Patient's subjective complaints and history</p>
                                <textarea
                                    name="subjectiveNotes"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-gray-900 placeholder-gray-400 bg-gray-50 focus:bg-white resize-none"
                                    value={formData.subjectiveNotes}
                                    onChange={handleChange}
                                    placeholder="Patient's reported symptoms, history, and concerns..."
                                    rows="4"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-900 mb-1 flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-purple-500"></span> Objective Findings
                                </label>
                                <p className="text-xs text-gray-500 mb-3">Objective observations and examination findings</p>
                                <textarea
                                    name="objectiveFindings"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-gray-900 placeholder-gray-400 bg-gray-50 focus:bg-white resize-none"
                                    value={formData.objectiveFindings}
                                    onChange={handleChange}
                                    placeholder="Physical exam findings, vital signs, test results..."
                                    rows="4"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-900 mb-1 flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-yellow-500"></span> Assessment
                                </label>
                                <p className="text-xs text-gray-500 mb-3">Clinical assessment and diagnosis</p>
                                <textarea
                                    name="assessment"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-gray-900 placeholder-gray-400 bg-gray-50 focus:bg-white resize-none"
                                    value={formData.assessment}
                                    onChange={handleChange}
                                    placeholder="Diagnosis, differential diagnosis, clinical impression..."
                                    rows="3"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-900 mb-1 flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-green-500"></span> Treatment Plan
                                </label>
                                <p className="text-xs text-gray-500 mb-3">Treatment plan and recommendations</p>
                                <textarea
                                    name="plan"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-gray-900 placeholder-gray-400 bg-gray-50 focus:bg-white resize-none"
                                    value={formData.plan}
                                    onChange={handleChange}
                                    placeholder="Treatment recommendations, medications, follow-up plans..."
                                    rows="3"
                                    required
                                />
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-gray-100">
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
                                {loading ? 'Saving...' : 'Save Consultation Note'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};


export default CreateConsultation;