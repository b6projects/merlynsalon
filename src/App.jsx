import BeforeAfter from './components/BeforeAfter.jsx';
import Branches from './components/Branches.jsx';
import Brands from './components/Brands.jsx';
import Bridal from './components/Bridal.jsx';
import Brides from './components/Brides.jsx';
import Footer from './components/Footer.jsx';
import Gallery from './components/Gallery.jsx';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Intro from './components/Intro.jsx';
import Promo from './components/Promo.jsx';
import Services from './components/Services.jsx';
import Work from './components/Work.jsx';

export default function App({ page }) {
  const home = page === 'home';
  return (
    <>
      {home && <Intro />}
      <Header page={page} />
      {home ? <main id="main"><Hero /><Promo /><Services /><Bridal /><Work /><Brands /><Branches /></main> : page === 'bridal' ? <Brides /> : page === 'beforeafter' ? <BeforeAfter /> : <Gallery />}
      <Footer />
    </>
  );
}
