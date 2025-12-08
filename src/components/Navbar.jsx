import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import styles from './Navbar.module.css';
import logo from '../assets/images/logo/exchangestreet.png';

export default function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

    return (
        <nav className={styles.navbar}>
            <div className={styles.container}>
                <Link to="/" className={styles.logoLink}>
                    <div className={styles.logoWrapper}>
                        <img src={logo} alt="Exchange Street" className={styles.logoIcon} />
                    </div>
                    <span className={styles.logoText}>Adjuster Benchmarks</span>
                </Link>

                {/* Mobile Menu Toggle */}
                <button className={styles.mobileToggle} onClick={toggleMenu} aria-label="Toggle menu">
                    {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>

                {/* Desktop Links */}
                <div className={`${styles.links} ${isMenuOpen ? styles.mobileOpen : ''}`}>
                    <Link to="/" className={styles.link} onClick={() => setIsMenuOpen(false)}>Home</Link>
                    <Link to="/benchmark" className={styles.link} onClick={() => setIsMenuOpen(false)}>Benchmark Salary</Link>
                    <Link to="/methodology" className={styles.link} onClick={() => setIsMenuOpen(false)}>Methodology</Link>
                    <Link to="/debug" className={styles.link} style={{ color: '#ef4444' }} onClick={() => setIsMenuOpen(false)}>Admin</Link>
                </div>
            </div>
        </nav>
    );
}
