// RegistryStatCard.jsx — PROPERTIFY Land Registry Portal
import React from 'react';
import styles from './RegistryStatCard.module.css';
import AnimatedCounter from '../../components/ui/AnimatedCounter.jsx';

/**
 * Color map: maps the `color` prop to a hex value used for the icon SVG fill.
 */
const COLOR_MAP = {
  blue:   '#2563eb',
  green:  '#16a34a',
  orange: '#d97706',
  red:    '#dc2626',
};

/**
 * RegistryStatCard
 *
 * A reusable statistic/KPI card for the Land Registry dashboard.
 *
 * @param {string}  title    - Card label (shown uppercase, small text)
 * @param {string|number} value - Primary metric to display prominently
 * @param {string}  subtitle - Descriptive text below the value
 * @param {React.ReactNode} icon - Icon element (svg or img, 24x24 recommended)
 * @param {'blue'|'green'|'orange'|'red'} color - Accent colour for icon bg
 * @param {string}  trend    - Optional trend label e.g. "+12% this month"
 * @param {boolean} trendUp  - true = green badge, false = red badge
 */
const RegistryStatCard = ({
  title,
  value,
  subtitle,
  icon,
  color = 'blue',
  trend,
  trendUp,
}) => {
  const iconColor = COLOR_MAP[color] ?? COLOR_MAP.blue;

  return (
    <div className={styles.card}>
      <div className={styles.topRow}>
        <p className={styles.titleText}>{title}</p>

        {icon && (
          <div
            className={`${styles.iconBox} ${styles[color] ?? ''}`}
            style={{ color: iconColor }}
            aria-hidden="true"
          >
            {/* Clone the icon element and inject color/size if it's an SVG */}
            {React.isValidElement(icon)
              ? React.cloneElement(icon, {
                  width: icon.props.width ?? 20,
                  height: icon.props.height ?? 20,
                  color: icon.props.color ?? iconColor,
                  stroke: icon.props.stroke ?? iconColor,
                })
              : icon}
          </div>
        )}
      </div>

      {/* ── Value ─────────────────────────────────────────────────────── */}
      <div className={styles.value}>
        <AnimatedCounter value={value} />
      </div>

      {/* ── Bottom Row: subtitle + trend ───────────────────────────────── */}
      <div className={styles.bottom}>
        {subtitle && <span className={styles.subtitle}>{subtitle}</span>}

        {trend && (
          <span
            className={`${styles.trend} ${
              trendUp ? styles.trendUp : styles.trendDown
            }`}
          >
            {trendUp ? '▲' : '▼'} {trend}
          </span>
        )}
      </div>
    </div>
  );
};

export default RegistryStatCard;
