import styles from './product-card.module.css';

interface ProductCardProps {
    name: string;
    explanation: string;
    price_cn: string | number;
    price_global: string | number;
    image?: string;
    link?: string;
}

export default function ProductCard({ name, explanation, price_cn, price_global, image, link }: ProductCardProps) {
    const handleCardClick = () => {
        if (link) {
            window.open(link, '_blank');
        }
    };

    return (
        <div className={styles.card} onClick={handleCardClick} style={{ cursor: link ? 'pointer' : 'default' }}>
            {image && image !== 'N/A' && (
                <div style={{ width: '100%', height: '140px', overflow: 'hidden', borderBottom: '1px solid #eee' }}>
                    <img src={image} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
            )}
            <div className={styles.header}>
                <h3 className={styles.title}>{name}</h3>
            </div>
            <div className={styles.body}>
                <p className={styles.explanation}>{explanation}</p>
                <div className={styles.priceContainer}>
                    {price_cn && price_cn !== 'N/A' && (
                        <>
                            <div className={styles.priceItem}>
                                <span className={styles.priceLabel}>🇨🇳 官方售价</span>
                                <span className={styles.priceValue}>¥{price_cn}</span>
                            </div>
                            <div className={styles.divider}></div>
                        </>
                    )}
                    <div className={styles.priceItem}>
                        <span className={styles.priceLabel}>🌏 国际售价</span>
                        <span className={styles.priceValue}>{price_global}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
