import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiActivity, FiArrowLeft, FiSearch, FiX, FiCalendar } from 'react-icons/fi';
import api from '../services/api';
import DoctorProfileCard, { DoctorCardSkeleton } from '../components/DoctorProfileCard';

const DoctorsDirectory = () => {
    const navigate = useNavigate();
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedSpecialty, setSelectedSpecialty] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDoctor, setSelectedDoctor] = useState(null);

    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                setLoading(true);
                const res = await api.get('/doctors');
                if (res.data.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
                    setDoctors(res.data.data);
                } else {
                    // Graceful fallback to legacy approved doctors if DoctorProfiles collection is empty
                    const legacyRes = await api.get('/user/getAllDoctors');
                    if (legacyRes.data.success && Array.isArray(legacyRes.data.data)) {
                        setDoctors(legacyRes.data.data);
                    }
                }
            } catch (error) {
                console.error('Error fetching doctors directory:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchDoctors();
    }, []);

    const specialties = useMemo(() => {
        const unique = new Set(
            doctors
                .map((d) => d.specialty || d.specialization)
                .filter(Boolean)
        );
        return ['All', ...Array.from(unique)];
    }, [doctors]);

    const filteredDoctors = useMemo(() => {
        return doctors.filter((doc) => {
            const name = (doc.fullName || doc.name || '').toLowerCase();
            const spec = doc.specialty || doc.specialization || '';
            const matchesSpec = selectedSpecialty === 'All' || spec === selectedSpecialty;
            const matchesSearch =
                !searchQuery.trim() ||
                name.includes(searchQuery.toLowerCase()) ||
                spec.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesSpec && matchesSearch;
        });
    }, [doctors, selectedSpecialty, searchQuery]);

    const token = localStorage.getItem('token');

    return (
        <div className="min-h-screen bg-white text-slate-800">
            {/* Header */}
            <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-lg border-b border-slate-100">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link to="/" className="flex items-center gap-2 group">
                            <div className="bg-primary p-2.5 rounded-xl shadow-lg shadow-primary/20">
                                <FiActivity className="text-white text-xl" />
                            </div>
                            <span className="text-2xl font-black text-slate-800 tracking-tight">
                                Smart<span className="text-primary">Health</span>
                            </span>
                        </Link>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link
                            to="/"
                            className="px-4 py-2 rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm font-semibold flex items-center gap-2"
                        >
                            <FiArrowLeft /> Back Home
                        </Link>
                        <Link
                            to={token ? '/dashboard' : '/register'}
                            className="px-5 py-2.5 rounded-full bg-primary text-white hover:bg-emerald-600 text-sm font-bold shadow-md shadow-primary/20"
                        >
                            Book Appointment
                        </Link>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-6 py-14">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                    <div>
                        <h1 className="text-3xl sm:text-4xl font-black text-primary tracking-tight uppercase italic leading-[0.95] mb-3">
                            Meet Our <br />
                            <span className="text-slate-900">Top Specialists</span>
                        </h1>
                        <p className="text-slate-500 text-sm">
                            Browse our full directory of verified medical specialists.
                        </p>
                    </div>

                    <div className="relative w-full md:w-80">
                        <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search doctor or specialty..."
                            className="w-full pl-11 pr-4 py-3 rounded-full border border-slate-200 focus:outline-none focus:border-primary text-sm"
                        />
                    </div>
                </div>

                {/* Specialty Filter Pills */}
                <div className="flex flex-wrap gap-2 mb-10">
                    {specialties.map((spec) => (
                        <button
                            key={spec}
                            type="button"
                            onClick={() => setSelectedSpecialty(spec)}
                            className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                                selectedSpecialty === spec
                                    ? 'bg-primary text-white shadow-md shadow-primary/20'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                        >
                            {spec}
                        </button>
                    ))}
                </div>

                {/* Grid */}
                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                            <DoctorCardSkeleton key={n} />
                        ))}
                    </div>
                ) : filteredDoctors.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {filteredDoctors.map((doc) => (
                            <DoctorProfileCard
                                key={doc._id || doc.fullName || doc.name}
                                doctor={doc}
                                onClick={() => setSelectedDoctor(doc)}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 text-slate-400">
                        No specialists match your search criteria.
                    </div>
                )}
            </main>

            {/* Doctor Detail Modal */}
            {selectedDoctor && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
                    onClick={() => setSelectedDoctor(null)}
                >
                    <div
                        className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl relative"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={() => setSelectedDoctor(null)}
                            className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/90 text-slate-700 flex items-center justify-center shadow"
                        >
                            <FiX />
                        </button>
                        <div className="h-64 bg-slate-200 relative">
                            <img
                                src={selectedDoctor.photo || selectedDoctor.image || '/doctors/female-doctor.png'}
                                alt={selectedDoctor.fullName || selectedDoctor.name}
                                className="w-full h-full object-cover object-top"
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = '/doctors/female-doctor.png';
                                }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent" />
                            <div className="absolute bottom-4 left-5 text-white">
                                <p className="text-emerald-400 text-xs font-bold uppercase tracking-wider m-0">
                                    {selectedDoctor.specialty || selectedDoctor.specialization}
                                </p>
                                <h3 className="text-xl font-bold m-0">
                                    {selectedDoctor.fullName || selectedDoctor.name}
                                </h3>
                            </div>
                        </div>
                        <div className="p-6">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                                Experience:{' '}
                                <span className="text-slate-700">
                                    {selectedDoctor.yearsOfExperience !== undefined
                                        ? `${selectedDoctor.yearsOfExperience}+ Years`
                                        : selectedDoctor.experience}
                                </span>
                            </p>
                            <p className="text-sm text-slate-600 leading-relaxed mb-6">
                                {selectedDoctor.bio ||
                                    'Dedicated medical specialist committed to providing compassionate, evidence-based care.'}
                            </p>
                            <button
                                type="button"
                                onClick={() => navigate(token ? '/dashboard' : '/register')}
                                className="w-full py-3.5 rounded-2xl bg-primary hover:bg-emerald-600 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                            >
                                <FiCalendar /> Book Appointment
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DoctorsDirectory;
