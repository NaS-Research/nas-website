import Footer from '@/components/Footer';
import './conditions-library.css';

export default function ConditionsLayout({children}) {
  return <><div className="nas-conditions">{children}</div><Footer /></>;
}
