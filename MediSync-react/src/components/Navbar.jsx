import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';

const Navbar = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isPatient, setIsPatient] = useState(false);
    const [isDoctor, setIsDoctor] = useState(false);
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        checkAuthStatus();
    }, [location]);

    const checkAuthStatus = () => {
        setIsAuthenticated(apiService.isAuthenticated());
        setIsPatient(apiService.isPatient());
        setIsDoctor(apiService.isDoctor());
    };

    const handleLogoutClick = () => setShowLogoutModal(true);

    const handleConfirmLogout = () => {
        apiService.logout();
        setShowLogoutModal(false);
        navigate('/');
    };

    const handleCancelLogout = () => setShowLogoutModal(false);

    const isActiveLink = (path) => {
        return location.pathname === path
            ? 'text-primary font-semibold'
            : 'text-gray-600 hover:text-primary font-medium transition-colors';
    };

    const navLinks = (
        <>
            {!isAuthenticated && (
                <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className={isActiveLink('/')}>
                    Home
                </Link>
            )}
            {!isAuthenticated ? (
                <>
                    <Link to="/login" onClick={() => setIsMobileMenuOpen(false)} className={isActiveLink('/login')}>
                        Login
                    </Link>
                    <Link to="/register" onClick={() => setIsMobileMenuOpen(false)} className={isActiveLink('/register')}>
                        Register as Patient
                    </Link>
                    <Link to="/register-doctor" onClick={() => setIsMobileMenuOpen(false)} className={isActiveLink('/register-doctor')}>
                        Register as Doctor
                    </Link>
                </>
            ) : (
                <>
                    {isPatient && (
                        <>
                            <Link to="/profile" onClick={() => setIsMobileMenuOpen(false)} className={isActiveLink('/profile')}>Profile</Link>
                            <Link to="/book-appointment" onClick={() => setIsMobileMenuOpen(false)} className={isActiveLink('/book-appointment')}>Book Appointment</Link>
                            <Link to="/my-appointments" onClick={() => setIsMobileMenuOpen(false)} className={isActiveLink('/my-appointments')}>My Appointments</Link>
                        </>
                    )}
                    {isDoctor && (
                        <>
                            <Link to="/doctor/profile" onClick={() => setIsMobileMenuOpen(false)} className={isActiveLink('/doctor/profile')}>Profile</Link>
                            <Link to="/doctor/appointments" onClick={() => setIsMobileMenuOpen(false)} className={isActiveLink('/doctor/appointments')}>My Appointments</Link>
                            <Link to="/doctor/patient-consultation-history" onClick={() => setIsMobileMenuOpen(false)} className={isActiveLink('/doctor/patient-consultation-history')}>Patient History</Link>
                        </>
                    )}
                    <button
                        onClick={() => { setIsMobileMenuOpen(false); handleLogoutClick(); }}
                        className="text-red-500 font-medium hover:text-red-700 transition-colors text-left"
                    >
                        Logout
                    </button>
                </>
            )}
        </>
    );

    return (
        <>
            <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <Link to="/" className="text-2xl font-bold text-primary tracking-tight">
                            MediSync
                        </Link>

                        {/* Desktop Menu */}
                        <div className="hidden md:flex items-center space-x-8">
                            {navLinks}
                        </div>

                        {/* Mobile Menu Button */}
                        <div className="md:hidden flex items-center">
                            <button
                                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                                className="text-gray-500 hover:text-primary focus:outline-none"
                            >
                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    {isMobileMenuOpen ? (
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    ) : (
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                    )}
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu */}
                {isMobileMenuOpen && (
                    <div className="md:hidden bg-white border-b border-gray-100">
                        <div className="px-4 pt-2 pb-4 space-y-3 flex flex-col">
                            {navLinks}
                        </div>
                    </div>
                )}
            </nav>

            {/* Logout Confirmation Modal */}
            {showLogoutModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm transition-opacity">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden transform transition-all">
                        <div className="p-6">
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">Confirm Logout</h3>
                            <p className="text-gray-600">Are you sure you want to logout?</p>
                        </div>
                        <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3 rounded-b-2xl">
                            <button
                                onClick={handleCancelLogout}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmLogout}
                                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors shadow-sm"
                            >
                                Yes, Logout
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default Navbar;

