import { useTheme } from '../lib/theme';

/**
 * Site background.
 * - Light theme (default): the original CodeOn artwork (assets/home/background.jpg), static.
 * - Dark theme: the blue glass-corridor artwork in continuous, looping motion -
 *   slow drift/zoom of the photo + sweeping light beams + a pulsing glow.
 *   Fully static when the visitor prefers reduced motion.
 */
export function MotionBackground() {
  const theme = useTheme();
  if (theme !== 'dark') {
    return (
      <div className="site-bg site-bg--light" aria-hidden="true">
        <div className="natural-wash" />
        <div className="light-orb light-orb--sage" />
        <div className="light-orb light-orb--warm" />
        <div className="light-orb light-orb--sky" />
        <div className="light-sunbeam" />
        <div className="light-motes">
          <span /><span /><span /><span /><span /><span />
        </div>
        <div className="natural-grain" />
      </div>
    );
  }
  return (
    <div className="site-bg site-bg--dark" aria-hidden="true">
      <div className="mbg-photo" />
      <div className="mbg-photo mbg-photo--mirror" />
      <div className="mbg-beams" />
      <div className="mbg-beams mbg-beams--slow" />
      <div className="mbg-sweep" />
      <div className="mbg-glow" />
      <div className="mbg-floor" />
      <div className="mbg-vignette" />
      <div className="natural-grain" />
    </div>
  );
}
