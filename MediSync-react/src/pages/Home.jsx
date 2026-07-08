import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiService } from "../services/api";
import AccessAlarmIcon from '@mui/icons-material/AccessAlarm';
import HomeIcon from '@mui/icons-material/Home';
import LockIcon from '@mui/icons-material/Lock';
import WorkIcon from '@mui/icons-material/Work';
import PhoneIphoneIcon from '@mui/icons-material/PhoneIphone';
import FavoriteIcon from '@mui/icons-material/Favorite';
import PsychologyIcon from '@mui/icons-material/Psychology';
import ChildCareIcon from '@mui/icons-material/ChildCare';
import SkeletonIcon from '@mui/icons-material/AccessibilityNew'; // close enough for orthopedics if specific bone isn't available
import MoodIcon from '@mui/icons-material/Mood';
import VisibilityIcon from '@mui/icons-material/Visibility';
import LocalPharmacyIcon from '@mui/icons-material/LocalPharmacy';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { useToast } from '../components/Toast';

const Home = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const isLoggedIn = apiService.isAuthenticated();
    const { showToast } = useToast();
    const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });

    const handleContactSubmit = (e) => {
        e.preventDefault();
        showToast('Thank you! Your message has been sent successfully.', 'success');
        setContactForm({ name: '', email: '', message: '' });
    };

    useEffect(() => {
        if (isLoggedIn) {
            if (apiService.isDoctor()) {
                navigate('/doctor/profile', { replace: true });
            } else if (apiService.isPatient()) {
                navigate('/profile', { replace: true });
            }
        }
    }, [isLoggedIn, navigate]);

    if (isLoggedIn) {
        return null;
    }

    useEffect(() => {
        const hash = window.location.hash;
        if (hash) {
            const element = document.querySelector(hash);
            if (element) {
                setTimeout(() => {
                    element.scrollIntoView({ behavior: 'smooth' });
                }, 100);
            }
        }
    }, [location]);

    return (
        <div className="flex flex-col">
            {/* Hero Section */}
            <section className="relative bg-gradient-to-br from-blue-50 via-white to-blue-50 pt-20 pb-24 overflow-hidden">
                <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-primary rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob"></div>
                <div className="absolute top-0 left-0 mt-10 -ml-20 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <div className="text-center lg:text-left">
                            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-gray-900 tracking-tight leading-tight mb-6">
                                Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-600">MediSync</span>
                            </h1>
                            <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-2xl mx-auto lg:mx-0">
                                Connect with healthcare professionals from the comfort of your home.
                                Quality healthcare made accessible, convenient, and secure.
                            </p>

                            <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4 mb-10">
                                <Link to="/register" className="inline-flex justify-center items-center px-8 py-3.5 text-base font-semibold text-white bg-primary rounded-2xl shadow-lg shadow-blue-500/30 hover:bg-blue-600 hover:shadow-blue-500/50 transition-all transform hover:-translate-y-0.5">
                                    Get Started as Patient
                                </Link>
                                <Link to="/register-doctor" className="inline-flex justify-center items-center px-8 py-3.5 text-base font-semibold text-primary bg-white border border-blue-200 rounded-2xl shadow-sm hover:bg-blue-50 transition-all transform hover:-translate-y-0.5">
                                    Join as Doctor
                                </Link>
                            </div>

                            <div className="flex flex-row justify-center lg:justify-start gap-8 sm:gap-12 border-t border-gray-100 pt-8">
                                <div className="text-center lg:text-left">
                                    <div className="text-2xl font-bold text-gray-900 mb-1">24/7</div>
                                    <div className="text-sm text-gray-500 font-medium">Available</div>
                                </div>
                                <div className="text-center lg:text-left">
                                    <div className="text-2xl font-bold text-gray-900 mb-1">50+</div>
                                    <div className="text-sm text-gray-500 font-medium">Specialists</div>
                                </div>
                                <div className="text-center lg:text-left">
                                    <div className="text-2xl font-bold text-gray-900 mb-1">1000+</div>
                                    <div className="text-sm text-gray-500 font-medium">Patients Served</div>
                                </div>
                            </div>
                        </div>

                        <div className="relative hidden lg:block">
                            <div className="absolute inset-0 bg-gradient-to-tr from-blue-100 to-white rounded-3xl transform rotate-3 scale-105 shadow-xl"></div>
                            <div className="relative bg-white p-8 rounded-3xl shadow-2xl flex flex-col items-center justify-center aspect-square text-primary">
                                <img src="/Medicine.svg" alt="Medicine" className="w-36 h-36 mb-6" />
                                <h3 className="text-2xl font-bold text-gray-800 text-center">Telemedicine Platform</h3>
                                <p className="text-gray-500 text-center mt-2">Connecting patients and doctors</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="about" className="py-24 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-3xl mx-auto mb-16">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose MediSync?</h2>
                        <p className="text-lg text-gray-600">Experience healthcare that comes to you</p>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                        {[
                            { icon: <AccessAlarmIcon fontSize="large" />, title: "Quick Access", desc: "Get medical consultations within minutes, no more waiting rooms or long queues." },
                            { icon: <HomeIcon fontSize="large" />, title: "From Anywhere", desc: "Connect with doctors from your home, office, or anywhere with internet access." },
                            { icon: <LockIcon fontSize="large" />, title: "Secure & Private", desc: "Your medical information is protected with enterprise-grade security measures." },
                            { icon: <WorkIcon fontSize="large" />, title: "Expert Doctors", desc: "Consult with verified and experienced healthcare professionals across various specialties." },
                            { icon: <PhoneIphoneIcon fontSize="large" />, title: "Easy to Use", desc: "Simple and intuitive platform designed for patients of all technical abilities." },
                            { icon: <LocalPharmacyIcon fontSize="large" />, title: "Prescription Services", desc: "Get digital prescriptions and medical advice for common health concerns." }
                        ].map((feature, idx) => (
                            <div key={idx} className="bg-gray-50 rounded-2xl p-6 sm:p-8 hover:bg-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-gray-100">
                                <div className="text-primary mb-4 flex items-center justify-start">
                                    <div className="bg-blue-100 p-3 rounded-xl flex items-center justify-center">
                                        {feature.icon}
                                    </div>
                                </div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                                <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            <section id="how-it-works" className="py-24 bg-slate-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-3xl mx-auto mb-16">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">How It Works</h2>
                        <p className="text-lg text-gray-600">Getting healthcare has never been easier</p>
                    </div>

                    <div className="grid md:grid-cols-4 gap-12 md:gap-8">
                        {[
                            { step: "1", title: "Create Your Account", desc: "Sign up as a patient and complete your medical profile in minutes." },
                            { step: "2", title: "Book an Appointment", desc: "Choose from available doctors and select a convenient time slot." },
                            { step: "3", title: "Video Consultation", desc: "Connect with your doctor through secure video call at the scheduled time." },
                            { step: "4", title: "Receive Care", desc: "Get diagnosis, treatment plans, and prescriptions as needed." }
                        ].map((item, idx) => (
                            <div key={idx} className="relative flex flex-col items-center text-center">
                                <div className="w-16 h-16 rounded-full bg-primary text-white flex items-center justify-center text-2xl font-bold mb-6 shadow-lg shadow-blue-500/30 z-10">
                                    {item.step}
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-3">{item.title}</h3>
                                <p className="text-gray-600 text-sm">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Specialties Section */}
            <section id="services" className="py-24 bg-white border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-3xl mx-auto mb-16">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Medical Specialties Available</h2>
                        <p className="text-lg text-gray-600">Comprehensive healthcare across various medical fields</p>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        {[
                            { icon: <FavoriteIcon fontSize="large" />, name: "Cardiology", desc: "Heart health" },
                            { icon: <PsychologyIcon fontSize="large" />, name: "Neurology", desc: "Nervous system" },
                            { icon: <ChildCareIcon fontSize="large" />, name: "Pediatrics", desc: "Child health" },
                            { icon: <SkeletonIcon fontSize="large" />, name: "Orthopedics", desc: "Bone & joint" },
                            { icon: <MoodIcon fontSize="large" />, name: "Psychiatry", desc: "Mental health" },
                            { icon: <VisibilityIcon fontSize="large" />, name: "Ophthalmology", desc: "Eye care" }
                        ].map((specialty, idx) => (
                            <div key={idx} className="flex flex-col items-center text-center p-6 rounded-2xl bg-white border border-gray-100 hover:border-primary/30 hover:bg-blue-50/50 transition-colors cursor-pointer group">
                                <div className="text-gray-700 group-hover:text-primary mb-4 group-hover:scale-110 transition-transform">
                                    {specialty.icon}
                                </div>
                                <h4 className="font-semibold text-gray-900 mb-1">{specialty.name}</h4>
                                <p className="text-xs text-gray-500">{specialty.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Contact Us Section */}
            <section id="contact" className="py-24 bg-slate-50 border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-3xl mx-auto mb-16">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Contact Us</h2>
                        <p className="text-lg text-gray-600">Have questions? Get in touch with our team.</p>
                    </div>

                    <div className="grid lg:grid-cols-2 gap-12 items-stretch">
                        {/* Contact Info */}
                        <div className="space-y-8 bg-white p-8 rounded-3xl shadow-xl border border-gray-100">
                            <h3 className="text-2xl font-bold text-gray-900 mb-6">Get in Touch</h3>
                            <p className="text-gray-600 leading-relaxed mb-8">
                                Feel free to reach out to us. We are here to support you 24/7 with any medical scheduling, consultation, or technical inquiries.
                            </p>

                            <div className="flex items-start gap-4">
                                <div className="bg-blue-100 p-3 rounded-xl flex items-center justify-center text-primary mt-1">
                                    <EmailIcon />
                                </div>
                                <div>
                                    <h4 className="font-semibold text-gray-900 mb-1">Email Support</h4>
                                    <p className="text-gray-600 text-sm">support@medisync.com</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="bg-blue-100 p-3 rounded-xl flex items-center justify-center text-primary mt-1">
                                    <PhoneIcon />
                                </div>
                                <div>
                                    <h4 className="font-semibold text-gray-900 mb-1">Call Center</h4>
                                    <p className="text-gray-600 text-sm">+1 (234) 567-890</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="bg-blue-100 p-3 rounded-xl flex items-center justify-center text-primary mt-1">
                                    <LocationOnIcon />
                                </div>
                                <div>
                                    <h4 className="font-semibold text-gray-900 mb-1">Main Office</h4>
                                    <p className="text-gray-600 text-sm">Colombo, Sri Lanka</p>
                                </div>
                            </div>
                        </div>

                        {/* Contact Form */}
                        <form onSubmit={handleContactSubmit} className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 space-y-6">
                            <h3 className="text-2xl font-bold text-gray-900 mb-6">Send Us a Message</h3>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Your Name</label>
                                <input
                                    type="text"
                                    required
                                    value={contactForm.name}
                                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
                                    placeholder="John Doe"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                                <input
                                    type="email"
                                    required
                                    value={contactForm.email}
                                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
                                    placeholder="johndoe@example.com"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Message</label>
                                <textarea
                                    required
                                    rows="4"
                                    value={contactForm.message}
                                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm resize-none"
                                    placeholder="How can we help you?"
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full py-3.5 bg-primary text-white font-semibold rounded-xl hover:bg-blue-600 transition-colors shadow-lg shadow-blue-500/20"
                            >
                                Send Message
                            </button>
                        </form>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="relative py-20 bg-primary overflow-hidden">
                <div className="absolute inset-0 bg-blue-600 mix-blend-multiply opacity-20"></div>
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Ready to Get Started?</h2>
                    <p className="text-blue-100 text-lg mb-10">Join thousands of patients and doctors already using MediSync</p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <Link to="/register" className="inline-flex justify-center items-center px-8 py-3.5 text-base font-semibold text-primary bg-white rounded-2xl shadow-lg hover:bg-gray-50 transition-colors transform hover:-translate-y-0.5">
                            Start Your Journey
                        </Link>
                        <Link to="/login" className="inline-flex justify-center items-center px-8 py-3.5 text-base font-semibold text-white border-2 border-white/30 rounded-2xl hover:bg-white/10 transition-colors transform hover:-translate-y-0.5">
                            Existing User? Login
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;