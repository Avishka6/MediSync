import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { apiService } from '../../services/api';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import BarChartIcon from '@mui/icons-material/BarChart';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';


const PatientConsultationHistory = () => {

    const [consultations, setConsultations] = useState([]);
    const [patient, setPatient] = useState(null);
    const [error, setError] = useState('');
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();


    const patientId = searchParams.get('patientId');
    const [patientsList, setPatientsList] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loadingPatients, setLoadingPatients] = useState(false);
    const [loadingHistory, setLoadingHistory] = useState(true);

    useEffect(() => {
        if (patientId) {
            setError('');
            const loadData = async () => {
                try {
                    setLoadingHistory(true);
                    await Promise.all([
                        fetchPatientDetails(),
                        fetchConsultationHistory()
                    ]);
                } catch (err) {
                    console.error("Error loading patient history", err);
                } finally {
                    setLoadingHistory(false);
                }
            };
            loadData();
        } else {
            setError('');
            fetchPatientsList();
        }
    }, [patientId]);

    const fetchPatientsList = async () => {
        setLoadingPatients(true);
        try {
            const response = await apiService.getMyAppointments();
            if (response.data.statusCode === 200) {
                const uniquePatients = [];
                const patientIds = new Set();
                response.data.data.forEach(app => {
                    if (app.patient && !patientIds.has(app.patient.id)) {
                        patientIds.add(app.patient.id);
                        uniquePatients.push(app.patient);
                    }
                });
                setPatientsList(uniquePatients);
            }
        } catch (error) {
            console.error('Error fetching patients list:', error);
            setError('Failed to load patient directory.');
        } finally {
            setLoadingPatients(false);
        }
    };

    const fetchPatientDetails = async () => {
        try {
            const response = await apiService.getPatientById(patientId);
            if (response.data.statusCode === 200) {
                setPatient(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching patient details:', error);
        }
    };

    const fetchConsultationHistory = async () => {
        try {
            const response = await apiService.getConsultationHistoryForPatient(patientId);

            if (response.data.statusCode === 200) {
                setConsultations(response.data.data);
            }

        } catch (error) {

            setError('Failed to load consultation history');
            console.error('Error fetching consultation history:', error);
        }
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

    const getTimeAgo = (dateTimeString) => {
        const now = new Date();
        const consultationDate = new Date(dateTimeString);
        const diffTime = Math.abs(now - consultationDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) return '1 day ago';
        if (diffDays < 7) return `${diffDays} days ago`;
        if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
        return `${Math.ceil(diffDays / 30)} months ago`;
    };

    const groupConsultationsByDate = (consultations) => {
        const grouped = {};

        consultations.forEach(consultation => {
            const date = new Date(consultation.consultationDate).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });

            if (!grouped[date]) {
                grouped[date] = [];
            }

            grouped[date].push(consultation);
        });

        return grouped;
    };


    const calculateStatistics = (consultations) => {
        const totalConsultations = consultations.length;
        const recentConsultations = consultations.filter(consultation => {
            const consultationDate = new Date(consultation.consultationDate);
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            return consultationDate > thirtyDaysAgo;
        }).length;

        return {
            totalConsultations,
            recentConsultations
        };
    };

    const groupedConsultations = groupConsultationsByDate(consultations);
    const stats = calculateStatistics(consultations);

    const calculateAge = (dobString) => {
        if (!dobString) return null;
        const today = new Date();
        const birthDate = new Date(dobString);
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    };



    if (error && !patientsList.length) {
        return (
            <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
                <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 border border-gray-100 text-center">
                    <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <WarningAmberIcon sx={{ fontSize: 32 }} className="text-red-500" />
                    </div>
                    <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl text-red-700 text-sm font-medium">
                        {error}
                    </div>
                    <button onClick={() => navigate('/doctor/appointments')} className="w-full flex justify-center py-3.5 px-4 border border-gray-300 rounded-xl shadow-sm text-base font-semibold text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all">
                        Back to Appointments
                    </button>
                </div>
            </div>
        );
    }

    if (!patientId) {
        const filteredPatients = patientsList.filter(p => {
            const fullName = p.firstName && p.lastName ? `${p.firstName} ${p.lastName}` : (p.user?.name || '');
            const email = p.user?.email || '';
            const phone = p.phone || '';
            const term = searchTerm.toLowerCase();
            return fullName.toLowerCase().includes(term) || email.toLowerCase().includes(term) || phone.toLowerCase().includes(term);
        });

        return (
            <div className="min-h-[calc(100vh-4rem)] bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
                <div className="max-w-6xl mx-auto space-y-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Patient Directory</h1>
                        <p className="text-gray-500 mt-1">Select a patient to view their consultation history</p>
                    </div>

                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4 items-center justify-between">
                        <input
                            type="text"
                            placeholder="Search patients by name, email, or phone..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full md:max-w-md px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
                        />
                    </div>

                    {loadingPatients ? (
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 animate-pulse">
                            {[...Array(4)].map((_, idx) => (
                                <div key={idx} className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 flex flex-col justify-between">
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-slate-200"></div>
                                            <div className="space-y-2">
                                                <div className="h-4 bg-slate-200 rounded-md w-24"></div>
                                                <div className="h-3 bg-slate-200 rounded-md w-16"></div>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <div className="h-3 bg-slate-200 rounded-md w-36"></div>
                                            <div className="h-3 bg-slate-200 rounded-md w-28"></div>
                                            <div className="h-3 bg-slate-200 rounded-md w-24"></div>
                                        </div>
                                    </div>
                                    <div className="mt-6 h-10 bg-slate-200 rounded-xl w-full"></div>
                                </div>
                            ))}
                        </div>
                    ) : filteredPatients.length === 0 ? (
                        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-12 text-center">
                            <FolderOpenIcon sx={{ fontSize: 40 }} className="text-gray-300 mb-4" />
                            <h3 className="text-lg font-bold text-gray-900 mb-1">No Patients Found</h3>
                            <p className="text-gray-500 text-sm">
                                {searchTerm ? "Try refining your search query." : "No patients have booked appointments with you yet."}
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {filteredPatients.map(p => {
                                const fullName = p.firstName && p.lastName ? `${p.firstName} ${p.lastName}` : (p.user?.name || 'Unknown Patient');
                                return (
                                    <div key={p.id} className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 flex flex-col justify-between hover:shadow-md transition-shadow">
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-primary font-bold">
                                                    {fullName.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-gray-900 line-clamp-1">{fullName}</h4>
                                                    <span className="text-xs text-gray-400 font-medium">Patient ID: #{p.id}</span>
                                                </div>
                                            </div>
                                            <div className="space-y-1 text-xs text-gray-500">
                                                <div className="truncate">Email: {p.user?.email || 'N/A'}</div>
                                                <div>Phone: {p.phone || 'N/A'}</div>
                                                <div>DOB: {p.dateOfBirth || 'N/A'}</div>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => navigate(`/doctor/patient-consultation-history?patientId=${p.id}`)}
                                            className="mt-6 w-full py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold rounded-xl text-xs transition-colors border border-blue-100"
                                        >
                                            View History
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        );
    }

    if (loadingHistory && patientId) {
        return (
            <div className="min-h-[calc(100vh-4rem)] bg-slate-50 py-10 px-4 sm:px-6 lg:px-8 animate-pulse">
                <div className="max-w-6xl mx-auto space-y-8">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div className="space-y-2">
                            <div className="h-8 bg-slate-200 rounded-md w-64"></div>
                            <div className="h-4 bg-slate-200 rounded-md w-96"></div>
                        </div>
                        <div className="h-12 bg-slate-200 rounded-xl w-48"></div>
                    </div>

                    {/* Statistics Overview Skeleton */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4">
                                <div className="w-14 h-14 bg-slate-200 rounded-2xl"></div>
                                <div className="space-y-2">
                                    <div className="h-6 bg-slate-200 rounded-md w-16"></div>
                                    <div className="h-4 bg-slate-200 rounded-md w-28"></div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="grid lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 space-y-6">
                            {[...Array(2)].map((_, idx) => (
                                <div key={idx} className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                                    <div className="p-6 border-b border-gray-50 bg-gray-50/50 flex justify-between">
                                        <div className="h-5 bg-slate-200 rounded-md w-48"></div>
                                        <div className="h-5 bg-slate-200 rounded-md w-24"></div>
                                    </div>
                                    <div className="p-6 grid sm:grid-cols-2 gap-6">
                                        {[...Array(4)].map((_, i) => (
                                            <div key={i} className="space-y-2">
                                                <div className="h-4 bg-slate-200 rounded-md w-28"></div>
                                                <div className="h-20 bg-slate-100 rounded-2xl border border-gray-200"></div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="lg:col-span-1">
                            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 space-y-6">
                                <div className="h-6 bg-slate-200 rounded-md w-48 pb-4 border-b border-gray-100"></div>
                                <div className="space-y-4">
                                    {[...Array(5)].map((_, i) => (
                                        <div key={i} className="flex justify-between items-center py-2 border-b border-gray-50">
                                            <div className="h-4 bg-slate-200 rounded-md w-24"></div>
                                            <div className="h-4 bg-slate-200 rounded-md w-16"></div>
                                        </div>
                                    ))}
                                </div>
                                <div className="pt-2 space-y-2">
                                    <div className="h-3 bg-slate-200 rounded-md w-24"></div>
                                    <div className="h-20 bg-slate-50 rounded-2xl border border-gray-100"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-[calc(100vh-4rem)] bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto space-y-8">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Patient Consultation History</h1>
                        {patient && (
                            <p className="text-gray-600 mt-2 text-lg font-medium">
                                Patient: <span className="text-primary font-bold">{patient.firstName && patient.lastName ? `${patient.firstName} ${patient.lastName}` : (patient.user?.name || 'Unknown Patient')}</span> ({patient.user?.email})
                            </p>
                        )}
                    </div>
                    <Link to="/doctor/appointments" className="inline-flex items-center justify-center px-6 py-3 border border-gray-300 rounded-xl shadow-sm text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50 transition-all">
                        <ArrowBackIcon fontSize="small" /> <span className="ml-2">Back to Appointments</span>
                    </Link>
                </div>

                {/* Statistics Overview */}
                {consultations.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow">
                            <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-2xl font-bold">
                                <BarChartIcon className="text-blue-600" fontSize="large" />
                            </div>
                            <div>
                                <div className="text-2xl font-extrabold text-gray-900">{stats.totalConsultations}</div>
                                <div className="text-sm font-medium text-gray-500">Total Consultations</div>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow">
                            <div className="w-14 h-14 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center text-2xl font-bold">
                                <TrendingUpIcon className="text-green-600" fontSize="large" />
                            </div>
                            <div>
                                <div className="text-2xl font-extrabold text-gray-900">{stats.recentConsultations}</div>
                                <div className="text-sm font-medium text-gray-500">Last 30 Days</div>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow">
                            <div className="w-14 h-14 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center text-2xl font-bold">
                                <AccessTimeIcon className="text-purple-600" fontSize="large" />
                            </div>
                            <div>
                                <div className="text-sm font-extrabold text-gray-900">
                                    {consultations.length > 0 ? formatDateTime(consultations[0].consultationDate).split(',')[0] : 'N/A'}
                                </div>
                                <div className="text-sm font-medium text-gray-500">Most Recent</div>
                            </div>
                        </div>
                    </div>
                )}

                <div className="grid lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-8">
                        {consultations.length === 0 ? (
                            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-12 text-center">
                                <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <FolderOpenIcon sx={{ fontSize: 40 }} className="text-primary" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">No Consultation History</h3>
                                <p className="text-gray-500 max-w-md mx-auto">This patient doesn't have any consultation records yet.</p>
                                <p className="text-gray-500 mt-2 text-sm">This could be their first visit or consultations haven't been documented.</p>
                            </div>
                        ) : (
                            <div className="space-y-8">
                                {Object.entries(groupedConsultations).map(([date, dayConsultations]) => (
                                    <div key={date} className="relative">
                                        <div className="sticky top-0 z-10 bg-slate-50/90 backdrop-blur-sm py-3 flex items-center gap-4 mb-4">
                                            <h3 className="text-lg font-bold text-gray-900 bg-white px-4 py-1.5 rounded-full shadow-sm border border-gray-100 inline-block">{date}</h3>
                                            <div className="h-px bg-gray-200 flex-grow"></div>
                                        </div>
                                        
                                        <div className="space-y-6">
                                            {dayConsultations.map((consultation) => (
                                                <div key={consultation.id} className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                                                    <div className="p-6 border-b border-gray-50 bg-gray-50/30 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                                        <div>
                                                            <div className="flex items-center gap-3 mb-1">
                                                                <span className="text-sm font-bold text-gray-900">
                                                                    {formatDateTime(consultation.consultationDate)}
                                                                </span>
                                                                <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-600 text-xs font-semibold">
                                                                    {getTimeAgo(consultation.consultationDate)}
                                                                </span>
                                                            </div>
                                                            <div className="text-xs font-medium text-gray-500 font-mono">
                                                                Appointment: #{consultation.appointmentId}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="p-6 grid sm:grid-cols-2 gap-6">
                                                        <div className="space-y-2">
                                                            <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                                                                <span className="w-2 h-2 rounded-full bg-blue-500"></span> Subjective Notes
                                                            </h4>
                                                            <div className="text-sm text-gray-600 bg-gray-50 p-4 rounded-2xl border border-gray-100 min-h-[100px]">
                                                                {consultation.subjectiveNotes || 'No subjective notes recorded.'}
                                                            </div>
                                                        </div>

                                                        <div className="space-y-2">
                                                            <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                                                                <span className="w-2 h-2 rounded-full bg-purple-500"></span> Objective Findings
                                                            </h4>
                                                            <div className="text-sm text-gray-600 bg-gray-50 p-4 rounded-2xl border border-gray-100 min-h-[100px]">
                                                                {consultation.objectiveFindings || 'No objective findings recorded.'}
                                                            </div>
                                                        </div>

                                                        <div className="space-y-2">
                                                            <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                                                                <span className="w-2 h-2 rounded-full bg-yellow-500"></span> Assessment
                                                            </h4>
                                                            <div className="text-sm text-gray-600 bg-gray-50 p-4 rounded-2xl border border-gray-100 min-h-[100px]">
                                                                {consultation.assessment || 'No assessment recorded.'}
                                                            </div>
                                                        </div>

                                                        <div className="space-y-2">
                                                            <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                                                                <span className="w-2 h-2 rounded-full bg-green-500"></span> Treatment Plan
                                                            </h4>
                                                            <div className="text-sm text-gray-600 bg-gray-50 p-4 rounded-2xl border border-gray-100 min-h-[100px]">
                                                                {consultation.plan || 'No treatment plan recorded.'}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Patient Medical Card Section */}
                    {patient && (
                        <div className="lg:col-span-1">
                            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sticky top-8 space-y-6">
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 pb-4 border-b border-gray-100">
                                        <PersonOutlinedIcon className="text-primary" /> Patient Medical File
                                    </h3>
                                </div>
                                
                                <div className="space-y-4">
                                    {/* Age & DOB */}
                                    <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                        <span className="text-sm text-gray-500 font-medium">Age</span>
                                        <span className="text-sm font-bold text-gray-900">
                                            {patient.dateOfBirth ? `${calculateAge(patient.dateOfBirth)} years` : 'N/A'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                        <span className="text-sm text-gray-500 font-medium">Date of Birth</span>
                                        <span className="text-sm font-semibold text-gray-700">
                                            {patient.dateOfBirth || 'N/A'}
                                        </span>
                                    </div>

                                    {/* Blood Group */}
                                    <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                        <span className="text-sm text-gray-500 font-medium">Blood Group</span>
                                        <span className={`px-2.5 py-1 rounded-md text-xs font-extrabold border ${
                                            patient.bloodGroup 
                                                ? 'bg-red-50 text-red-700 border-red-100' 
                                                : 'bg-gray-50 text-gray-400 border-gray-100'
                                        }`}>
                                            {patient.bloodGroup?.replace(/_/g, ' ') || 'NOT SPECIFIED'}
                                        </span>
                                    </div>

                                    {/* Genotype */}
                                    <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                        <span className="text-sm text-gray-500 font-medium">Genotype</span>
                                        <span className={`px-2.5 py-1 rounded-md text-xs font-extrabold border ${
                                            patient.genotype 
                                                ? 'bg-blue-50 text-blue-700 border-blue-100' 
                                                : 'bg-gray-50 text-gray-400 border-gray-100'
                                        }`}>
                                            {patient.genotype || 'NOT SPECIFIED'}
                                        </span>
                                    </div>

                                    {/* Phone */}
                                    <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                        <span className="text-sm text-gray-500 font-medium">Contact Phone</span>
                                        <span className="text-sm font-semibold text-gray-700">
                                            {patient.phone || 'N/A'}
                                        </span>
                                    </div>
                                </div>

                                {/* Known Allergies Box */}
                                <div className="pt-2">
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Medical Alerts / Allergies</label>
                                    {patient.knownAllergies ? (
                                        <div className="bg-red-50 border-l-4 border-red-500 rounded-r-2xl p-4">
                                            <p className="text-sm text-red-700 font-bold mb-1">ALLERGIES REPORTED:</p>
                                            <p className="text-xs text-red-600 font-medium">{patient.knownAllergies}</p>
                                        </div>
                                    ) : (
                                        <div className="bg-green-50 border-l-4 border-green-500 rounded-r-2xl p-4">
                                            <p className="text-sm text-green-700 font-bold mb-1">No Known Allergies</p>
                                            <p className="text-xs text-green-600 font-medium">No medical alerts or drug allergies have been logged for this patient.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );

}
export default PatientConsultationHistory;