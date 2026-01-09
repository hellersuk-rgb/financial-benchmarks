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
                    <h1>Benchmark your salary in Financial Services</h1>
                    <p>
                        See how your package compares to others working in Financial Planning and Wealth Management – anonymously.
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
                            <p>View typical ranges, and how Chartered status or seniority affects pay in your niche.</p>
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
                            <h2>Built for Financial Planning Professionals</h2>
                            <p>Whether you're a Chartered Advisor, Paraplanner, or support staff – this tool is designed with your market in mind.</p>
                            <ul className={styles.featureList}>
                                <li>UK-specific data – regions and roles that match your market</li>
                                <li>Chartered tracking – understand how qualifications impact earnings</li>
                                <li>Honest methodology – we explain exactly where the data comes from</li>
                            </ul>
                        </div>
                        <div className={styles.rolesGrid}>
                            <div className={styles.roleCard}><Briefcase size={24} /><span>Financial Advisors</span></div>
                            <div className={styles.roleCard}><Shield size={24} /><span>Chartered Advisors</span></div>
                            <div className={styles.roleCard}><FileText size={24} /><span>Paraplanners</span></div>
                            <div className={styles.roleCard}><Users size={24} /><span>Administrators</span></div>
                            <div className={styles.roleCard}><Calculator size={24} /><span>Sales Support</span></div>
                            <div className={styles.roleCard}><Search size={24} /><span>Compliance</span></div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
