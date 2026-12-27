import React, { useState } from 'react';

const FALLBACK_AVATAR = '/doctors/female-doctor.png';

export const DoctorCardSkeleton = () => (
    <div className="rounded-2xl overflow-hidden aspect-[3/4] max-h-80 w-full bg-slate-200 dark:bg-slate-800 animate-pulse relative">
        <div className="absolute bottom-0 left-0 p-5 w-full space-y-2">
            <div className="h-3 w-20 bg-slate-300 dark:bg-slate-700 rounded" />
            <div className="h-5 w-36 bg-slate-300 dark:bg-slate-700 rounded" />
            <div className="h-3 w-16 bg-slate-300 dark:bg-slate-700 rounded" />
        </div>
    </div>
);

const DoctorProfileCard = ({ doctor, onClick }) => {
    const [imgSrc, setImgSrc] = useState(doctor?.photo || doctor?.image || FALLBACK_AVATAR);

    const displayName = doctor?.fullName || doctor?.name || 'Doctor';
    const formattedName = displayName.toLowerCase().startsWith('dr') ? displayName : `Dr. ${displayName}`;
    const specialty = doctor?.specialty || doctor?.specialization || 'Specialist';
    const experienceText =
        doctor?.yearsOfExperience !== undefined && doctor?.yearsOfExperience !== null
            ? `${doctor.yearsOfExperience}+ Years`
            : doctor?.experience || 'Experienced';

    return (
        <div
            onClick={onClick}
            className={`group relative rounded-2xl overflow-hidden aspect-[3/4] max-h-80 w-full mx-auto shadow-md hover:shadow-xl transition-all bg-slate-200 ${onClick ? 'cursor-pointer' : ''}`}
        >
            <img
                src={imgSrc}
                alt={formattedName}
                loading="lazy"
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                onError={() => {
                    if (imgSrc !== FALLBACK_AVATAR) {
                        setImgSrc(FALLBACK_AVATAR);
                    }
                }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/30 to-transparent" />
            <div className="absolute bottom-0 left-0 p-5 w-full">
                <p className="text-emerald-400 text-[11px] font-bold uppercase tracking-wider mb-1">
                    {specialty}
                </p>
                <h4 className="text-lg font-bold text-white tracking-tight leading-snug">
                    {formattedName}
                </h4>
                <p className="text-white/70 text-xs font-medium mt-0.5">
                    {experienceText}
                </p>
            </div>
        </div>
    );
};

export default DoctorProfileCard;
