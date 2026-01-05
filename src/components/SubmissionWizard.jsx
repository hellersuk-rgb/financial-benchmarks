import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Check, Lock, Briefcase, Shield, AlertCircle } from 'lucide-react';
import styles from './SubmissionWizard.module.css';
import { JOB_TITLES, DISCIPLINES, REGIONS, EXPERIENCE_LEVELS, QUALIFICATIONS } from '../constants/marketData';

const STEPS = [
    { id: 1, title: 'Role & Region' },
    { id: 2, title: 'Experience' },
    { id: 3, title: 'Your Value' }
];

const schema = z.object({
    jobTitle: z.string().min(1, "Select your job title"),
    discipline: z.string().min(1, "Select your discipline"),
    region: z.string().min(1, "Select your region"),
    experience: z.string().min(1, "Select your experience level"),
    qualification: z.string().min(1, "Select your qualification"),
    baseSalary: z.coerce.number().min(10000, "Base salary must be at least £10,000").max(500000, "Please verify your base salary"),
    bonus: z.coerce.number().min(0).default(0)
});

export default function SubmissionWizard({ onSubmit }) {
    const [step, setStep] = useState(1);

    const {
        register,
        handleSubmit,
        formState: { errors, isValid },
        watch,
        setValue,
        trigger
    } = useForm({
        resolver: zodResolver(schema),
        mode: 'onChange',
        defaultValues: {
            jobTitle: '',
            discipline: '',
            region: '',
            experience: '',
            qualification: '',
            baseSalary: '',
            bonus: '0'
        }
    });

    const formData = watch();

    const nextStep = async () => {
        let fieldsToValidate = [];
        if (step === 1) fieldsToValidate = ['jobTitle', 'discipline', 'region'];
        if (step === 2) fieldsToValidate = ['experience', 'qualification'];

        const result = await trigger(fieldsToValidate);
        if (result) {
            setStep(prev => Math.min(prev + 1, 3));
        }
    };

    const prevStep = () => {
        setStep(prev => Math.max(prev - 1, 1));
    };

    const onFormSubmit = (data) => {
        onSubmit(data);
    };

    // Card Selection Helper
    const SelectCard = ({ label, icon: Icon, fieldName }) => {
        const selected = formData[fieldName] === label;
        return (
            <div
                className={`${styles.selectCard} ${selected ? styles.selected : ''}`}
                onClick={() => setValue(fieldName, label, { shouldValidate: true })}
            >
                <div className={styles.cardIcon}>
                    <Icon size={24} />
                </div>
                <span className={styles.cardLabel}>{label}</span>
                {selected && <div className={styles.checkBadge}><Check size={12} /></div>}
            </div>
        );
    };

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

            <form onSubmit={handleSubmit(onFormSubmit)} className={styles.formArea}>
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
                                    fieldName="jobTitle"
                                />
                                <SelectCard
                                    label="Claims Handler"
                                    icon={Shield}
                                    fieldName="jobTitle"
                                />
                            </div>
                            {errors.jobTitle && <p className={styles.errorMessage}><AlertCircle size={14} /> {errors.jobTitle.message}</p>}

                            <div className={styles.inputGroup}>
                                <label>Discipline</label>
                                <select
                                    {...register('discipline')}
                                    className={styles.selectInput}
                                >
                                    <option value="">Select Discipline...</option>
                                    {DISCIPLINES.map(d => <option key={d} value={d}>{d}</option>)}
                                </select>
                                {errors.discipline && <p className={styles.errorMessage}>{errors.discipline.message}</p>}
                            </div>

                            <div className={styles.inputGroup}>
                                <label>Region</label>
                                <select
                                    {...register('region')}
                                    className={styles.selectInput}
                                >
                                    <option value="">Select Region...</option>
                                    {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
                                </select>
                                {errors.region && <p className={styles.errorMessage}>{errors.region.message}</p>}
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
                                            onClick={() => setValue('experience', exp, { shouldValidate: true })}
                                        >
                                            {exp}
                                        </button>
                                    ))}
                                </div>
                                {errors.experience && <p className={styles.errorMessage}>{errors.experience.message}</p>}
                            </div>

                            <div className={styles.inputGroup}>
                                <label>Highest Qualification</label>
                                <select
                                    {...register('qualification')}
                                    className={styles.selectInput}
                                >
                                    <option value="">Select Qualification...</option>
                                    {QUALIFICATIONS.map(q => <option key={q} value={q}>{q}</option>)}
                                </select>
                                {errors.qualification && <p className={styles.errorMessage}>{errors.qualification.message}</p>}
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
                                        {...register('baseSalary')}
                                        className={styles.moneyInput}
                                    />
                                </div>
                                {errors.baseSalary && <p className={styles.errorMessage}>{errors.baseSalary.message}</p>}
                            </div>

                            <div className={styles.moneyInputGroup}>
                                <label>Annual Bonus (Optional)</label>
                                <div className={styles.currencyWrapper}>
                                    <span className={styles.currencySymbol}>£</span>
                                    <input
                                        type="number"
                                        placeholder="0"
                                        {...register('bonus')}
                                        className={styles.moneyInput}
                                    />
                                </div>
                                {errors.bonus && <p className={styles.errorMessage}>{errors.bonus.message}</p>}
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
                            className={styles.nextBtn}
                        >
                            Next Step <ChevronRight size={18} />
                        </button>
                    ) : (
                        <button
                            type="submit"
                            disabled={!isValid}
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
