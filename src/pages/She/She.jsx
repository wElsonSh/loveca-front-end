import { socket } from '@/socket';
import { useEffect, useRef, useState } from 'react';
import styles from './She.module.scss';

export function She() {
    const [touchState, setTouchState] = useState({
        hePressed: false,
        shePressed: false,
    });
    const isPartnerWaiting = touchState.hePressed && !touchState.shePressed;
    const buttonRef = useRef(null);
    const ringRef = useRef(null);
    const rafRef = useRef(null);
    const isPressingRef = useRef(false);

    const isHugging = touchState.hePressed && touchState.shePressed;

    useEffect(() => {
        const handleStateUpdate = (newState) => {
            setTouchState(newState);
        };

        socket.on('state_update', handleStateUpdate);

        return () => {
            socket.off('state_update', handleStateUpdate);
            cancelAnimationFrame(rafRef.current);
        };
    }, []);

    const smoothPlaybackRate = (targetRate) => {
        cancelAnimationFrame(rafRef.current);

        const buttonAnims = buttonRef.current ? buttonRef.current.getAnimations() : [];
        const ringAnims = ringRef.current ? ringRef.current.getAnimations() : [];
        const allAnimations = [...buttonAnims, ...ringAnims];

        if (!allAnimations.length) return;

        const update = () => {
            let isDone = true;

            allAnimations.forEach((anim) => {
                const current = anim.playbackRate;
                const diff = targetRate - current;

                if (Math.abs(diff) < 0.02) {
                    anim.playbackRate = targetRate;
                } else {
                    anim.playbackRate = current + diff * 0.06;
                    isDone = false;
                }
            });

            if (!isDone) {
                rafRef.current = requestAnimationFrame(update);
            }
        };

        rafRef.current = requestAnimationFrame(update);
    };

    const handlePressStart = (e) => {
        if (isPressingRef.current) return;
        isPressingRef.current = true;

        e.currentTarget.setPointerCapture(e.pointerId);

        smoothPlaybackRate(4.8);
        socket.emit('press_change', { role: 'she', isPressed: true });
    };

    const handlePressEnd = (e) => {
        if (!isPressingRef.current) return;
        isPressingRef.current = false;

        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
        }

        smoothPlaybackRate(1);
        socket.emit('press_change', { role: 'she', isPressed: false });
    };

    return (
        <div
            className={`${styles.main} ${isHugging ? styles.hugging : ''} ${isPartnerWaiting ? styles.waiting : ''
                }`}
        >
            <button
                ref={buttonRef}
                type="button"
                className={styles.touch_button}
                onPointerDown={handlePressStart}
                onPointerUp={handlePressEnd}
                onPointerLeave={handlePressEnd}
                onPointerCancel={handlePressEnd}
            >
                <span className={styles.status_text}>
                    {isHugging ? (
                        'Обнимаю тебя, солнце) ❤️'
                    ) : isPartnerWaiting ? (
                        <>
                            тебя хотят обнять
                            <span className={styles.dot}>.</span>
                            <span className={styles.dot}>.</span>
                            <span className={styles.dot}>.</span>
                        </>
                    ) : (
                        <>
                            уже бегу обнимать
                            <span className={styles.dot}>.</span>
                            <span className={styles.dot}>.</span>
                            <span className={styles.dot}>.</span>
                        </>
                    )}
                </span>
                <span ref={ringRef} className={styles.touch_ring} />
                <span className={styles.touch_label}>Обнять</span>
            </button>
        </div>
    );
}