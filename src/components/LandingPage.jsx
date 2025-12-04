import { Link } from 'react-router-dom';
import { Briefcase, Users, BarChart3, Shield, Calculator, FileText, HardHat, Search } from 'lucide-react';
import styles from './LandingPage.module.css';

import logo from '../assets/images/logo/exchangestreet.png';

export default function LandingPage() {
    return (
        <div className={styles.landing}>
            {/* Hero Section */}
            <section className={styles.hero}>
                <div className={styles.heroContent}>
                    <img src={logo} alt="Exchange Street" className={styles.heroLogo} />
                    <h1>Benchmark your salary in the UK loss adjusting market</h1>
                    <p>
                        See how your package compares to others working in loss adjusting and claims – anonymously.
                    </p>
                    <p className={styles.subtext}>
                        No accounts, no emails, just anonymous data from people actually working in the market.
                    </p>
                    <div className={styles.ctaGroup}>
                        <Link to="/benchmark" className={styles.primaryBtn}>Start Benchmarking</Link>
                        <Link to="/methodology" className={styles.secondaryBtn}>How does it work?</Link>
                    </div>
                </div>
            </section>

            {/* How it Works */}
            <section className={styles.howItWorks}>
                <div className={styles.container}>
                    <div className={styles.sectionHeader}>
                        <small>SIMPLE PROCESS</small>
                        <h2>How it works</h2>
                    </div>
                    <div className={styles.stepsGrid}>
                        <div className={styles.stepCard}>
                            <div className={styles.stepNumber}>01</div>
                            <div className={`${styles.iconBox} ${styles.blueIcon}`}>
                                <FileText className={styles.iconSvg} />
                            </div>
                            <h3>Share a few details</h3>
                            <p>Tell us your role, region, experience and annual package in £. No names, emails or company names are collected.</p>
                        </div>
                        <div className={styles.stepCard}>
                            <div className={styles.stepNumber}>02</div>
                            <div className={`${styles.iconBox} ${styles.emeraldIcon}`}>
                                <Users className={styles.iconSvg} />
                            </div>
                            <h3>We compare you to similar roles</h3>
                            <p>Your data is grouped with others in similar roles and regions. We prioritise medians over extremes so outliers don't skew the view.</p>
                        </div>
                        <div className={styles.stepCard}>
                            <div className={styles.stepNumber}>03</div>
                            <div className={`${styles.iconBox} ${styles.purpleIcon}`}>
                                <BarChart3 className={styles.iconSvg} />
                            </div>
                            <h3>You see where you sit</h3>
                            <p>View typical ranges, and how ACILA/FCILA or seniority affects pay in your niche.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Roles Section */}
            <section className={styles.roles}>
                <div className={styles.container}>
                    <div className={styles.rolesContent}>
                        <div className={styles.rolesText}>
                            <small>FOR PROFESSIONALS</small>
                            <h2>Built for the UK claims community</h2>
                            <p>Whether you're adjusting major property losses, handling liability claims, or providing forensic accounting services – this tool is designed with your market in mind.</p>
                            <ul className={styles.featureList}>
                                <li>UK-specific data – regions, qualifications and employer types that match your market</li>
                                <li>ACILA/FCILA tracking – understand how qualifications impact earnings</li>
                                <li>Honest methodology – we explain exactly where the data comes from</li>
                            </ul>
                        </div>
                        <div className={styles.rolesGrid}>
                            <div className={styles.roleCard}><Briefcase size={24} /><span>Loss Adjusters</span></div>
                            <div className={styles.roleCard}><Shield size={24} /><span>Claims Handlers</span></div>
                            <div className={styles.roleCard}><FileText size={24} /><span>Technical Claims</span></div>
                            <div className={styles.roleCard}><HardHat size={24} /><span>Surveyors</span></div>
                            <div className={styles.roleCard}><Calculator size={24} /><span>Forensic Accountants</span></div>
                            <div className={styles.roleCard}><Search size={24} /><span>TPA Professionals</span></div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
