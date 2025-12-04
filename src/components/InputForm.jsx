import { useState } from 'react';
import styles from './InputForm.module.css';

const JOB_TITLES = ['Loss Adjuster', 'Claims Handler', 'Desk Adjuster'];
const DISCIPLINES = [
    'Domestic Property',
    'Commercial Property',
    'Major Loss (Property)',
    'HNW / Private Clients',
    'Liability / Casualty',
    'Energy',
    'Engineering / Construction',
    'Financial Lines',
    'Subsidence',
    'Forensic Accounting / Business Interruption',
    'Building Surveying',
    'Other',
];
const REGIONS = [
    'London',
    'South East',
    'South West',
    'Midlands',
    'North West',
    'North East',
    'Scotland',
    'Wales',
    'Northern Ireland',
    'Remote UK',
];
const EXPERIENCE_LEVELS = ['0–2 yrs', '3–5 yrs', '6–9 yrs', '10–14 yrs', '15+ yrs'];
const QUALIFICATIONS = ['Not yet', 'Cert CILA', 'Dip CILA', 'Adv Dip CILA', 'ACILA', 'FCILA'];

export default function InputForm({ onSubmit }) {
    const [formData, setFormData] = useState({
        jobTitle: '',
        customJobTitle: '',
        discipline: '',
        region: '',
        experience: '',
        qualification: '',
        baseSalary: '',
        bonus: '',
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const finalJobTitle =
            formData.jobTitle === 'Other' ? formData.customJobTitle : formData.jobTitle;

        // Basic validation
        if (!finalJobTitle || !formData.discipline || !formData.region || !formData.baseSalary) {
            alert('Please fill in all required fields.');
            return;
        }

        onSubmit({
            ...formData,
            jobTitle: finalJobTitle,
            baseSalary: Number(formData.baseSalary),
            bonus: Number(formData.bonus),
        });
    };

    return (
        <div className={styles.formContainer}>
            <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.formGroup}>
                    <label htmlFor="jobTitle">Job Title</label>
                    <select
                        id="jobTitle"
                        name="jobTitle"
                        value={formData.jobTitle}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select...</option>
                        {JOB_TITLES.map((t) => (
                            <option key={t} value={t}>
                                {t}
                            </option>
                        ))}
                        <option value="Other">Other (Type below)</option>
                    </select>
                    {formData.jobTitle === 'Other' && (
                        <input
                            type="text"
                            name="customJobTitle"
                            placeholder="Enter Job Title"
                            value={formData.customJobTitle}
                            onChange={handleChange}
                            className={styles.marginTop}
                            required
                        />
                    )}
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="discipline">Discipline</label>
                    <select
                        id="discipline"
                        name="discipline"
                        value={formData.discipline}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select...</option>
                        {DISCIPLINES.map((d) => (
                            <option key={d} value={d}>
                                {d}
                            </option>
                        ))}
                    </select>
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="region">Region</label>
                    <select
                        id="region"
                        name="region"
                        value={formData.region}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select...</option>
                        {REGIONS.map((r) => (
                            <option key={r} value={r}>
                                {r}
                            </option>
                        ))}
                    </select>
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="experience">Experience</label>
                    <select
                        id="experience"
                        name="experience"
                        value={formData.experience}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select...</option>
                        {EXPERIENCE_LEVELS.map((e) => (
                            <option key={e} value={e}>
                                {e}
                            </option>
                        ))}
                    </select>
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="qualification">CILA Qualification</label>
                    <select
                        id="qualification"
                        name="qualification"
                        value={formData.qualification}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select...</option>
                        {QUALIFICATIONS.map((q) => (
                            <option key={q} value={q}>
                                {q}
                            </option>
                        ))}
                    </select>
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="baseSalary">Base Salary (£)</label>
                    <input
                        type="number"
                        id="baseSalary"
                        name="baseSalary"
                        value={formData.baseSalary}
                        onChange={handleChange}
                        required
                        min="0"
                    />
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="bonus">Bonus (£)</label>
                    <input
                        type="number"
                        id="bonus"
                        name="bonus"
                        value={formData.bonus}
                        onChange={handleChange}
                        min="0"
                        placeholder="e.g. 5000"
                    />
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
