import { Link } from 'react-router-dom';
import styles from './Navbar.module.css';
import logo from '../assets/images/logo/exchangestreet.png';

export default function Navbar() {
    return (
        <nav className={styles.navbar}>
            <div className={styles.container}>
                <Link to="/" className={styles.logoLink}>
                    <div className={styles.logoWrapper}>
                        <img src={logo} alt="Exchange Street" className={styles.logoIcon} />
                    </div>
                    <span className={styles.logoText}>Adjuster Benchmarks</span>
                </Link>
                <div className={styles.links}>
                    <Link to="/" className={styles.link}>Home</Link>
                    <Link to="/benchmark" className={styles.link}>Benchmark Salary</Link>
                    <Link to="/methodology" className={styles.link}>Methodology</Link>
                </div>
            </div>
        </nav>
    );
}
