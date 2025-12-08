import { motion, useSpring, useTransform } from 'framer-motion';
import { useEffect, useState } from 'react';

export default function CountUp({ value, prefix = '', duration = 2 }) {
    const [displayValue, setDisplayValue] = useState(0);

    // Spring physics for "weighty" feeling numbers
    const spring = useSpring(0, { mass: 0.8, stiffness: 75, damping: 20 });
    const display = useTransform(spring, (current) =>
        // Format as locale string (e.g. 50,000) inside the transform
        Math.round(current).toLocaleString()
    );

    useEffect(() => {
        spring.set(value);
    }, [value, spring]);

    // We need to render the MotionValue as text.
    // framer-motion doesn't let you just render {display} directly as text in React 18+ strict mode sometimes without a wrapper.
    // But <motion.span>{display}</motion.span> handles it.

    return (
        <span>
            {prefix}
            <motion.span>{display}</motion.span>
        </span>
    );
}
