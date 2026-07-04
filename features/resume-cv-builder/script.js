const { useState, useEffect, useRef, useCallback } = React;

/* ─── COLOR PRESETS ─── */
const COLORS = {
    slate:  { p: '#1e293b', s: '#475569', light: '#f8fafc', accent: '#334155', name: 'Slate Noir' },
    blue:   { p: '#1d4ed8', s: '#3b82f6', light: '#eff6ff', accent: '#1e40af', name: 'Royal Blue' },
    green:  { p: '#15803d', s: '#22c55e', light: '#f0fdf4', accent: '#166534', name: 'Forest Green' },
    purple: { p: '#6d28d9', s: '#8b5cf6', light: '#f5f3ff', accent: '#5b21b6', name: 'Deep Purple' },
    teal:   { p: '#0f766e', s: '#14b8a6', light: '#f0fdfa', accent: '#0d9488', name: 'Ocean Teal' },
    crimson:{ p: '#be123c', s: '#f43f5e', light: '#fff1f2', accent: '#9f1239', name: 'Crimson Elite' },
};

/* ─── SAMPLE DATA ─── */
const SAMPLE = {
    name: 'Ahmad Rizki Fauzan, S.T.',
    title: 'Senior Software Engineer & Tech Lead',
    email: 'rizki.fauzan@gmail.com',
    phone: '+62 812-3456-7890',
    location: 'Jakarta Selatan, Indonesia',
    website: 'rizkifauzan.dev',
    linkedin: 'linkedin.com/in/rizkifauzan',
    github: 'github.com/rizkifauzan',
    summary: 'Software Engineer berpengalaman 7+ tahun dalam membangun sistem skala enterprise. Ahli dalam arsitektur microservices, optimasi performa, dan kepemimpinan tim teknis lintas fungsi. Berkomitmen menghadirkan produk digital berkualitas tinggi yang berdampak langsung pada pertumbuhan bisnis.',
    experiences: [
        { id: 1, role: 'Tech Lead & Senior Engineer', company: 'PT Teknologi Digital Nusantara', duration: '2021 — Sekarang', location: 'Jakarta', points: ['Memimpin tim 8 engineer dalam migrasi arsitektur monolitik ke microservices menggunakan NestJS & Kubernetes, meningkatkan reliabilitas sistem 40%.', 'Merancang dan mengimplementasikan CI/CD pipeline yang mempersingkat waktu deployment dari 2 jam menjadi 8 menit.'] },
        { id: 2, role: 'Full Stack Developer', company: 'Global Digital Agency', duration: '2018 — 2021', location: 'Bandung', points: ['Mengembangkan platform e-commerce B2B yang menangani 50.000+ transaksi harian menggunakan React, Node.js, dan PostgreSQL.', 'Mengoptimalkan query database yang mengurangi response time API dari 1.2 detik menjadi 180ms.'] },
    ],
    educations: [
        { id: 1, degree: 'S1 Teknik Informatika', school: 'Institut Teknologi Bandung', duration: '2014 — 2018', detail: 'IPK: 3.85 / 4.00 — Cumlaude' },
    ],
    skills: [
        { id: 1, name: 'TypeScript / JavaScript', level: 95 },
        { id: 2, name: 'React & Next.js', level: 92 },
        { id: 3, name: 'Node.js & NestJS', level: 88 },
        { id: 4, name: 'PostgreSQL & Redis', level: 82 },
        { id: 5, name: 'Docker & Kubernetes', level: 78 },
    ],
    languages: [
        { id: 1, name: 'Bahasa Indonesia', level: 'Native' },
        { id: 2, name: 'English', level: 'Professional (C1)' },
    ],
    certifications: [
        { id: 1, name: 'AWS Certified Solutions Architect – Professional', year: '2023' },
        { id: 2, name: 'Google Cloud Professional Developer', year: '2022' },
        { id: 3, name: 'Certified Kubernetes Administrator (CKA)', year: '2022' },
    ],
};

/* ─── ICON HELPERS ─── */
const Icon = ({ name, cls = '' }) => <i className={`fa-solid fa-${name} ${cls}`}></i>;
const IconBrand = ({ name, cls = '' }) => <i className={`fa-brands fa-${name} ${cls}`}></i>;

/* ─── SKILL BAR ─── */
const SkillBar = ({ name, level, color, dark = false }) => (
    <div className="space-y-1">
        <div className="flex justify-between items-center">
            <span className={`text-[10px] font-semibold ${dark ? 'text-gray-700' : 'text-slate-700'}`}>{name}</span>
            <span className={`text-[9px] font-bold ${dark ? 'text-gray-600' : 'text-gray-500'}`}>{level}%</span>
        </div>
        <div className={`w-full h-[5px] rounded-full ${dark ? 'bg-gray-200' : 'bg-slate-100'}`}>
            <div className="h-full rounded-full transition-all" style={{ width: `${level}%`, backgroundColor: color }}></div>
        </div>
    </div>
);

/* ─── SECTION HEADING VARIANTS ─── */
const SectionTitle = ({ children, color, icon, variant = 'line' }) => {
    if (variant === 'line') return (
        <div className="flex items-center gap-2.5 mb-3">
            {icon && <div className="w-6 h-6 rounded flex items-center justify-center text-gray-900 text-[10px] shrink-0" style={{ backgroundColor: color }}><Icon name={icon} /></div>}
            <h3 className="text-[11px] font-black uppercase tracking-[0.12em] text-slate-800">{children}</h3>
            <div className="flex-1 h-px bg-slate-200"></div>
        </div>
    );
    if (variant === 'bar') return (
        <div className="mb-3 border-l-[3px] pl-3 py-0.5" style={{ borderColor: color }}>
            <h3 className="text-[11px] font-black uppercase tracking-[0.1em] text-slate-800">{children}</h3>
        </div>
    );
    if (variant === 'dark') return (
        <div className="mb-3 border-b border-white/10 pb-2">
            <h3 className="text-[10px] font-black uppercase tracking-[0.15em]" style={{ color }}>{children}</h3>
        </div>
    );
    return null;
};

/* ─── CONTACT ROW ─── */
const ContactItem = ({ icon, value, brand = false, dark = false, color }) => {
    if (!value) return null;
    const IconComp = brand ? IconBrand : Icon;
    return (
        <span className={`flex items-center gap-1 ${dark ? 'text-gray-700' : 'text-slate-600'}`}>
            <IconComp name={icon} cls={`text-[9px] shrink-0`} style={{ color }} />
            <span>{value}</span>
        </span>
    );
};

/* ════════════════════════════════════════════
   10 PROFESSIONAL CV TEMPLATES
═══════════════════════════════════════════ */

