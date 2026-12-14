import logo from '../assets/sbth-construction-logo.png';

// Copie du PNG fourni par l'utilisateur : seules les marges blanches sont réduites.
export default function CompanyLogo({ className = '' }) {
  return <img className={`company-logo ${className}`} src={logo}
    alt="SBTH Construction" width={1227} height={733} decoding="async" />;
}
