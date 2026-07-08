import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { apiService } from '../services/api';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AssignmentIcon from '@mui/icons-material/Assignment';
import DescriptionIcon from '@mui/icons-material/Description';


const ConsultationHistory = () => {

    const [consultations, setConsultations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchParams] = useSearchParams();
    const appointmentId = searchParams.get('appointmentId');


    useEffect(() => {
        fetchConsultationHistory()
    }, [])

    const fetchConsultationHistory = async () => {
        try {
            setLoading(true);
            let response;
            if (appointmentId) {
                // Fetch consultation for specific appointment
                response = await apiService.getConsultationByAppointmentId(appointmentId);
                if (response.data.statusCode === 200) {
                    setConsultations([response.data.data]);
                }
            } else {
                // Fetch all consultation history
                response = await apiService.getConsultationHistoryForPatient();
                if (response.data.statusCode === 200) {
                    setConsultations(response.data.data);
                }
            }

        } catch (error) {
            if (error.response?.status === 404) {
                setConsultations([]);
            } else {
                setError('Failed to load consultation history');
            }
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
                        <div className="h-4 bg-slate-200 rounded-md w-64"></div>
                    </div>
                    <div className="h-12 bg-slate-200 rounded-xl w-48"></div>
                </div>

                <div className="space-y-6">
                    {[...Array(2)].map((_, idx) => (
                        <div key={idx} className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="p-6 border-b border-gray-50 bg-gray-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-slate-200"></div>
                                    <div className="h-6 bg-slate-200 rounded-md w-40"></div>
                                </div>
                                <div className="h-10 bg-slate-200 rounded-lg w-48"></div>
                            </div>

                            <div className="p-8 grid md:grid-cols-2 gap-8">
                                {[...Array(4)].map((_, i) => (
                                    <div key={i} className="space-y-3">
                                        <div className="h-4 bg-slate-200 rounded-md w-40"></div>
                                        <div className="h-24 bg-slate-100 rounded-xl border border-gray-100"></div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 bg-slate-50 min-h-[calc(100vh-4rem)]">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
                        {appointmentId ? 'Consultation Notes' : 'Consultation History'}
                    </h1>
                    <p className="text-gray-500 mt-1">Review your past medical consultations</p>
                </div>
                <Link to="/my-appointments" className="inline-flex items-center justify-center px-6 py-3 border border-gray-300 rounded-xl shadow-sm text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50 transition-all">
                    <ArrowBackIcon fontSize="small" /> <span className="ml-2">Back to Appointments</span>
                </Link>
            </div>

            {consultations.length === 0 ? (
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-12 text-center">
                    <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <AssignmentIcon sx={{ fontSize: 40 }} className="text-primary" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">No Consultation History</h3>
                    <p className="text-gray-500 mb-8 max-w-md mx-auto">You don't have any consultation records yet. Book an appointment to get started.</p>
                    <Link to="/book-appointment" className="inline-flex items-center justify-center px-8 py-3.5 border border-transparent rounded-xl shadow-sm text-base font-semibold text-white bg-primary hover:bg-blue-600 transition-all transform hover:-translate-y-0.5">
                        Book an Appointment
                    </Link>
                </div>
            ) : (
                <div className="space-y-6">
                    {consultations.map((consultation) => (
                        <div key={consultation.id} className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="p-6 border-b border-gray-50 bg-gray-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                                        <DescriptionIcon />
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900">Consultation Notes</h3>
                                </div>
                                <span className="px-4 py-2 bg-white rounded-lg border border-gray-200 text-sm font-semibold text-gray-700 shadow-sm">
                                    {formatDateTime(consultation.consultationDate)}
                                </span>
                            </div>

                            <div className="p-8 grid md:grid-cols-2 gap-8">
                                <div>
                                    <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2 mb-3">
                                        <span className="w-2 h-2 rounded-full bg-blue-500"></span> Subjective Notes
                                    </h4>
                                    <p className="text-gray-600 bg-gray-50 p-4 rounded-xl border border-gray-100 min-h-[100px]">
                                        {consultation.subjectiveNotes || 'No subjective notes recorded.'}
                                    </p>
                                </div>

                                <div>
                                    <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2 mb-3">
                                        <span className="w-2 h-2 rounded-full bg-purple-500"></span> Objective Findings
                                    </h4>
                                    <p className="text-gray-600 bg-gray-50 p-4 rounded-xl border border-gray-100 min-h-[100px]">
                                        {consultation.objectiveFindings || 'No objective findings recorded.'}
                                    </p>
                                </div>

                                <div>
                                    <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2 mb-3">
                                        <span className="w-2 h-2 rounded-full bg-yellow-500"></span> Assessment
                                    </h4>
                                    <p className="text-gray-600 bg-gray-50 p-4 rounded-xl border border-gray-100 min-h-[100px]">
                                        {consultation.assessment || 'No assessment recorded.'}
                                    </p>
                                </div>

                                <div>
                                    <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2 mb-3">
                                        <span className="w-2 h-2 rounded-full bg-green-500"></span> Treatment Plan
                                    </h4>
                                    <p className="text-gray-600 bg-gray-50 p-4 rounded-xl border border-gray-100 min-h-[100px]">
                                        {consultation.plan || 'No treatment plan recorded.'}
                                    </p>
                                </div>
                            </div>

                            {consultation.appointmentId && (
                                <div className="px-8 py-4 bg-gray-50 border-t border-gray-100">
                                    <Link
                                        to={`/my-appointments`}
                                        className="text-sm font-semibold text-primary hover:text-blue-700 transition-colors flex items-center gap-1"
                                    >
                                        View Appointment Details <ArrowForwardIcon fontSize="small" />
                                    </Link>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );



}

export default ConsultationHistory;