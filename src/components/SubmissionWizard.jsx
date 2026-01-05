import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Check, Lock, Briefcase, Shield } from 'lucide-react';
import styles from './SubmissionWizard.module.css';

const STEPS = [
    { id: 1, title: 'Role & Region' },
    { id: 2, title: 'Experience' },
    { id: 3, title: 'Your Value' }
];

const JOB_TITLES = ['Loss Adjuster', 'Claims Handler', 'Surveyor', 'Forensic Accountant'];
const DISCIPLINES = [
    'Domestic Property', 'Commercial Property', 'Major Loss', 'HNW / Private Clients',
    'Liability / Casualty', 'Energy', 'Engineering / Construction', 'Financial Lines',
    'Subsidence', 'TPA / Desk', 'Forensic Accounting / Business Interruption', 'Building Surveying'
];
const REGIONS = [
    'London', 'South East', 'South West', 'Midlands', 'North West', 'North East',
    'Scotland', 'Wales', 'Northern Ireland', 'Remote UK'
];
const EXPERIENCE_LEVELS = ['0–2 yrs', '3–5 yrs', '6–9 yrs', '10–14 yrs', '15+ yrs'];
const QUALIFICATIONS = ['None / Trainee', 'Cert CILA', 'Dip CILA', 'Adv Dip CILA', 'ACILA', 'FCILA'];

export default function SubmissionWizard({ onSubmit }) {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        jobTitle: '',
        discipline: '',
        region: '',
        experience: '',
        qualification: '',
        baseSalary: '',
        bonus: ''
    });

    const updateField = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const nextStep = () => {
        if (canProceed()) setStep(prev => Math.min(prev + 1, 3));
    };

    const prevStep = () => {
        setStep(prev => Math.max(prev - 1, 1));
    };

    const canProceed = () => {
        if (step === 1) return formData.jobTitle && formData.discipline && formData.region;
        if (step === 2) return formData.experience && formData.qualification;
        if (step === 3) return formData.baseSalary; // Bonus optional
        return false;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (canProceed()) {
            onSubmit({
                ...formData,
                baseSalary: Number(formData.baseSalary),
                bonus: Number(formData.bonus) || 0
            });
        }
    };

    // Card Selection Helper
    const SelectCard = ({ label, icon: Icon, selected, onClick }) => (
        <div
            className={`${styles.selectCard} ${selected ? styles.selected : ''}`}
            onClick={onClick}
        >
            <div className={styles.cardIcon}>
                <Icon size={24} />
            </div>
            <span className={styles.cardLabel}>{label}</span>
            {selected && <div className={styles.checkBadge}><Check size={12} /></div>}
        </div>
    );

    return (
        <div className={styles.wizardContainer}>
            {/* Progress Bar */}
            <div className={styles.progressTrack}>
                <div
                    className={styles.progressBar}
                    style={{ width: `${(step / 3) * 100}%` }}
                />
            </div>

            <div className={styles.stepIndicator}>
                Step {step} of 3: <span className={styles.stepTitle}>{STEPS[step - 1].title}</span>
            </div>

            <form onSubmit={handleSubmit} className={styles.formArea}>
                <AnimatePresence mode="wait">
                    {step === 1 && (
                        <motion.div
                            key="step1"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className={styles.stepContent}
                        >
                            <h2>What is your role?</h2>

                            <div className={styles.cardGrid}>
                                <SelectCard
                                    label="Loss Adjuster"
                                    icon={Briefcase}
                                    selected={formData.jobTitle === 'Loss Adjuster'}
                                    onClick={() => updateField('jobTitle', 'Loss Adjuster')}
                                />
                                <SelectCard
                                    label="Claims Handler"
                                    icon={Shield}
                                    selected={formData.jobTitle === 'Claims Handler'}
                                    onClick={() => updateField('jobTitle', 'Claims Handler')}
                                />
                            </div>

                            <div className={styles.inputGroup}>
                                <label>Discipline</label>
                                <select
                                    value={formData.discipline}
                                    onChange={(e) => updateField('discipline', e.target.value)}
                                    className={styles.selectInput}
                                >
                                    <option value="">Select Discipline...</option>
                                    {DISCIPLINES.map(d => <option key={d} value={d}>{d}</option>)}
                                </select>
                            </div>

                            <div className={styles.inputGroup}>
                                <label>Region</label>
                                <select
                                    value={formData.region}
                                    onChange={(e) => updateField('region', e.target.value)}
                                    className={styles.selectInput}
                                >
                                    <option value="">Select Region...</option>
                                    {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
                                </select>
                            </div>
                        </motion.div>
                    )}

                    {step === 2 && (
                        <motion.div
                            key="step2"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className={styles.stepContent}
                        >
                            <h2>Your Expertise</h2>

                            <div className={styles.inputGroup}>
                                <label>Years of Experience</label>
                                <div className={styles.pillGrid}>
                                    {EXPERIENCE_LEVELS.map(exp => (
                                        <button
                                            type="button"
                                            key={exp}
                                            className={`${styles.pill} ${formData.experience === exp ? styles.activePill : ''}`}
                                            onClick={() => updateField('experience', exp)}
                                        >
                                            {exp}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className={styles.inputGroup}>
                                <label>Highest Qualification</label>
                                <select
                                    value={formData.qualification}
                                    onChange={(e) => updateField('qualification', e.target.value)}
                                    className={styles.selectInput}
                                >
                                    <option value="">Select Qualification...</option>
                                    {QUALIFICATIONS.map(q => <option key={q} value={q}>{q}</option>)}
                                </select>
                            </div>
                        </motion.div>
                    )}

                    {step === 3 && (
                        <motion.div
                            key="step3"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className={styles.stepContent}
                        >
                            <h2>Your Value</h2>
                            <p className={styles.subtext}>
                                <Lock size={14} style={{ display: 'inline', marginRight: 4 }} />
                                Your data is anonymous and encrypted.
                            </p>

                            <div className={styles.moneyInputGroup}>
                                <label>Annual Base Salary</label>
                                <div className={styles.currencyWrapper}>
                                    <span className={styles.currencySymbol}>£</span>
                                    <input
                                        type="number"
                                        placeholder="50,000"
                                        value={formData.baseSalary}
                                        onChange={(e) => updateField('baseSalary', e.target.value)}
                                        className={styles.moneyInput}
                                    />
                                </div>
                            </div>

                            <div className={styles.moneyInputGroup}>
                                <label>Annual Bonus (Optional)</label>
                                <div className={styles.currencyWrapper}>
                                    <span className={styles.currencySymbol}>£</span>
                                    <input
                                        type="number"
                                        placeholder="0"
                                        value={formData.bonus}
                                        onChange={(e) => updateField('bonus', e.target.value)}
                                        className={styles.moneyInput}
                                    />
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className={styles.actionRow}>
                    {step > 1 && (
                        <button type="button" onClick={prevStep} className={styles.backBtn}>
                            Back
                        </button>
                    )}

                    {step < 3 ? (
                        <button
                            type="button"
                            onClick={nextStep}
                            disabled={!canProceed()}
                            className={styles.nextBtn}
                        >
                            Next Step <ChevronRight size={18} />
                        </button>
                    ) : (
                        <button
                            type="submit"
                            disabled={!canProceed()}
                            className={styles.submitBtn}
                        >
                            Reveal My Benchmark <Lock size={16} />
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
}
