import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { JOB_TITLES, DISCIPLINES, REGIONS, EXPERIENCE_LEVELS, QUALIFICATIONS } from '../constants/marketData';
import styles from './InputForm.module.css';

const schema = z.object({
    jobTitle: z.string().min(1, "Job title is required"),
    discipline: z.string().min(1, "Discipline is required"),
    region: z.string().min(1, "Region is required"),
    experience: z.string().min(1, "Experience level is required"),
    qualification: z.string().min(1, "Qualification is required"),
    baseSalary: z.coerce.number().min(1, "Base salary is required"),
    bonus: z.coerce.number().min(0).default(0),
});

export default function InputForm({ onSubmit }) {
    const {
        register,
        handleSubmit,
        formState: { errors }
    } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            jobTitle: '',
            discipline: '',
            region: '',
            experience: '',
            qualification: '',
            baseSalary: '',
            bonus: '0',
        }
    });

    const onFormSubmit = (data) => {
        onSubmit({
            ...data,
            baseSalary: Number(data.baseSalary),
            bonus: Number(data.bonus),
        });
    };

    return (
        <div className={styles.formContainer}>
            <form onSubmit={handleSubmit(onFormSubmit)} className={styles.form}>
                <div className={styles.formGroup}>
                    <label htmlFor="jobTitle">Job Title</label>
                    <select id="jobTitle" {...register('jobTitle')}>
                        <option value="">Select...</option>
                        {JOB_TITLES.map((t) => (
                            <option key={t} value={t}>{t}</option>
                        ))}
                    </select>
                    {errors.jobTitle && <p className={styles.error}>{errors.jobTitle.message}</p>}
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="discipline">Discipline</label>
                    <select id="discipline" {...register('discipline')}>
                        <option value="">Select...</option>
                        {DISCIPLINES.map((d) => (
                            <option key={d} value={d}>{d}</option>
                        ))}
                    </select>
                    {errors.discipline && <p className={styles.error}>{errors.discipline.message}</p>}
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="region">Region</label>
                    <select id="region" {...register('region')}>
                        <option value="">Select...</option>
                        {REGIONS.map((r) => (
                            <option key={r} value={r}>{r}</option>
                        ))}
                    </select>
                    {errors.region && <p className={styles.error}>{errors.region.message}</p>}
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="experience">Experience</label>
                    <select id="experience" {...register('experience')}>
                        <option value="">Select...</option>
                        {EXPERIENCE_LEVELS.map((e) => (
                            <option key={e} value={e}>{e}</option>
                        ))}
                    </select>
                    {errors.experience && <p className={styles.error}>{errors.experience.message}</p>}
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="qualification">CILA Qualification</label>
                    <select id="qualification" {...register('qualification')}>
                        <option value="">Select...</option>
                        {QUALIFICATIONS.map((q) => (
                            <option key={q} value={q}>{q}</option>
                        ))}
                    </select>
                    {errors.qualification && <p className={styles.error}>{errors.qualification.message}</p>}
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="baseSalary">Base Salary (£)</label>
                    <input
                        type="number"
                        id="baseSalary"
                        {...register('baseSalary')}
                        placeholder="e.g. 45000"
                    />
                    {errors.baseSalary && <p className={styles.error}>{errors.baseSalary.message}</p>}
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="bonus">Bonus (£)</label>
                    <input
                        type="number"
                        id="bonus"
                        {...register('bonus')}
                        placeholder="e.g. 5000"
                    />
                    {errors.bonus && <p className={styles.error}>{errors.bonus.message}</p>}
                </div>

                <button type="submit" className={styles.submitButton}>
                    View Benchmarks
                </button>
            </form>
            <p className={styles.privacyNote}>
                We don’t collect personal identifiers. All data is anonymous.
            </p>
        </div>
    );
}