/* TEMPLATE 1: CLEAN PROFESSIONAL */
const T1 = ({ d, c }) => (
    <div className="cv-root bg-white font-dm" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        {/* Header */}
        <div className="px-12 pt-10 pb-7" style={{ borderBottom: `2.5px solid ${c.p}` }}>
            <div className="flex justify-between items-start">
                <div className="flex-1">
                    <h1 className="text-[26px] font-bold text-slate-900 leading-none mb-1.5">{d.name}</h1>
                    <h2 className="text-[13px] font-medium mb-4" style={{ color: c.p }}>{d.title}</h2>
                    <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-[10px] text-gray-500">
                        <ContactItem icon="phone" value={d.phone} color={c.p} />
                        <ContactItem icon="envelope" value={d.email} color={c.p} />
                        <ContactItem icon="location-dot" value={d.location} color={c.p} />
                        <ContactItem icon="globe" value={d.website} color={c.p} />
                        <ContactItem icon="linkedin" value={d.linkedin} brand color={c.p} />
                        <ContactItem icon="github" value={d.github} brand color={c.p} />
                    </div>
                </div>
                {d.photo && <img src={d.photo} className="w-20 h-20 rounded-xl object-cover ml-6 shrink-0 border-2" style={{ borderColor: `${c.p}30` }} />}
            </div>
        </div>
        {/* Body */}
        <div className="px-12 pt-7 pb-8 flex gap-10">
            {/* Left col */}
            <div className="flex-1 space-y-6">
                {/* Summary */}
                <div>
                    <SectionTitle color={c.p} icon="user" variant="line">Profil Profesional</SectionTitle>
                    <p className="text-[10.5px] text-slate-600 leading-relaxed">{d.summary}</p>
                </div>
                {/* Experience */}
                <div>
                    <SectionTitle color={c.p} icon="briefcase" variant="line">Pengalaman Kerja</SectionTitle>
                    <div className="space-y-4">
                        {d.experiences.map(ex => (
                            <div key={ex.id}>
                                <div className="flex justify-between items-baseline mb-0.5">
                                    <span className="text-[11px] font-bold text-slate-900">{ex.role}</span>
                                    <span className="text-[9.5px] font-semibold text-gray-600 shrink-0 ml-2">{ex.duration}</span>
                                </div>
                                <div className="text-[10px] font-semibold mb-1.5" style={{ color: c.p }}>{ex.company} · {ex.location}</div>
                                <ul className="space-y-1">
                                    {ex.points.map((pt, i) => (
                                        <li key={i} className="text-[10px] text-slate-600 leading-relaxed flex gap-2">
                                            <span className="mt-1.5 w-1 h-1 rounded-full shrink-0" style={{ backgroundColor: c.s }}></span>
                                            <span>{pt}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
                {/* Education */}
                <div>
                    <SectionTitle color={c.p} icon="graduation-cap" variant="line">Pendidikan</SectionTitle>
                    <div className="space-y-3">
                        {d.educations.map(ed => (
                            <div key={ed.id} className="flex justify-between">
                                <div>
                                    <div className="text-[11px] font-bold text-slate-900">{ed.degree}</div>
                                    <div className="text-[10px]" style={{ color: c.p }}>{ed.school}</div>
                                    <div className="text-[9.5px] text-gray-600 mt-0.5">{ed.detail}</div>
                                </div>
                                <span className="text-[9.5px] text-gray-600 shrink-0 ml-4">{ed.duration}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            {/* Right col */}
            <div className="w-52 space-y-6 shrink-0">
                {/* Skills */}
                <div>
                    <SectionTitle color={c.p} icon="gears" variant="line">Keahlian</SectionTitle>
                    <div className="space-y-2.5">
                        {d.skills.map(sk => <SkillBar key={sk.id} name={sk.name} level={sk.level} color={c.p} />)}
                    </div>
                </div>
                {/* Languages */}
                <div>
                    <SectionTitle color={c.p} icon="language" variant="line">Bahasa</SectionTitle>
                    <div className="space-y-2">
                        {d.languages.map(ln => (
                            <div key={ln.id} className="flex justify-between text-[10px]">
                                <span className="font-semibold text-slate-700">{ln.name}</span>
                                <span className="text-gray-500 italic text-[9.5px]">{ln.level}</span>
                            </div>
                        ))}
                    </div>
                </div>
                {/* Certifications */}
                <div>
                    <SectionTitle color={c.p} icon="certificate" variant="line">Sertifikasi</SectionTitle>
                    <div className="space-y-2">
                        {d.certifications.map(cert => (
                            <div key={cert.id} className="flex gap-2">
                                <div className="w-1 shrink-0 mt-1.5 rounded-full self-start h-full" style={{ backgroundColor: c.s, minHeight: '6px', maxHeight: '6px' }}></div>
                                <div>
                                    <div className="text-[9.5px] text-slate-700 font-semibold leading-snug">{cert.name}</div>
                                    <div className="text-[9px] text-gray-600">{cert.year}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    </div>
);

/* TEMPLATE 2: EXECUTIVE SIDEBAR */
const T2 = ({ d, c }) => (
    <div className="cv-root bg-white font-dm flex" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        {/* Dark Sidebar */}
        <div className="w-[220px] shrink-0 flex flex-col" style={{ backgroundColor: c.p }}>
            {/* Photo + Name */}
            <div className="px-7 pt-10 pb-7" style={{ borderBottom: `1px solid rgba(255,255,255,0.12)` }}>
                {d.photo ? (
                    <img src={d.photo} className="w-20 h-20 rounded-full object-cover border-4 border-white/20 mb-4 mx-auto block shadow-lg" />
                ) : (
                    <div className="w-20 h-20 rounded-full bg-gray-200 border-4 border-white/20 mb-4 mx-auto flex items-center justify-center">
                        <Icon name="user" cls="text-3xl text-gray-900/50" />
                    </div>
                )}
                <h1 className="text-[14px] font-bold text-gray-900 leading-tight text-center">{d.name}</h1>
                <p className="text-[9.5px] text-gray-900/70 text-center mt-1 leading-snug">{d.title}</p>
            </div>
            {/* Sidebar content */}
            <div className="flex-1 px-7 py-6 space-y-5">
                {/* Contact */}
                <div>
                    <h3 className="text-[9px] font-black uppercase tracking-widest text-gray-900/50 mb-3">Kontak</h3>
                    <div className="space-y-2">
                        {[
                            { icon: 'phone', val: d.phone },
                            { icon: 'envelope', val: d.email },
                            { icon: 'location-dot', val: d.location },
                            { icon: 'globe', val: d.website },
                        ].filter(x => x.val).map((x, i) => (
                            <div key={i} className="flex items-start gap-2">
                                <Icon name={x.icon} cls="text-gray-900/40 text-[9px] mt-1 shrink-0" />
                                <span className="text-[9.5px] text-gray-900/75 leading-snug break-all">{x.val}</span>
                            </div>
                        ))}
                    </div>
                </div>
                {/* Skills */}
                <div>
                    <h3 className="text-[9px] font-black uppercase tracking-widest text-gray-900/50 mb-3">Keahlian</h3>
                    <div className="space-y-2.5">
                        {d.skills.map(sk => (
                            <div key={sk.id}>
                                <div className="flex justify-between mb-1">
                                    <span className="text-[9.5px] text-gray-900/80">{sk.name}</span>
                                    <span className="text-[8.5px] text-gray-900/50">{sk.level}%</span>
                                </div>
                                <div className="w-full h-1 rounded-full bg-white/15">
                                    <div className="h-full rounded-full bg-white/70" style={{ width: `${sk.level}%` }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                {/* Languages */}
                <div>
                    <h3 className="text-[9px] font-black uppercase tracking-widest text-gray-900/50 mb-3">Bahasa</h3>
                    <div className="space-y-1.5">
                        {d.languages.map(ln => (
                            <div key={ln.id}>
                                <div className="text-[9.5px] text-gray-900/80 font-semibold">{ln.name}</div>
                                <div className="text-[8.5px] text-gray-900/50">{ln.level}</div>
                            </div>
                        ))}
                    </div>
                </div>
                {/* Certs */}
                <div>
                    <h3 className="text-[9px] font-black uppercase tracking-widest text-gray-900/50 mb-3">Sertifikasi</h3>
                    <div className="space-y-2">
                        {d.certifications.map(cert => (
                            <div key={cert.id} className="flex gap-2">
                                <span className="text-[8px] text-gray-900/30 mt-0.5">◆</span>
                                <div>
                                    <div className="text-[9px] text-gray-900/75 leading-snug">{cert.name}</div>
                                    <div className="text-[8px] text-gray-900/40">{cert.year}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
        {/* Main Content */}
        <div className="flex-1 px-8 pt-10 pb-8 space-y-6 overflow-hidden">
            {/* Header */}
            <div>
                <h2 className="text-[22px] font-bold text-slate-900 leading-none mb-1">{d.name}</h2>
                <p className="text-[12px] font-medium" style={{ color: c.p }}>{d.title}</p>
            </div>
            <div style={{ width: '100%', height: '2px', background: `linear-gradient(to right, ${c.p}, transparent)` }}></div>
            {/* Summary */}
            <div>
                <SectionTitle color={c.p} icon="user" variant="bar">Profil Profesional</SectionTitle>
                <p className="text-[10.5px] text-slate-600 leading-relaxed">{d.summary}</p>
            </div>
            {/* Experience */}
            <div>
                <SectionTitle color={c.p} icon="briefcase" variant="bar">Pengalaman Kerja</SectionTitle>
                <div className="space-y-4">
                    {d.experiences.map(ex => (
                        <div key={ex.id} className="relative pl-4" style={{ borderLeft: `2px solid ${c.p}20` }}>
                            <div className="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full border-2 border-white" style={{ backgroundColor: c.p }}></div>
                            <div className="flex justify-between items-baseline mb-0.5">
                                <span className="text-[11px] font-bold text-slate-900">{ex.role}</span>
                                <span className="text-[9px] text-gray-600 shrink-0 ml-2">{ex.duration}</span>
                            </div>
                            <div className="text-[9.5px] font-semibold mb-1.5" style={{ color: c.p }}>{ex.company}</div>
                            <ul className="space-y-1">
                                {ex.points.map((pt, i) => (
                                    <li key={i} className="text-[9.5px] text-slate-600 leading-relaxed flex gap-1.5">
                                        <span className="shrink-0 mt-1.5">–</span><span>{pt}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
            {/* Education */}
            <div>
                <SectionTitle color={c.p} icon="graduation-cap" variant="bar">Pendidikan</SectionTitle>
                <div className="space-y-2">
                    {d.educations.map(ed => (
                        <div key={ed.id} className="flex justify-between">
                            <div>
                                <div className="text-[11px] font-bold text-slate-900">{ed.degree}</div>
                                <div className="text-[10px]" style={{ color: c.p }}>{ed.school}</div>
                                <div className="text-[9px] text-gray-600">{ed.detail}</div>
                            </div>
                            <span className="text-[9px] text-gray-600 shrink-0">{ed.duration}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    </div>
);

/* TEMPLATE 3: MINIMALIST CENTERED */
const T3 = ({ d, c }) => (
    <div className="cv-root bg-white" style={{ fontFamily: "'Merriweather', serif" }}>
        {/* Thin top accent bar */}
        <div className="h-1 w-full" style={{ background: `linear-gradient(to right, ${c.p}, ${c.s})` }}></div>
        <div className="px-16 pt-8 pb-5 text-center border-b border-slate-100">
            {d.photo && <img src={d.photo} className="w-16 h-16 rounded-full object-cover mx-auto mb-3 border-2" style={{ borderColor: c.p }} />}
            <h1 className="text-[24px] font-bold text-slate-900 tracking-tight leading-none mb-2">{d.name}</h1>
            <p className="text-[11.5px] font-light italic" style={{ color: c.p }}>{d.title}</p>
            <div className="flex flex-wrap justify-center gap-x-5 gap-y-1 mt-4 text-[9.5px] text-gray-500" style={{ fontFamily: 'Inter, sans-serif' }}>
                {d.phone && <span><Icon name="phone" cls="mr-1 text-[8px]" />{d.phone}</span>}
                {d.email && <span><Icon name="envelope" cls="mr-1 text-[8px]" />{d.email}</span>}
                {d.location && <span><Icon name="location-dot" cls="mr-1 text-[8px]" />{d.location}</span>}
                {d.linkedin && <span><IconBrand name="linkedin" cls="mr-1 text-[8px]" />{d.linkedin}</span>}
                {d.github && <span><IconBrand name="github" cls="mr-1 text-[8px]" />{d.github}</span>}
            </div>
        </div>
        {/* Two column body */}
        <div className="flex px-16 pt-7 gap-10 pb-8" style={{ fontFamily: 'Inter, sans-serif' }}>
            <div className="flex-1 space-y-5">
                {/* Summary */}
                <div>
                    <div className="flex items-center gap-3 mb-3">
                        <h3 className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-800">Profil</h3>
                        <div className="flex-1 h-px" style={{ backgroundColor: c.p }}></div>
                    </div>
                    <p className="text-[10.5px] text-slate-600 leading-relaxed font-light">{d.summary}</p>
                </div>
                {/* Experience */}
                <div>
                    <div className="flex items-center gap-3 mb-3">
                        <h3 className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-800">Pengalaman</h3>
                        <div className="flex-1 h-px" style={{ backgroundColor: c.p }}></div>
                    </div>
                    <div className="space-y-4">
                        {d.experiences.map(ex => (
                            <div key={ex.id}>
                                <div className="flex justify-between items-baseline mb-0.5">
                                    <span className="text-[11px] font-bold text-slate-900">{ex.role}</span>
                                    <span className="text-[9px] italic text-gray-600 shrink-0 ml-2">{ex.duration}</span>
                                </div>
                                <div className="text-[10px] font-semibold mb-1" style={{ color: c.p }}>{ex.company}</div>
                                <ul className="space-y-1">
                                    {ex.points.map((pt, i) => <li key={i} className="text-[10px] text-slate-600 leading-relaxed pl-3 border-l-2" style={{ borderColor: `${c.s}60` }}>{pt}</li>)}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
                {/* Education */}
                <div>
                    <div className="flex items-center gap-3 mb-3">
                        <h3 className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-800">Pendidikan</h3>
                        <div className="flex-1 h-px" style={{ backgroundColor: c.p }}></div>
                    </div>
                    {d.educations.map(ed => (
                        <div key={ed.id} className="flex justify-between">
                            <div>
                                <div className="text-[11px] font-bold text-slate-900">{ed.degree}</div>
                                <div className="text-[10px] italic" style={{ color: c.p }}>{ed.school}</div>
                                <div className="text-[9.5px] text-gray-600">{ed.detail}</div>
                            </div>
                            <span className="text-[9px] italic text-gray-600 shrink-0">{ed.duration}</span>
                        </div>
                    ))}
                </div>
            </div>
            {/* Right sidebar */}
            <div className="w-48 shrink-0 space-y-5">
                <div>
                    <div className="mb-3"><h3 className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-800">Keahlian</h3></div>
                    <div className="space-y-2.5">
                        {d.skills.map(sk => <SkillBar key={sk.id} name={sk.name} level={sk.level} color={c.p} />)}
                    </div>
                </div>
                <div>
                    <div className="mb-3"><h3 className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-800">Bahasa</h3></div>
                    <div className="space-y-1.5">
                        {d.languages.map(ln => (
                            <div key={ln.id} className="text-[10px]">
                                <div className="font-semibold text-slate-700">{ln.name}</div>
                                <div className="text-gray-600 italic text-[9px]">{ln.level}</div>
                            </div>
                        ))}
                    </div>
                </div>
                <div>
                    <div className="mb-3"><h3 className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-800">Sertifikasi</h3></div>
                    <div className="space-y-2">
                        {d.certifications.map(cert => (
                            <div key={cert.id} className="text-[9.5px] text-slate-600 border-l-2 pl-2" style={{ borderColor: c.s }}>
                                <div className="font-semibold leading-snug">{cert.name}</div>
                                <div className="text-gray-600 text-[8.5px]">{cert.year}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    </div>
);

/* TEMPLATE 4: BOLD HEADER + 2 COL */
const T4 = ({ d, c }) => (
    <div className="cv-root bg-white" style={{ fontFamily: "'Inter', sans-serif" }}>
        {/* Bold Header Banner */}
        <div className="px-11 py-8 text-gray-900 flex justify-between items-center relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${c.p} 0%, ${c.accent} 100%)` }}>
            <div className="z-10 flex-1">
                <h1 className="text-[26px] font-extrabold leading-none tracking-tight mb-1.5">{d.name}</h1>
                <p className="text-[12px] font-medium text-gray-900/80">{d.title}</p>
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-4 text-[9.5px] text-gray-900/70">
                    {d.phone && <span className="flex items-center gap-1"><Icon name="phone" cls="text-[8px]" />{d.phone}</span>}
                    {d.email && <span className="flex items-center gap-1"><Icon name="envelope" cls="text-[8px]" />{d.email}</span>}
                    {d.location && <span className="flex items-center gap-1"><Icon name="location-dot" cls="text-[8px]" />{d.location}</span>}
                    {d.website && <span className="flex items-center gap-1"><Icon name="globe" cls="text-[8px]" />{d.website}</span>}
                    {d.linkedin && <span className="flex items-center gap-1"><IconBrand name="linkedin" cls="text-[8px]" />{d.linkedin}</span>}
                </div>
            </div>
            {d.photo ? (
                <img src={d.photo} className="w-20 h-20 rounded-xl object-cover border-4 border-white/25 ml-6 z-10 shadow-xl shrink-0" />
            ) : (
                <div className="w-20 h-20 rounded-xl bg-gray-200 border-4 border-white/20 ml-6 z-10 flex items-center justify-center shrink-0">
                    <Icon name="user-tie" cls="text-3xl text-gray-900/40" />
                </div>
            )}
            {/* Geometric accent */}
            <div className="absolute right-0 top-0 bottom-0 w-40 opacity-10 bg-white" style={{ clipPath: 'polygon(30% 0%, 100% 0%, 100% 100%, 0% 100%)' }}></div>
        </div>
        {/* Two-col body */}
        <div className="flex px-11 pt-7 pb-8 gap-9">
            {/* Left */}
            <div className="flex-1 space-y-5">
                {/* Profile */}
                <div>
                    <SectionTitle color={c.p} icon="user" variant="line">Profil Profesional</SectionTitle>
                    <p className="text-[10.5px] text-slate-600 leading-relaxed">{d.summary}</p>
                </div>
                {/* Experience */}
                <div>
                    <SectionTitle color={c.p} icon="briefcase" variant="line">Riwayat Pekerjaan</SectionTitle>
                    <div className="space-y-4">
                        {d.experiences.map(ex => (
                            <div key={ex.id}>
                                <div className="flex justify-between items-start mb-0.5">
                                    <span className="text-[11px] font-bold text-slate-900 leading-snug">{ex.role}</span>
                                    <span className="text-[9px] text-gray-900 px-2 py-0.5 rounded font-semibold shrink-0 ml-2" style={{ backgroundColor: c.p }}>{ex.duration}</span>
                                </div>
                                <div className="text-[10px] font-semibold mb-1.5" style={{ color: c.p }}>{ex.company}</div>
                                <ul className="space-y-1">
                                    {ex.points.map((pt, i) => (
                                        <li key={i} className="text-[10px] text-slate-600 flex gap-2 leading-relaxed">
                                            <span className="mt-1.5 shrink-0 w-1 h-1 rounded-full" style={{ backgroundColor: c.s }}></span><span>{pt}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
                {/* Education */}
                <div>
                    <SectionTitle color={c.p} icon="graduation-cap" variant="line">Pendidikan</SectionTitle>
                    {d.educations.map(ed => (
                        <div key={ed.id} className="flex justify-between items-start">
                            <div>
                                <div className="text-[11px] font-bold text-slate-900">{ed.degree}</div>
                                <div className="text-[10px] font-semibold" style={{ color: c.p }}>{ed.school}</div>
                                <div className="text-[9.5px] text-gray-600">{ed.detail}</div>
                            </div>
                            <span className="text-[9px] text-gray-600 shrink-0">{ed.duration}</span>
                        </div>
                    ))}
                </div>
            </div>
            {/* Right */}
            <div className="w-52 shrink-0 space-y-5">
                <div>
                    <SectionTitle color={c.p} variant="line">Keahlian Teknis</SectionTitle>
                    <div className="space-y-2.5">{d.skills.map(sk => <SkillBar key={sk.id} name={sk.name} level={sk.level} color={c.p} />)}</div>
                </div>
                <div>
                    <SectionTitle color={c.p} variant="line">Bahasa</SectionTitle>
                    <div className="space-y-1.5">
                        {d.languages.map(ln => (
                            <div key={ln.id} className="flex justify-between text-[10px]">
                                <span className="font-semibold text-slate-700">{ln.name}</span>
                                <span className="text-gray-600 text-[9px]">{ln.level}</span>
                            </div>
                        ))}
                    </div>
                </div>
                <div>
                    <SectionTitle color={c.p} variant="line">Sertifikasi</SectionTitle>
                    <div className="space-y-2.5">
                        {d.certifications.map(cert => (
                            <div key={cert.id} className="text-[9.5px] bg-slate-50 px-2.5 py-2 rounded-lg border-l-2" style={{ borderColor: c.p }}>
                                <div className="font-semibold text-slate-800 leading-snug">{cert.name}</div>
                                <div className="text-gray-600 text-[9px]">{cert.year}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    </div>
);

/* TEMPLATE 5: ELEGANT SERIF / EXECUTIVE */
const T5 = ({ d, c }) => (
    <div className="cv-root bg-white" style={{ fontFamily: "'Merriweather', serif" }}>
        {/* Top double-ruled header */}
        <div className="px-14 pt-10 pb-6 text-center" style={{ borderBottom: `1px solid ${c.p}`, boxShadow: `0 2px 0 0 ${c.p}20` }}>
            <h1 className="text-[27px] font-bold text-slate-900 tracking-wide uppercase leading-none mb-2">{d.name}</h1>
            <div className="flex justify-center gap-2 items-center mb-2">
                <div className="h-px flex-1" style={{ backgroundColor: c.p }}></div>
                <p className="text-[10px] px-4 uppercase tracking-[0.2em] font-light" style={{ color: c.p }}>{d.title}</p>
                <div className="h-px flex-1" style={{ backgroundColor: c.p }}></div>
            </div>
            {d.photo && <img src={d.photo} className="w-16 h-16 rounded-full object-cover mx-auto mt-2 border-2" style={{ borderColor: c.p }} />}
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-1.5 mt-3 text-[9.5px] text-gray-500" style={{ fontFamily: 'Inter, sans-serif' }}>
                {d.phone && <span>{d.phone}</span>}
                {d.email && <span>{d.email}</span>}
                {d.location && <span>{d.location}</span>}
                {d.website && <span>{d.website}</span>}
                {d.linkedin && <span>{d.linkedin}</span>}
            </div>
        </div>
        {/* Body */}
        <div className="px-14 pt-6 pb-8" style={{ fontFamily: 'Inter, sans-serif' }}>
            {/* Summary */}
            <div className="mb-5 pb-5 border-b border-slate-100">
                <p className="text-[10.5px] text-slate-600 leading-relaxed text-center italic" style={{ fontFamily: "'Merriweather', serif" }}>{d.summary}</p>
            </div>
            {/* Grid 2 col */}
            <div className="flex gap-10">
                {/* Left */}
                <div className="flex-1 space-y-5">
                    <div>
                        <h3 className="text-[10px] font-black uppercase tracking-[0.18em] text-center pb-1.5 mb-3" style={{ borderBottom: `2px solid ${c.p}` }}>Pengalaman Profesional</h3>
                        <div className="space-y-4">
                            {d.experiences.map(ex => (
                                <div key={ex.id}>
                                    <div className="flex justify-between items-baseline">
                                        <span className="text-[11px] font-bold text-slate-900">{ex.role}</span>
                                        <span className="text-[9px] italic text-gray-600 shrink-0 ml-2">{ex.duration}</span>
                                    </div>
                                    <div className="text-[10px] italic mb-1.5" style={{ color: c.p }}>{ex.company}</div>
                                    <ul className="space-y-0.5">
                                        {ex.points.map((pt, i) => <li key={i} className="text-[10px] text-slate-600 leading-relaxed">• {pt}</li>)}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div>
                        <h3 className="text-[10px] font-black uppercase tracking-[0.18em] text-center pb-1.5 mb-3" style={{ borderBottom: `2px solid ${c.p}` }}>Pendidikan</h3>
                        {d.educations.map(ed => (
                            <div key={ed.id} className="flex justify-between">
                                <div>
                                    <div className="text-[11px] font-bold text-slate-900">{ed.degree}</div>
                                    <div className="text-[10px] italic" style={{ color: c.p }}>{ed.school}</div>
                                    <div className="text-[9.5px] text-gray-600">{ed.detail}</div>
                                </div>
                                <span className="text-[9px] italic text-gray-600 shrink-0">{ed.duration}</span>
                            </div>
                        ))}
                    </div>
                </div>
                {/* Right */}
                <div className="w-52 shrink-0 space-y-5">
                    <div>
                        <h3 className="text-[10px] font-black uppercase tracking-[0.18em] text-center pb-1.5 mb-3" style={{ borderBottom: `2px solid ${c.p}` }}>Keahlian</h3>
                        <div className="space-y-2.5">{d.skills.map(sk => <SkillBar key={sk.id} name={sk.name} level={sk.level} color={c.p} />)}</div>
                    </div>
                    <div>
                        <h3 className="text-[10px] font-black uppercase tracking-[0.18em] text-center pb-1.5 mb-3" style={{ borderBottom: `2px solid ${c.p}` }}>Bahasa</h3>
                        {d.languages.map(ln => (
                            <div key={ln.id} className="flex justify-between text-[10px] mb-1.5">
                                <span className="font-semibold text-slate-700">{ln.name}</span>
                                <span className="text-gray-600 italic text-[9px]">{ln.level}</span>
                            </div>
                        ))}
                    </div>
                    <div>
                        <h3 className="text-[10px] font-black uppercase tracking-[0.18em] text-center pb-1.5 mb-3" style={{ borderBottom: `2px solid ${c.p}` }}>Sertifikasi</h3>
                        <div className="space-y-2">
                            {d.certifications.map(cert => (
                                <div key={cert.id} className="text-[9.5px] text-slate-600">
                                    <div className="font-semibold leading-snug">{cert.name}</div>
                                    <div className="text-gray-600 italic">{cert.year}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
);

/* TEMPLATE 6: DARK LUXURY (Premium Dark Theme) */
const T6 = ({ d, c }) => (
    <div className="cv-root" style={{ background: '#111827', fontFamily: "'Inter', sans-serif" }}>
        {/* Gold line top */}
        <div className="h-[3px]" style={{ background: `linear-gradient(to right, ${c.p}, ${c.s}, transparent)` }}></div>
        {/* Header */}
        <div className="px-12 pt-9 pb-7" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-[25px] font-bold text-gray-900 leading-none tracking-tight mb-1.5">{d.name}</h1>
                    <p className="text-[11.5px] font-medium" style={{ color: c.s }}>{d.title}</p>
                    <div className="flex flex-wrap gap-x-5 gap-y-1.5 mt-4 text-[9.5px] text-gray-600">
                        {d.phone && <span className="flex items-center gap-1"><Icon name="phone" cls="text-[8px]" style={{ color: c.s }} />{d.phone}</span>}
                        {d.email && <span className="flex items-center gap-1"><Icon name="envelope" cls="text-[8px]" style={{ color: c.s }} />{d.email}</span>}
                        {d.location && <span className="flex items-center gap-1"><Icon name="location-dot" cls="text-[8px]" style={{ color: c.s }} />{d.location}</span>}
                        {d.website && <span className="flex items-center gap-1"><Icon name="globe" cls="text-[8px]" style={{ color: c.s }} />{d.website}</span>}
                    </div>
                </div>
                {d.photo ? (
                    <img src={d.photo} className="w-20 h-20 rounded-xl object-cover ml-6 shrink-0 border-2" style={{ borderColor: `${c.p}50` }} />
                ) : (
                    <div className="w-20 h-20 rounded-xl bg-gray-100 border ml-6 shrink-0 flex items-center justify-center" style={{ borderColor: `${c.p}30` }}>
                        <Icon name="user" cls="text-3xl" style={{ color: c.s }} />
                    </div>
                )}
            </div>
        </div>
        {/* Body */}
        <div className="flex px-12 pt-7 pb-8 gap-9">
            {/* Left */}
            <div className="flex-1 space-y-5">
                <div>
                    <SectionTitle color={c.s} variant="dark">Profil Singkat</SectionTitle>
                    <p className="text-[10.5px] text-gray-700 leading-relaxed font-light">{d.summary}</p>
                </div>
                <div>
                    <SectionTitle color={c.s} variant="dark">Riwayat Karier</SectionTitle>
                    <div className="space-y-4">
                        {d.experiences.map(ex => (
                            <div key={ex.id} className="relative pl-4 border-l" style={{ borderColor: `${c.p}30` }}>
                                <div className="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full" style={{ backgroundColor: c.s }}></div>
                                <div className="flex justify-between items-baseline mb-0.5">
                                    <span className="text-[11px] font-bold text-gray-900">{ex.role}</span>
                                    <span className="text-[9px] text-gray-500 shrink-0 ml-2">{ex.duration}</span>
                                </div>
                                <div className="text-[10px] font-semibold mb-1.5" style={{ color: c.s }}>{ex.company}</div>
                                <ul className="space-y-1">
                                    {ex.points.map((pt, i) => (
                                        <li key={i} className="text-[10px] text-gray-600 flex gap-2 leading-relaxed">
                                            <span className="shrink-0 mt-1.5">–</span><span>{pt}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
                <div>
                    <SectionTitle color={c.s} variant="dark">Pendidikan</SectionTitle>
                    {d.educations.map(ed => (
                        <div key={ed.id} className="flex justify-between">
                            <div>
                                <div className="text-[11px] font-bold text-gray-900">{ed.degree}</div>
                                <div className="text-[10px]" style={{ color: c.s }}>{ed.school}</div>
                                <div className="text-[9.5px] text-gray-500">{ed.detail}</div>
                            </div>
                            <span className="text-[9px] text-gray-500 shrink-0">{ed.duration}</span>
                        </div>
                    ))}
                </div>
            </div>
            {/* Right */}
            <div className="w-52 shrink-0 space-y-5">
                <div>
                    <SectionTitle color={c.s} variant="dark">Keahlian</SectionTitle>
                    <div className="space-y-2.5">{d.skills.map(sk => <SkillBar key={sk.id} name={sk.name} level={sk.level} color={c.s} dark />)}</div>
                </div>
                <div>
                    <SectionTitle color={c.s} variant="dark">Bahasa</SectionTitle>
                    {d.languages.map(ln => (
                        <div key={ln.id} className="flex justify-between text-[10px] mb-1.5">
                            <span className="font-semibold text-gray-700">{ln.name}</span>
                            <span className="text-gray-500 italic text-[9px]">{ln.level}</span>
                        </div>
                    ))}
                </div>
                <div>
                    <SectionTitle color={c.s} variant="dark">Sertifikasi</SectionTitle>
                    <div className="space-y-2.5">
                        {d.certifications.map(cert => (
                            <div key={cert.id} className="text-[9.5px] px-2.5 py-2 rounded border" style={{ borderColor: `${c.p}25`, backgroundColor: 'rgba(255,255,255,0.03)' }}>
                                <div className="font-semibold text-gray-700 leading-snug">{cert.name}</div>
                                <div className="text-gray-500 text-[8.5px]">{cert.year}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    </div>
);

/* TEMPLATE 7: TECH / DEVELOPER */
const T7 = ({ d, c }) => (
    <div className="cv-root bg-slate-50" style={{ fontFamily: "'Fira Code', monospace" }}>
        {/* Terminal-style Header */}
        <div className="px-11 py-7 bg-white text-gray-900 relative overflow-hidden">
            <div className="absolute top-3 left-4 flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
            </div>
            <div className="mt-4 flex justify-between items-start">
                <div>
                    <div className="text-[10px] text-green-400 mb-1 font-mono">$ whoami</div>
                    <h1 className="text-[22px] font-bold text-gray-900 leading-none tracking-tight mb-1">{d.name}</h1>
                    <p className="text-[10.5px] font-mono" style={{ color: c.s }}>// {d.title}</p>
                    <div className="mt-3 font-sans grid grid-cols-2 gap-x-4 gap-y-1 text-[9.5px] text-gray-600">
                        {d.email && <span><span className="text-green-400">email:</span> "{d.email}"</span>}
                        {d.phone && <span><span className="text-green-400">phone:</span> "{d.phone}"</span>}
                        {d.location && <span><span className="text-green-400">loc:</span> "{d.location}"</span>}
                        {d.github && <span><span className="text-green-400">github:</span> "{d.github}"</span>}
                        {d.website && <span><span className="text-green-400">web:</span> "{d.website}"</span>}
                        {d.linkedin && <span><span className="text-green-400">linkedin:</span> "{d.linkedin}"</span>}
                    </div>
                </div>
                {d.photo && <img src={d.photo} className="w-16 h-16 rounded border-2 border-slate-600 object-cover ml-6 shrink-0" />}
            </div>
        </div>
        {/* Body */}
        <div className="flex px-11 pt-7 pb-8 gap-8" style={{ fontFamily: 'Inter, sans-serif' }}>
            {/* Left */}
            <div className="flex-1 space-y-5">
                {/* Summary in "comment block" */}
                <div className="bg-white border border-slate-200 rounded-lg p-4">
                    <div className="text-[9.5px] font-mono text-gray-600 mb-1">/** profile_summary */</div>
                    <p className="text-[10.5px] text-slate-600 leading-relaxed">{d.summary}</p>
                </div>
                {/* Experience */}
                <div>
                    <div className="flex items-center gap-2 mb-3">
                        <span className="font-mono text-[10px]" style={{ color: c.p }}>const</span>
                        <span className="font-mono text-[11px] font-bold text-slate-900">experience</span>
                        <span className="font-mono text-[10px] text-gray-500">= [</span>
                    </div>
                    <div className="space-y-4 pl-4 border-l-2 border-slate-200">
                        {d.experiences.map(ex => (
                            <div key={ex.id} className="bg-white rounded-lg p-3 border border-slate-100 shadow-sm">
                                <div className="flex justify-between items-baseline mb-0.5">
                                    <span className="text-[11px] font-bold text-slate-900">{ex.role}</span>
                                    <span className="text-[9px] font-mono bg-slate-100 px-2 py-0.5 rounded text-gray-500 shrink-0 ml-2">{ex.duration}</span>
                                </div>
                                <div className="text-[10px] font-semibold font-mono mb-1.5" style={{ color: c.p }}>// {ex.company}</div>
                                <ul className="space-y-0.5">
                                    {ex.points.map((pt, i) => <li key={i} className="text-[9.5px] text-slate-600 leading-relaxed flex gap-1.5"><span className="text-green-500 shrink-0">›</span>{pt}</li>)}
                                </ul>
                            </div>
                        ))}
                    </div>
                    <div className="text-[10px] font-mono text-gray-600 mt-1">];</div>
                </div>
                {/* Education */}
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <span className="font-mono text-[10px]" style={{ color: c.p }}>const</span>
                        <span className="font-mono text-[11px] font-bold text-slate-900">education</span>
                        <span className="font-mono text-[10px] text-gray-500">= [</span>
                    </div>
                    {d.educations.map(ed => (
                        <div key={ed.id} className="bg-white rounded-lg p-3 border border-slate-100 shadow-sm ml-4">
                            <div className="flex justify-between">
                                <div>
                                    <div className="text-[11px] font-bold text-slate-900">{ed.degree}</div>
                                    <div className="text-[10px] font-mono" style={{ color: c.p }}>{ed.school}</div>
                                    <div className="text-[9.5px] text-gray-600 mt-0.5">{ed.detail}</div>
                                </div>
                                <span className="text-[9px] font-mono text-gray-600 shrink-0">{ed.duration}</span>
                            </div>
                        </div>
                    ))}
                    <div className="text-[10px] font-mono text-gray-600 mt-1">];</div>
                </div>
            </div>
            {/* Right */}
            <div className="w-52 shrink-0 space-y-5">
                {/* Skills */}
                <div>
                    <div className="text-[10px] font-mono mb-2 text-gray-600">// skills.json</div>
                    <div className="flex flex-wrap gap-1.5">
                        {d.skills.map(sk => (
                            <span key={sk.id} className="text-[9px] font-mono px-2 py-1 rounded bg-white border border-slate-200 text-slate-700 flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: c.p }}></span>
                                {sk.name}
                            </span>
                        ))}
                    </div>
                    <div className="mt-3 space-y-2">
                        {d.skills.map(sk => <SkillBar key={sk.id} name={sk.name} level={sk.level} color={c.p} />)}
                    </div>
                </div>
                {/* Languages */}
                <div>
                    <div className="text-[10px] font-mono mb-2 text-gray-600">// languages.sh</div>
                    {d.languages.map(ln => (
                        <div key={ln.id} className="flex justify-between text-[9.5px] mb-1.5">
                            <span className="font-semibold text-slate-700">$ {ln.name}</span>
                            <span className="text-gray-600 font-mono">{ln.level}</span>
                        </div>
                    ))}
                </div>
                {/* Certs */}
                <div>
                    <div className="text-[10px] font-mono mb-2 text-gray-600">// certs.txt</div>
                    <div className="space-y-2">
                        {d.certifications.map(cert => (
                            <div key={cert.id} className="text-[9px] font-sans text-slate-600 flex gap-1.5">
                                <span className="text-green-500 shrink-0 mt-0.5">✓</span>
                                <div><div className="leading-snug">{cert.name}</div><div className="text-gray-600">{cert.year}</div></div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    </div>
);

/* TEMPLATE 8: STRUCTURED CORPORATE (ATS-Friendly) */
const T8 = ({ d, c }) => (
    <div className="cv-root bg-white" style={{ fontFamily: "'Inter', sans-serif" }}>
        {/* Header with colored block on left */}
        <div className="flex">
            <div className="w-2 shrink-0" style={{ backgroundColor: c.p }}></div>
            <div className="flex-1 px-11 pt-10 pb-8">
                {/* Name Row */}
                <div className="flex justify-between items-start mb-5">
                    <div>
                        <h1 className="text-[25px] font-extrabold text-slate-900 tracking-tight leading-none mb-1">{d.name}</h1>
                        <h2 className="text-[12px] font-semibold" style={{ color: c.p }}>{d.title}</h2>
                    </div>
                    {d.photo && <img src={d.photo} className="w-16 h-16 rounded object-cover ml-6 shrink-0 border border-slate-200" />}
                </div>
                {/* Contacts in styled row */}
                <div className="flex flex-wrap gap-4 text-[9.5px] text-slate-600 bg-slate-50 px-4 py-2.5 rounded-lg border border-slate-100">
                    {d.phone && <span className="flex items-center gap-1.5"><Icon name="phone" cls="text-[9px]" style={{ color: c.p }} />{d.phone}</span>}
                    {d.email && <span className="flex items-center gap-1.5"><Icon name="envelope" cls="text-[9px]" style={{ color: c.p }} />{d.email}</span>}
                    {d.location && <span className="flex items-center gap-1.5"><Icon name="location-dot" cls="text-[9px]" style={{ color: c.p }} />{d.location}</span>}
                    {d.website && <span className="flex items-center gap-1.5"><Icon name="globe" cls="text-[9px]" style={{ color: c.p }} />{d.website}</span>}
                    {d.linkedin && <span className="flex items-center gap-1.5"><IconBrand name="linkedin" cls="text-[9px]" style={{ color: c.p }} />{d.linkedin}</span>}
                </div>
                {/* Summary */}
                <div className="mt-5 pb-5 border-b border-slate-100">
                    <p className="text-[10.5px] text-slate-600 leading-relaxed">{d.summary}</p>
                </div>
                {/* Two columns */}
                <div className="flex gap-9 mt-5">
                    {/* Left */}
                    <div className="flex-1 space-y-5">
                        <div>
                            <div className="bg-white text-gray-900 px-3 py-1.5 mb-3 text-[10px] font-black uppercase tracking-widest rounded">Pengalaman Kerja</div>
                            <div className="space-y-4">
                                {d.experiences.map(ex => (
                                    <div key={ex.id}>
                                        <div className="flex justify-between items-baseline">
                                            <span className="text-[11px] font-bold text-slate-900">{ex.role}</span>
                                            <span className="text-[9px] font-semibold text-gray-600 shrink-0 ml-2">{ex.duration}</span>
                                        </div>
                                        <div className="text-[10px] font-semibold mb-1.5" style={{ color: c.p }}>{ex.company}</div>
                                        <ul className="space-y-1">
                                            {ex.points.map((pt, i) => (
                                                <li key={i} className="text-[10px] text-slate-600 flex gap-2">
                                                    <span className="shrink-0 mt-1.5 w-1 h-1 rounded-full" style={{ backgroundColor: c.p }}></span>{pt}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div>
                            <div className="bg-white text-gray-900 px-3 py-1.5 mb-3 text-[10px] font-black uppercase tracking-widest rounded">Pendidikan</div>
                            {d.educations.map(ed => (
                                <div key={ed.id} className="flex justify-between">
                                    <div>
                                        <div className="text-[11px] font-bold text-slate-900">{ed.degree}</div>
                                        <div className="text-[10px] font-semibold" style={{ color: c.p }}>{ed.school}</div>
                                        <div className="text-[9.5px] text-gray-600">{ed.detail}</div>
                                    </div>
                                    <span className="text-[9px] text-gray-600 shrink-0">{ed.duration}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    {/* Right */}
                    <div className="w-52 shrink-0 space-y-4">
                        <div>
                            <div className="bg-white text-gray-900 px-3 py-1.5 mb-3 text-[10px] font-black uppercase tracking-widest rounded">Keahlian</div>
                            <div className="space-y-2">{d.skills.map(sk => <SkillBar key={sk.id} name={sk.name} level={sk.level} color={c.p} />)}</div>
                        </div>
                        <div>
                            <div className="bg-white text-gray-900 px-3 py-1.5 mb-3 text-[10px] font-black uppercase tracking-widest rounded">Bahasa</div>
                            {d.languages.map(ln => (
                                <div key={ln.id} className="flex justify-between text-[10px] mb-1.5">
                                    <span className="font-semibold text-slate-700">{ln.name}</span>
                                    <span className="text-gray-600 text-[9px]">{ln.level}</span>
                                </div>
                            ))}
                        </div>
                        <div>
                            <div className="bg-white text-gray-900 px-3 py-1.5 mb-3 text-[10px] font-black uppercase tracking-widest rounded">Sertifikasi</div>
                            <div className="space-y-2">
                                {d.certifications.map(cert => (
                                    <div key={cert.id} className="text-[9.5px]">
                                        <div className="font-semibold text-slate-800 leading-snug">{cert.name}</div>
                                        <div className="text-gray-600 text-[9px]">{cert.year}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
);

/* TEMPLATE 9: MODERN CARD / CREATIVE */
const T9 = ({ d, c }) => (
    <div className="cv-root bg-slate-50" style={{ fontFamily: "'Outfit', sans-serif" }}>
        <div className="h-[3px]" style={{ background: `linear-gradient(to right, ${c.p}, ${c.s})` }}></div>
        {/* Header */}
        <div className="px-11 pt-8 pb-6 bg-white shadow-sm">
            <div className="flex justify-between items-center">
                <div className="flex-1">
                    <h1 className="text-[24px] font-extrabold text-slate-900 tracking-tight leading-none mb-1">{d.name}</h1>
                    <h2 className="text-[12px] font-medium" style={{ color: c.p }}>{d.title}</h2>
                    <div className="flex flex-wrap gap-x-5 gap-y-1.5 mt-3 text-[9.5px] text-gray-500">
                        {d.phone && <span className="flex items-center gap-1.5"><span className="w-4 h-4 rounded-full flex items-center justify-center text-gray-900 text-[7px] shrink-0" style={{ backgroundColor: c.p }}><Icon name="phone" /></span>{d.phone}</span>}
                        {d.email && <span className="flex items-center gap-1.5"><span className="w-4 h-4 rounded-full flex items-center justify-center text-gray-900 text-[7px] shrink-0" style={{ backgroundColor: c.p }}><Icon name="envelope" /></span>{d.email}</span>}
                        {d.location && <span className="flex items-center gap-1.5"><span className="w-4 h-4 rounded-full flex items-center justify-center text-gray-900 text-[7px] shrink-0" style={{ backgroundColor: c.p }}><Icon name="location-dot" /></span>{d.location}</span>}
                        {d.github && <span className="flex items-center gap-1.5"><span className="w-4 h-4 rounded-full flex items-center justify-center text-gray-900 text-[7px] shrink-0" style={{ backgroundColor: c.p }}><IconBrand name="github" /></span>{d.github}</span>}
                    </div>
                </div>
                {d.photo ? (
                    <img src={d.photo} className="w-18 h-18 rounded-2xl object-cover ml-6 shrink-0 border-4 shadow-md" style={{ borderColor: `${c.p}25` }} />
                ) : (
                    <div className="w-18 h-18 rounded-2xl ml-6 shrink-0 flex items-center justify-center" style={{ backgroundColor: `${c.p}10`, border: `4px solid ${c.p}20` }}>
                        <Icon name="user" cls="text-3xl" style={{ color: c.p }} />
                    </div>
                )}
            </div>
        </div>
        {/* Body */}
        <div className="flex px-11 pt-6 pb-8 gap-8">
            <div className="flex-1 space-y-5">
                {/* Summary card */}
                <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
                    <div className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: c.p }}>Profil Profesional</div>
                    <p className="text-[10.5px] text-slate-600 leading-relaxed">{d.summary}</p>
                </div>
                {/* Experience Cards */}
                <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider mb-3" style={{ color: c.p }}>Riwayat Pekerjaan</div>
                    <div className="space-y-3">
                        {d.experiences.map(ex => (
                            <div key={ex.id} className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
                                <div className="flex justify-between items-start mb-1">
                                    <span className="text-[11px] font-bold text-slate-900">{ex.role}</span>
                                    <span className="text-[9px] text-gray-900 px-2 py-0.5 rounded-full font-semibold shrink-0 ml-2" style={{ backgroundColor: c.p }}>{ex.duration}</span>
                                </div>
                                <div className="text-[10px] font-semibold mb-2" style={{ color: c.s }}>{ex.company}</div>
                                <ul className="space-y-1">
                                    {ex.points.map((pt, i) => <li key={i} className="text-[9.5px] text-slate-600 flex gap-2 leading-relaxed"><span className="shrink-0 mt-1.5 w-1 h-1 rounded-full" style={{ backgroundColor: c.p }}></span>{pt}</li>)}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
                {/* Education */}
                <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider mb-3" style={{ color: c.p }}>Pendidikan</div>
                    {d.educations.map(ed => (
                        <div key={ed.id} className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 flex justify-between">
                            <div>
                                <div className="text-[11px] font-bold text-slate-900">{ed.degree}</div>
                                <div className="text-[10px] font-semibold" style={{ color: c.s }}>{ed.school}</div>
                                <div className="text-[9.5px] text-gray-600">{ed.detail}</div>
                            </div>
                            <span className="text-[9px] text-gray-600 shrink-0">{ed.duration}</span>
                        </div>
                    ))}
                </div>
            </div>
            {/* Right sidebar cards */}
            <div className="w-52 shrink-0 space-y-4">
                <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
                    <div className="text-[10px] font-bold uppercase tracking-wider mb-3" style={{ color: c.p }}>Keahlian</div>
                    <div className="space-y-2.5">{d.skills.map(sk => <SkillBar key={sk.id} name={sk.name} level={sk.level} color={c.p} />)}</div>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
                    <div className="text-[10px] font-bold uppercase tracking-wider mb-3" style={{ color: c.p }}>Bahasa</div>
                    <div className="space-y-1.5">
                        {d.languages.map(ln => (
                            <div key={ln.id} className="flex justify-between text-[10px]">
                                <span className="font-semibold text-slate-700">{ln.name}</span>
                                <span className="text-gray-600 text-[9px]">{ln.level}</span>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
                    <div className="text-[10px] font-bold uppercase tracking-wider mb-3" style={{ color: c.p }}>Sertifikasi</div>
                    <div className="space-y-2.5">
                        {d.certifications.map(cert => (
                            <div key={cert.id} className="flex gap-2">
                                <div className="w-4 h-4 rounded-full flex items-center justify-center text-gray-900 text-[7px] shrink-0 mt-0.5" style={{ backgroundColor: c.p }}><Icon name="check" /></div>
                                <div>
                                    <div className="text-[9.5px] font-semibold text-slate-700 leading-snug">{cert.name}</div>
                                    <div className="text-[8.5px] text-gray-600">{cert.year}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    </div>
);

/* TEMPLATE 10: COMPACT FULL-STACK (Dense & Professional) */
const T10 = ({ d, c }) => (
    <div className="cv-root bg-white" style={{ fontFamily: "'Inter', sans-serif" }}>
        {/* Minimal Header */}
        <div className="px-12 pt-9 pb-5">
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-[28px] font-black text-slate-950 tracking-tight leading-none mb-1">{d.name}</h1>
                    <h2 className="text-[12px] font-semibold mb-3" style={{ color: c.p }}>{d.title}</h2>
                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-[9.5px] text-gray-500">
                        {d.phone && <span>{d.phone}</span>}
                        {d.email && <span>{d.email}</span>}
                        {d.location && <span>{d.location}</span>}
                        {d.website && <span>{d.website}</span>}
                        {d.linkedin && <span>{d.linkedin}</span>}
                        {d.github && <span>{d.github}</span>}
                    </div>
                </div>
                {d.photo && <img src={d.photo} className="w-16 h-16 rounded object-cover ml-6 shrink-0 border border-slate-200" />}
            </div>
        </div>
        {/* Thick gradient divider */}
        <div className="mx-12 h-0.5 rounded-full mb-6" style={{ background: `linear-gradient(to right, ${c.p}, ${c.s}, #e2e8f0)` }}></div>
        {/* Three-col Body */}
        <div className="flex px-12 gap-8 pb-8">
            {/* Main col (wide) */}
            <div className="flex-1 space-y-5">
                {/* Summary */}
                <div>
                    <h3 className="text-[10px] font-black uppercase tracking-widest pb-1.5 mb-2.5" style={{ color: c.p, borderBottom: `1.5px solid ${c.p}` }}>Profil</h3>
                    <p className="text-[10.5px] text-slate-600 leading-relaxed">{d.summary}</p>
                </div>
                {/* Experience */}
                <div>
                    <h3 className="text-[10px] font-black uppercase tracking-widest pb-1.5 mb-2.5" style={{ color: c.p, borderBottom: `1.5px solid ${c.p}` }}>Pengalaman Kerja</h3>
                    <div className="space-y-3.5">
                        {d.experiences.map(ex => (
                            <div key={ex.id}>
                                <div className="flex justify-between items-baseline">
                                    <span className="text-[11px] font-bold text-slate-900">{ex.role}</span>
                                    <span className="text-[9px] font-semibold px-2 py-0.5 rounded" style={{ color: c.p, backgroundColor: `${c.p}10` }}>{ex.duration}</span>
                                </div>
                                <div className="text-[10px] font-semibold mb-1" style={{ color: c.p }}>{ex.company} · <span className="text-gray-600 font-normal">{ex.location}</span></div>
                                <ul className="space-y-0.5">
                                    {ex.points.map((pt, i) => (
                                        <li key={i} className="text-[10px] text-slate-600 leading-relaxed flex gap-2">
                                            <span className="shrink-0 mt-1.5 text-[7px]" style={{ color: c.s }}>◆</span><span>{pt}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
                {/* Education */}
                <div>
                    <h3 className="text-[10px] font-black uppercase tracking-widest pb-1.5 mb-2.5" style={{ color: c.p, borderBottom: `1.5px solid ${c.p}` }}>Pendidikan</h3>
                    {d.educations.map(ed => (
                        <div key={ed.id} className="flex justify-between">
                            <div>
                                <div className="text-[11px] font-bold text-slate-900">{ed.degree}</div>
                                <div className="text-[10px] font-semibold" style={{ color: c.p }}>{ed.school}</div>
                                <div className="text-[9.5px] text-gray-600">{ed.detail}</div>
                            </div>
                            <span className="text-[9px] text-gray-600 shrink-0">{ed.duration}</span>
                        </div>
                    ))}
                </div>
            </div>
            {/* Right col */}
            <div className="w-52 shrink-0 space-y-5">
                <div>
                    <h3 className="text-[10px] font-black uppercase tracking-widest pb-1.5 mb-2.5" style={{ color: c.p, borderBottom: `1.5px solid ${c.p}` }}>Keahlian</h3>
                    <div className="space-y-2.5">{d.skills.map(sk => <SkillBar key={sk.id} name={sk.name} level={sk.level} color={c.p} />)}</div>
                </div>
                <div>
                    <h3 className="text-[10px] font-black uppercase tracking-widest pb-1.5 mb-2.5" style={{ color: c.p, borderBottom: `1.5px solid ${c.p}` }}>Bahasa</h3>
                    <div className="space-y-1.5">
                        {d.languages.map(ln => (
                            <div key={ln.id} className="flex justify-between text-[10px]">
                                <span className="font-semibold text-slate-700">{ln.name}</span>
                                <span className="text-gray-600 text-[9px]">{ln.level}</span>
                            </div>
                        ))}
                    </div>
                </div>
                <div>
                    <h3 className="text-[10px] font-black uppercase tracking-widest pb-1.5 mb-2.5" style={{ color: c.p, borderBottom: `1.5px solid ${c.p}` }}>Sertifikasi</h3>
                    <div className="space-y-2">
                        {d.certifications.map(cert => (
                            <div key={cert.id} className="flex gap-2">
                                <div className="w-1.5 shrink-0 mt-1 rounded-full" style={{ backgroundColor: c.s, height: '6px', marginTop: '5px' }}></div>
                                <div>
                                    <div className="text-[9.5px] font-semibold text-slate-800 leading-snug">{cert.name}</div>
                                    <div className="text-[9px] text-gray-600">{cert.year}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    </div>
);

/* ─── TEMPLATE MAP ─── */
const TEMPLATES_MAP = { 1: T1, 2: T2, 3: T3, 4: T4, 5: T5, 6: T6, 7: T7, 8: T8, 9: T9, 10: T10 };
const TEMPLATE_LIST = [
    { id: 1,  name: 'Clean Professional',   icon: 'fa-align-left',       desc: 'Rapi & ATS-friendly' },
    { id: 2,  name: 'Executive Sidebar',    icon: 'fa-sidebar',          desc: 'Sidebar berwarna solid' },
    { id: 3,  name: 'Minimalist Serif',     icon: 'fa-font',             desc: 'Tipografi serif elegan' },
    { id: 4,  name: 'Bold Header',          icon: 'fa-rectangle-list',   desc: 'Banner header berwarna' },
    { id: 5,  name: 'Elegant Executive',    icon: 'fa-crown',            desc: 'Gaya manajemen senior' },
    { id: 6,  name: 'Dark Luxury',          icon: 'fa-moon',             desc: 'Premium gelap & eksklusif' },
    { id: 7,  name: 'Tech Developer',       icon: 'fa-terminal',         desc: 'Terminal style coder' },
    { id: 8,  name: 'Corporate Structured', icon: 'fa-building',         desc: 'Korporat & formal' },
    { id: 9,  name: 'Modern Cards',         icon: 'fa-id-card',          desc: 'Card-based kreatif' },
    { id: 10, name: 'Compact Fullstack',    icon: 'fa-layer-group',      desc: 'Padat & komprehensif' },
];

/* ─── DYNAMIC LIST EDITOR ITEM ─── */
const ListItem = ({ label, children, onDelete }) => (
    <div className="bg-gray-100 border border-gray-200 rounded-xl p-3.5 space-y-2.5 relative">
        <div className="flex justify-between items-center mb-1">
            <span className="text-[10px] font-bold text-gray-600 uppercase tracking-wider">{label}</span>
            <button onClick={onDelete} className="text-red-500/70 hover:text-red-400 hover:bg-red-500/10 p-1 rounded transition-all text-xs">
                <i className="fa-solid fa-trash-can"></i>
            </button>
        </div>
        {children}
    </div>
);

const Field = ({ label, value, onChange, multiline = false, rows = 2, className = '' }) => (
    <div className="space-y-1">
        {label && <label className="block text-[10px] font-semibold text-gray-600">{label}</label>}
        {multiline ? (
            <textarea value={value} onChange={e => onChange(e.target.value)} rows={rows}
                className={`w-full bg-white border border-gray-200 focus:border-blue-500/40 rounded-lg px-3 py-2 text-gray-800 placeholder-gray-400 focus:outline-none text-[11px] resize-none leading-relaxed transition-all ${className}`} />
        ) : (
            <input type="text" value={value} onChange={e => onChange(e.target.value)}
                className={`w-full bg-white border border-gray-200 focus:border-blue-500/40 rounded-lg px-3 py-2 text-gray-800 placeholder-gray-400 focus:outline-none text-[11px] transition-all ${className}`} />
        )}
    </div>
);

/* ─── MAIN APP ─── */
function App() {
    // Data states
    const [name, setName] = useState(SAMPLE.name);
    const [title, setTitle] = useState(SAMPLE.title);
    const [email, setEmail] = useState(SAMPLE.email);
    const [phone, setPhone] = useState(SAMPLE.phone);
    const [location, setLocation] = useState(SAMPLE.location);
    const [website, setWebsite] = useState(SAMPLE.website);
    const [linkedin, setLinkedin] = useState(SAMPLE.linkedin);
    const [github, setGithub] = useState(SAMPLE.github);
    const [summary, setSummary] = useState(SAMPLE.summary);
    const [photo, setPhoto] = useState(null);
    const [experiences, setExperiences] = useState(SAMPLE.experiences);
    const [educations, setEducations] = useState(SAMPLE.educations);
    const [skills, setSkills] = useState(SAMPLE.skills);
    const [languages, setLanguages] = useState(SAMPLE.languages);
    const [certifications, setCertifications] = useState(SAMPLE.certifications);

    // UI states
    const [activeTemplate, setActiveTemplate] = useState(1);
    const [activeColor, setActiveColor] = useState('blue');
    const [isExporting, setIsExporting] = useState(false);
    const [scale, setScale] = useState(0.65);
    const [activeTab, setActiveTab] = useState('template'); // template | personal | content

    useEffect(() => {
        const calc = () => {
            const h = window.innerHeight;
            const w = window.innerWidth;
            if (w < 1024) {
                setScale(Math.min((w - 40) / 794, 0.90));
            } else {
                setScale(Math.min((h - 160) / 1123, 0.70));
            }
        };
        calc();
        window.addEventListener('resize', calc);
        return () => window.removeEventListener('resize', calc);
    }, []);

    const handleZoomIn = () => setScale(s => Math.min(s + 0.1, 2.0));
    const handleZoomOut = () => setScale(s => Math.max(s - 0.1, 0.3));
    const handleZoomReset = () => {
        const h = window.innerHeight;
        const w = window.innerWidth;
        if (w < 1024) {
            setScale(Math.min((w - 40) / 794, 0.90));
        } else {
            setScale(Math.min((h - 160) / 1123, 0.70));
        }
    };

    const handlePhoto = e => {
        const f = e.target.files[0];
        if (f) { const r = new FileReader(); r.onloadend = () => setPhoto(r.result); r.readAsDataURL(f); }
    };

    const handleExport = async () => {
        setIsExporting(true);
        const el = document.getElementById('cv-paper');
        el.classList.add('pdf-mode');
        const opt = {
            margin: 0,
            filename: `cv_${name.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase()}.pdf`,
            image: { type: 'jpeg', quality: 1.0 },
            html2canvas: { scale: 2, useCORS: true, scrollY: 0 },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };
        try { await html2pdf().set(opt).from(el).save(); }
        catch (e) { console.error(e); }
        finally { el.classList.remove('pdf-mode'); setIsExporting(false); }
    };

    // Helpers for dynamic lists
    const addExp = () => setExperiences(prev => [...prev, { id: Date.now(), role: 'Jabatan Baru', company: 'Nama Perusahaan', duration: '2024 – Sekarang', location: 'Kota', points: ['Deskripsi pekerjaan dan pencapaian Anda...'] }]);
    const updExp = (id, field, val) => setExperiences(prev => prev.map(x => x.id === id ? { ...x, [field]: val } : x));
    const updExpPt = (id, idx, val) => setExperiences(prev => prev.map(x => x.id === id ? { ...x, points: x.points.map((p, i) => i === idx ? val : p) } : x));
    const addExpPt = (id) => setExperiences(prev => prev.map(x => x.id === id ? { ...x, points: [...x.points, 'Poin baru...'] } : x));
    const delExpPt = (id, idx) => setExperiences(prev => prev.map(x => x.id === id ? { ...x, points: x.points.filter((_, i) => i !== idx) } : x));
    const delExp = (id) => setExperiences(prev => prev.filter(x => x.id !== id));

    const addEd = () => setEducations(prev => [...prev, { id: Date.now(), degree: 'Gelar Akademik', school: 'Nama Universitas', duration: '2020 – 2024', detail: 'IPK: 3.50 / 4.00' }]);
    const updEd = (id, field, val) => setEducations(prev => prev.map(x => x.id === id ? { ...x, [field]: val } : x));
    const delEd = (id) => setEducations(prev => prev.filter(x => x.id !== id));

    const addSk = () => setSkills(prev => [...prev, { id: Date.now(), name: 'Keahlian Baru', level: 80 }]);
    const updSk = (id, field, val) => setSkills(prev => prev.map(x => x.id === id ? { ...x, [field]: val } : x));
    const delSk = (id) => setSkills(prev => prev.filter(x => x.id !== id));

    const addLn = () => setLanguages(prev => [...prev, { id: Date.now(), name: 'Bahasa', level: 'Fasih' }]);
    const updLn = (id, field, val) => setLanguages(prev => prev.map(x => x.id === id ? { ...x, [field]: val } : x));
    const delLn = (id) => setLanguages(prev => prev.filter(x => x.id !== id));

    const addCert = () => setCertifications(prev => [...prev, { id: Date.now(), name: 'Sertifikasi Baru', year: '2024' }]);
    const updCert = (id, field, val) => setCertifications(prev => prev.map(x => x.id === id ? { ...x, [field]: val } : x));
    const delCert = (id) => setCertifications(prev => prev.filter(x => x.id !== id));

    const c = COLORS[activeColor];
    const TemplateComp = TEMPLATES_MAP[activeTemplate];
    const cvData = { name, title, email, phone, location, website, linkedin, github, summary, photo, experiences, educations, skills, languages, certifications };

    const TAB_BTN = (id, label, icon, mobileOnly = false) => (
        <button onClick={() => setActiveTab(id)}
            className={`flex-1 py-2 text-[9px] font-bold uppercase tracking-wider rounded-lg transition-all flex flex-col md:flex-row items-center justify-center gap-1 md:gap-1.5 ${activeTab === id ? 'bg-blue-600 text-white shadow-md' : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'} ${mobileOnly ? 'lg:hidden' : ''}`}>
            <i className={`fa-solid ${icon} text-[12px] md:text-[9px]`}></i><span className="mt-0.5 md:mt-0">{label}</span>
        </button>
    );

    return (
        <div className="h-screen flex flex-col lg:flex-row overflow-hidden">
            {/* ════ LEFT PANEL ════ */}
            <div className={`w-full lg:w-[420px] shrink-0 bg-gray-50 border-r border-gray-200 flex-col no-print h-full ${activeTab === 'preview' ? 'hidden' : 'flex'}`}>
                {/* Header */}
                <div className="bg-white border-b border-gray-200 px-5 py-4 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center">
                            <i className="fa-solid fa-id-card text-blue-600 text-sm"></i>
                        </div>
                        <div>
                            <h1 className="text-sm font-black text-gray-900 leading-none">CV Builder Pro</h1>
                            <p className="text-[10px] text-gray-500 mt-0.5">Generator CV Profesional A4</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={handleExport} disabled={isExporting}
                            className="bg-blue-600 hover:bg-blue-500 text-gray-900 text-[11px] font-bold px-3.5 py-2 rounded-lg transition-all flex items-center gap-1.5 disabled:opacity-50 shadow-lg shadow-blue-600/20">
                            <i className={`fa-solid ${isExporting ? 'fa-spinner fa-spin' : 'fa-download'} text-[10px]`}></i>
                            {isExporting ? 'Expor...' : 'PDF'}
                        </button>
                        <button onClick={() => window.print()} className="bg-gray-100 hover:bg-gray-200 text-gray-600 w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center transition-all" title="Cetak">
                            <i className="fa-solid fa-print text-[11px]"></i>
                        </button>
                        <a href="../index.html" className="bg-gray-100 hover:bg-gray-200 text-gray-600 w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center transition-all" title="Kembali ke Hub">
                            <i className="fa-solid fa-house text-[11px]"></i>
                        </a>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex gap-1 p-2 md:p-3 bg-gray-100 border-b border-gray-200 shrink-0">
                    {TAB_BTN('template', 'Template', 'fa-palette')}
                    {TAB_BTN('personal', 'Profil', 'fa-user')}
                    {TAB_BTN('content', 'Konten', 'fa-list-ul')}
                    {TAB_BTN('preview', 'Preview', 'fa-eye', true)}
                </div>

                {/* Tab Content */}
                <div className="flex-1 overflow-y-auto panel-scroll">
                    {activeTab === 'template' && (
                        <div className="p-4 space-y-5">
                            {/* Color Presets */}
                            <div className="space-y-3">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-600">Skema Warna Aksen</h3>
                                <div className="grid grid-cols-6 gap-2">
                                    {Object.entries(COLORS).map(([key, val]) => (
                                        <button key={key} onClick={() => setActiveColor(key)} title={val.name}
                                            className={`h-10 rounded-xl transition-all color-btn ${activeColor === key ? 'ring-2 ring-offset-2 ring-offset-white scale-105' : 'hover:scale-105'}`}
                                            style={{ backgroundColor: val.p, ringColor: val.p }}>
                                            {activeColor === key && <i className="fa-solid fa-check text-gray-900 text-xs"></i>}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            {/* Templates */}
                            <div className="space-y-3">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-600">Pilihan Template CV (10)</h3>
                                <div className="grid grid-cols-2 gap-2">
                                    {TEMPLATE_LIST.map(tpl => (
                                        <button key={tpl.id} onClick={() => setActiveTemplate(tpl.id)}
                                            className={`p-3.5 rounded-xl text-left transition-all template-btn border ${
                                                activeTemplate === tpl.id
                                                    ? 'border-blue-500/50 bg-blue-500/10 shadow-md'
                                                    : 'border-gray-200 bg-white hover:bg-gray-100'
                                            }`}>
                                            <div className="flex items-center gap-2 mb-1.5">
                                                <i className={`${tpl.icon} text-[12px] ${activeTemplate === tpl.id ? 'text-blue-600' : 'text-gray-500'}`}></i>
                                                <span className={`text-[10px] font-bold truncate ${activeTemplate === tpl.id ? 'text-blue-700' : 'text-gray-700'}`}>{tpl.name}</span>
                                            </div>
                                            <p className="text-[9px] text-gray-500 leading-snug">{tpl.desc}</p>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'personal' && (
                        <div className="p-4 space-y-4">
                            {/* Photo Upload */}
                            <div>
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-600 mb-3">Foto Profil</h3>
                                <div className="flex items-center gap-3">
                                    <div className="flex-1 border-2 border-dashed border-gray-300 hover:border-slate-500 rounded-xl p-3.5 text-center cursor-pointer relative transition-all hover:bg-white">
                                        <input type="file" accept="image/*" onChange={handlePhoto} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                                        <div className="text-[10px] text-gray-500"><i className="fa-solid fa-camera text-sm mb-1 block"></i>Klik atau seret foto di sini</div>
                                    </div>
                                    {photo && (
                                        <div className="shrink-0 space-y-2">
                                            <img src={photo} className="w-14 h-14 rounded-xl object-cover border border-white/10" />
                                            <button onClick={() => setPhoto(null)} className="text-[9px] text-red-400 hover:text-red-300 text-center w-full">Hapus</button>
                                        </div>
                                    )}
                                </div>
                            </div>
                            {/* Personal Info */}
                            <div>
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-600 mb-3">Informasi Pribadi</h3>
                                <div className="space-y-2.5">
                                    <Field label="Nama Lengkap & Gelar" value={name} onChange={setName} />
                                    <Field label="Jabatan / Judul Profesional" value={title} onChange={setTitle} />
                                    <div className="grid grid-cols-2 gap-2">
                                        <Field label="Email" value={email} onChange={setEmail} />
                                        <Field label="Telepon" value={phone} onChange={setPhone} />
                                        <Field label="Kota, Negara" value={location} onChange={setLocation} />
                                        <Field label="Website" value={website} onChange={setWebsite} />
                                        <Field label="LinkedIn URL" value={linkedin} onChange={setLinkedin} />
                                        <Field label="GitHub URL" value={github} onChange={setGithub} />
                                    </div>
                                    <Field label="Profil / Ringkasan Diri" value={summary} onChange={setSummary} multiline rows={4} />
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'content' && (
                        <div className="p-4 space-y-6">
                            {/* Experience */}
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-600">Pengalaman Kerja ({experiences.length})</h3>
                                    <button onClick={addExp} className="text-[10px] bg-blue-600/10 hover:bg-blue-600 text-blue-600 hover:text-gray-900 border border-blue-600/20 px-2.5 py-1 rounded-lg transition-all font-semibold">+ Tambah</button>
                                </div>
                                {experiences.map((ex, idx) => (
                                    <ListItem key={ex.id} label={`Pengalaman ${idx + 1}`} onDelete={() => delExp(ex.id)}>
                                        <Field value={ex.role} onChange={v => updExp(ex.id, 'role', v)} label="Jabatan" />
                                        <div className="grid grid-cols-2 gap-2">
                                            <Field value={ex.company} onChange={v => updExp(ex.id, 'company', v)} label="Perusahaan" />
                                            <Field value={ex.location} onChange={v => updExp(ex.id, 'location', v)} label="Kota" />
                                        </div>
                                        <Field value={ex.duration} onChange={v => updExp(ex.id, 'duration', v)} label="Durasi (misal: 2022 – Sekarang)" />
                                        <div className="space-y-2">
                                            <div className="flex justify-between items-center">
                                                <label className="text-[10px] font-semibold text-gray-600">Deskripsi / Poin Pencapaian</label>
                                                <button onClick={() => addExpPt(ex.id)} className="text-[9px] text-blue-600 hover:text-blue-700">+ Poin</button>
                                            </div>
                                            {ex.points.map((pt, pi) => (
                                                <div key={pi} className="flex gap-2 items-start">
                                                    <textarea value={pt} onChange={e => updExpPt(ex.id, pi, e.target.value)} rows={2}
                                                        className="flex-1 bg-white border border-gray-200 focus:border-blue-500/40 rounded-lg px-2.5 py-2 text-[10px] text-gray-700 resize-none focus:outline-none" />
                                                    <button onClick={() => delExpPt(ex.id, pi)} className="text-slate-600 hover:text-red-400 mt-1 text-xs">×</button>
                                                </div>
                                            ))}
                                        </div>
                                    </ListItem>
                                ))}
                            </div>

                            {/* Education */}
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-600">Pendidikan ({educations.length})</h3>
                                    <button onClick={addEd} className="text-[10px] bg-blue-600/10 hover:bg-blue-600 text-blue-600 hover:text-gray-900 border border-blue-600/20 px-2.5 py-1 rounded-lg transition-all font-semibold">+ Tambah</button>
                                </div>
                                {educations.map((ed, idx) => (
                                    <ListItem key={ed.id} label={`Pendidikan ${idx + 1}`} onDelete={() => delEd(ed.id)}>
                                        <Field value={ed.degree} onChange={v => updEd(ed.id, 'degree', v)} label="Gelar / Program Studi" />
                                        <Field value={ed.school} onChange={v => updEd(ed.id, 'school', v)} label="Institusi / Universitas" />
                                        <div className="grid grid-cols-2 gap-2">
                                            <Field value={ed.duration} onChange={v => updEd(ed.id, 'duration', v)} label="Tahun" />
                                            <Field value={ed.detail} onChange={v => updEd(ed.id, 'detail', v)} label="IPK / Keterangan" />
                                        </div>
                                    </ListItem>
                                ))}
                            </div>

                            {/* Skills */}
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-600">Keahlian ({skills.length})</h3>
                                    <button onClick={addSk} className="text-[10px] bg-blue-600/10 hover:bg-blue-600 text-blue-600 hover:text-gray-900 border border-blue-600/20 px-2.5 py-1 rounded-lg transition-all font-semibold">+ Tambah</button>
                                </div>
                                {skills.map(sk => (
                                    <div key={sk.id} className="flex gap-2 items-center">
                                        <input type="text" value={sk.name} onChange={e => updSk(sk.id, 'name', e.target.value)}
                                            className="flex-1 bg-gray-100 border border-gray-200 focus:border-blue-500/40 rounded-lg px-3 py-2 text-[11px] text-gray-800 focus:outline-none" placeholder="Nama keahlian" />
                                        <input type="number" min="0" max="100" value={sk.level} onChange={e => updSk(sk.id, 'level', parseInt(e.target.value) || 0)}
                                            className="w-16 bg-gray-100 border border-gray-200 rounded-lg px-2 py-2 text-[11px] text-gray-800 text-center focus:outline-none" />
                                        <button onClick={() => delSk(sk.id)} className="text-slate-600 hover:text-red-400 text-base w-7 text-center">×</button>
                                    </div>
                                ))}
                            </div>

                            {/* Languages */}
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-600">Bahasa ({languages.length})</h3>
                                    <button onClick={addLn} className="text-[10px] bg-blue-600/10 hover:bg-blue-600 text-blue-600 hover:text-gray-900 border border-blue-600/20 px-2.5 py-1 rounded-lg transition-all font-semibold">+ Tambah</button>
                                </div>
                                {languages.map(ln => (
                                    <div key={ln.id} className="flex gap-2 items-center">
                                        <input type="text" value={ln.name} onChange={e => updLn(ln.id, 'name', e.target.value)}
                                            className="flex-1 bg-gray-100 border border-gray-200 rounded-lg px-3 py-2 text-[11px] text-gray-800 focus:outline-none" placeholder="Bahasa" />
                                        <input type="text" value={ln.level} onChange={e => updLn(ln.id, 'level', e.target.value)}
                                            className="w-28 bg-gray-100 border border-gray-200 rounded-lg px-3 py-2 text-[11px] text-gray-800 text-center focus:outline-none" placeholder="Level" />
                                        <button onClick={() => delLn(ln.id)} className="text-slate-600 hover:text-red-400 text-base w-7 text-center">×</button>
                                    </div>
                                ))}
                            </div>

                            {/* Certifications */}
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-600">Sertifikasi ({certifications.length})</h3>
                                    <button onClick={addCert} className="text-[10px] bg-blue-600/10 hover:bg-blue-600 text-blue-600 hover:text-gray-900 border border-blue-600/20 px-2.5 py-1 rounded-lg transition-all font-semibold">+ Tambah</button>
                                </div>
                                {certifications.map(cert => (
                                    <div key={cert.id} className="flex gap-2 items-center">
                                        <input type="text" value={cert.name} onChange={e => updCert(cert.id, 'name', e.target.value)}
                                            className="flex-1 bg-gray-100 border border-gray-200 rounded-lg px-3 py-2 text-[11px] text-gray-800 focus:outline-none" placeholder="Nama sertifikasi" />
                                        <input type="text" value={cert.year} onChange={e => updCert(cert.id, 'year', e.target.value)}
                                            className="w-16 bg-gray-100 border border-gray-200 rounded-lg px-2 py-2 text-[11px] text-gray-800 text-center focus:outline-none" placeholder="Tahun" />
                                        <button onClick={() => delCert(cert.id)} className="text-slate-600 hover:text-red-400 text-base w-7 text-center">×</button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* ════ RIGHT PANEL: A4 PREVIEW ════ */}
            <div className={`flex-1 items-center justify-center bg-gray-100 relative overflow-auto panel-scroll no-print ${activeTab === 'preview' ? 'flex' : 'hidden lg:flex'}`}>
                {/* Background grid pattern */}
                <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
                {/* Scale Badge / Controls */}
                <div className="fixed top-4 right-4 z-30 bg-white/80 backdrop-blur-md border border-gray-200 rounded-lg p-1 text-[10px] font-mono text-gray-600 shadow-sm flex items-center gap-1">
                    <button onClick={handleZoomOut} className="w-6 h-6 flex items-center justify-center hover:bg-gray-200 rounded transition-colors" title="Zoom Out"><i className="fa-solid fa-minus"></i></button>
                    <span className="w-12 text-center select-none cursor-pointer" onClick={handleZoomReset} title="Reset Zoom">{Math.round(scale * 100)}%</span>
                    <button onClick={handleZoomIn} className="w-6 h-6 flex items-center justify-center hover:bg-gray-200 rounded transition-colors" title="Zoom In"><i className="fa-solid fa-plus"></i></button>
                </div>
                {/* Template Badge */}
                <div className="absolute top-4 left-4 z-30 bg-white/80 backdrop-blur-md border border-gray-200 rounded-lg px-3 py-1.5 text-[9px] text-gray-600 flex items-center gap-2 shadow-sm">
                    <i className={`${TEMPLATE_LIST[activeTemplate - 1]?.icon} text-[8px]`} style={{ color: COLORS[activeColor].s }}></i>
                    {TEMPLATE_LIST[activeTemplate - 1]?.name}
                </div>
                {/* Back to Edit Button (Mobile Only) */}
                <button onClick={() => setActiveTab('personal')} className="lg:hidden fixed bottom-6 right-6 z-40 bg-blue-600 text-white rounded-full px-5 py-3 shadow-xl flex items-center justify-center gap-2 font-bold text-[11px] hover:bg-blue-700 active:scale-95 transition-all">
                    <i className="fa-solid fa-pen"></i> Edit CV
                </button>
                {/* A4 Paper */}
                <div className="z-10 shadow-[0_20px_50px_rgba(0,0,0,0.15)] rounded-sm"
                    style={{ transform: `scale(${scale})`, transformOrigin: 'center center', transition: 'transform 0.3s ease' }}>
                    <div id="cv-paper" className="bg-white" style={{ width: '794px', height: '1123px', overflow: 'hidden', borderRadius: '2px' }}>
                        <TemplateComp d={cvData} c={c} />
                    </div>
                </div>
            </div>
        </div>
    );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);