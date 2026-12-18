import type { LogoVariant } from '../types';

interface ExhibitorLogoProps {
  logo: LogoVariant;
  initials: string;
  size?: 'sm' | 'md' | 'lg';
}

export function ExhibitorLogo({ logo, initials, size = 'md' }: ExhibitorLogoProps) {
  const sizeClass = size === 'lg' ? 'is-lg' : size === 'sm' ? 'is-sm' : '';
  return (
    <div className={`exhibitor-logo ${logo} ${sizeClass}`.trim()} aria-hidden="true">
      {initials}
    </div>
  );
}
